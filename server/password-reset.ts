import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import type { SupportedLanguage } from '../shared/types.ts';
import { hashPassword, sha256Hex } from './auth.ts';
import { isHostedProduction, type DbAdapter } from './db.ts';

const RESET_TTL_MS = 60 * 60 * 1000;
const MAX_EMAILS_PER_HOUR = 3;

export type MailSender = (mail: { to: string; subject: string; text: string }) => Promise<void>;

let testSender: MailSender | null = null;
export function setMailSenderForTests(sender: MailSender | null): void {
  testSender = sender;
}

/** Links use only the configured address: the Host header is chosen by the caller and cannot be trusted. */
function getSiteUrl(): string | null {
  const configured = process.env.APP_URL?.trim().replace(/\/+$/, '');
  if (configured) return configured;
  return isHostedProduction() ? null : `http://localhost:${process.env.PORT || 3000}`;
}

/** Returns null when this server has no way to send email. */
export function getMailSender(): MailSender | null {
  if (!getSiteUrl()) return null;
  if (testSender) return testSender;
  const smtpUrl = process.env.SMTP_URL?.trim();
  const from = process.env.MAIL_FROM?.trim();
  if (smtpUrl && from) {
    const transport = nodemailer.createTransport(smtpUrl);
    return async (mail) => {
      await transport.sendMail({ from, ...mail });
    };
  }
  if (isHostedProduction()) return null;
  return async (mail) => console.log(`[Buddy mail] Email is not set up; message for ${mail.to}:\n${mail.text}`);
}

/** Creates a one-time link. Only a hash of the token is stored; the fragment keeps it out of server logs. */
export async function createResetLink(db: DbAdapter, userId: string): Promise<string> {
  const siteUrl = getSiteUrl();
  if (!siteUrl) throw new Error('Set APP_URL to the public address of the site first.');
  const token = crypto.randomBytes(32).toString('base64url');
  const now = Date.now();
  await db.execute(
    `INSERT INTO password_resets (id, user_id, token_hash, expires_at, used_at, created_at)
     VALUES ($1, $2, $3, $4, NULL, $5)`,
    [crypto.randomUUID(), userId, sha256Hex(token), new Date(now + RESET_TTL_MS).toISOString(), new Date(now).toISOString()]
  );
  return `${siteUrl}/reset-password#${token}`;
}

const EMAILS: Record<SupportedLanguage, { subject: string; body: (name: string, link: string) => string }> = {
  en: {
    subject: 'Reset your Buddy password',
    body: (name, link) =>
      `Hello ${name},\n\nOpen this link to choose a new password. It works once, for one hour:\n${link}\n\nIf you did not ask for this, ignore this email. Your password stays the same.\nBuddy never asks for an OTP, PIN or bank details.`,
  },
  hi: {
    subject: 'अपना बडी पासवर्ड बदलें',
    body: (name, link) =>
      `नमस्ते ${name},\n\nनया पासवर्ड चुनने के लिए यह लिंक खोलें। यह एक घंटे तक, सिर्फ एक बार काम करेगा:\n${link}\n\nअगर आपने यह नहीं मांगा, तो इस ईमेल को अनदेखा करें। आपका पासवर्ड वही रहेगा।\nबडी कभी OTP, पिन या बैंक की जानकारी नहीं मांगता।`,
  },
  mr: {
    subject: 'तुमचा बडी पासवर्ड बदला',
    body: (name, link) =>
      `नमस्कार ${name},\n\nनवीन पासवर्ड निवडण्यासाठी ही लिंक उघडा. ती एक तास, फक्त एकदाच चालेल:\n${link}\n\nतुम्ही हे मागितले नसेल, तर या ईमेलकडे दुर्लक्ष करा. तुमचा पासवर्ड तोच राहील.\nबडी कधीही OTP, पिन किंवा बँकेची माहिती मागत नाही.`,
  },
  hinglish: {
    subject: 'Apna Buddy password badlein',
    body: (name, link) =>
      `Namaste ${name},\n\nNaya password chunne ke liye yeh link kholein. Yeh ek ghante tak, sirf ek baar kaam karega:\n${link}\n\nAgar aapne yeh nahi maanga, to is email ko ignore karein. Aapka password wahi rahega.\nBuddy kabhi OTP, PIN ya bank ki jaankari nahi maangta.`,
  },
};

/** Never reveals whether the address has an account; problems are only logged. */
export async function requestPasswordReset(db: DbAdapter, email: string, send: MailSender): Promise<void> {
  const user = await db.queryOne<{ id: string; email: string; display_name: string; language: SupportedLanguage }>(
    `SELECT id, email, display_name, language FROM users WHERE email = $1 AND deleted_at IS NULL`,
    [email]
  );
  if (!user) return;
  const recent = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt FROM password_resets WHERE user_id = $1 AND created_at > $2`,
    [user.id, new Date(Date.now() - 60 * 60 * 1000).toISOString()]
  );
  if (Number(recent?.cnt ?? 0) >= MAX_EMAILS_PER_HOUR) return;

  const link = await createResetLink(db, user.id);
  const copy = EMAILS[user.language] ?? EMAILS.en;
  try {
    await send({ to: user.email, subject: copy.subject, text: copy.body(user.display_name, link) });
  } catch (err) {
    console.error('[Buddy mail] Could not send a password reset:', err instanceof Error ? err.message : 'unknown error');
  }
}

/** Uses up the token, sets the password and signs out every device. Returns the user id, or null if invalid. */
export async function resetPassword(db: DbAdapter, token: string, newPassword: string): Promise<string | null> {
  const now = new Date().toISOString();
  // A single conditional update, so the same link cannot be used twice at once.
  const used = await db.query<{ user_id: string }>(
    `UPDATE password_resets SET used_at = $1 WHERE token_hash = $2 AND used_at IS NULL AND expires_at > $3 RETURNING user_id`,
    [now, sha256Hex(token), now]
  );
  const userId = used[0]?.user_id;
  if (!userId) return null;
  await db.execute(`UPDATE users SET password_hash = $1 WHERE id = $2`, [await hashPassword(newPassword), userId]);
  await db.execute(`UPDATE sessions SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL`, [now, userId]);
  await db.execute(`UPDATE password_resets SET used_at = $1 WHERE user_id = $2 AND used_at IS NULL`, [now, userId]);
  return userId;
}
