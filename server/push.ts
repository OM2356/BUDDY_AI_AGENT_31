import * as webpush from 'web-push';
import type { SupportedLanguage } from '../shared/types.ts';
import type { DbAdapter } from './db.ts';

const MAX_ATTEMPTS = 5;
const MAX_LATENESS_MS = 24 * 60 * 60 * 1000;
const BATCH_SIZE = 100;

/** Only real browser push services, so a crafted subscription cannot make the server call other hosts. */
const PUSH_HOSTS = [
  'fcm.googleapis.com',
  'jmt17.google.com', // Google's push host for Chromium and pre-release Chrome
  'push.services.mozilla.com',
  'push.apple.com',
  'notify.windows.com',
];

export function isAllowedPushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return false;
    return PUSH_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

export interface PushTarget {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export type PushSender = (target: PushTarget, payload: string) => Promise<void>;

interface VapidKeys {
  publicKey: string;
  privateKey: string;
}

/** Keys come from the environment, or are created once and kept in the database. */
export async function getVapidKeys(db: DbAdapter): Promise<VapidKeys> {
  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  if (publicKey && privateKey) return { publicKey, privateKey };

  const read = () =>
    db.queryOne<{ value_json: string }>(`SELECT value_json FROM admin_settings WHERE key = $1`, ['vapid_keys']);
  let row = await read();
  if (!row) {
    await db.execute(
      `INSERT INTO admin_settings (key, value_json, updated_at) VALUES ($1, $2, $3) ON CONFLICT (key) DO NOTHING`,
      ['vapid_keys', JSON.stringify(webpush.generateVAPIDKeys()), new Date().toISOString()]
    );
    row = await read(); // another instance may have won the insert
  }
  if (!row) throw new Error('Unable to load push notification keys.');
  return JSON.parse(row.value_json) as VapidKeys;
}

export async function createWebPushSender(db: DbAdapter): Promise<PushSender> {
  const keys = await getVapidKeys(db);
  const appUrl = process.env.APP_URL?.trim();
  const subject =
    process.env.VAPID_SUBJECT?.trim() || (appUrl?.startsWith('https://') ? appUrl : 'mailto:noreply@example.com');
  return async (target, payload) => {
    await webpush.sendNotification(
      { endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } },
      payload,
      { vapidDetails: { subject, ...keys }, TTL: 3600, urgency: 'high', timeout: 10_000 }
    );
  };
}

const HEADINGS: Record<SupportedLanguage, string> = {
  en: 'Reminder',
  hi: 'रिमाइंडर',
  mr: 'स्मरणपत्र',
  hinglish: 'Reminder',
};

/** Sends each due reminder once per occurrence to every device its owner has registered. */
export async function dispatchDueReminders(
  db: DbAdapter,
  send?: PushSender,
  now: Date = new Date()
): Promise<{ due: number; delivered: number; failed: number }> {
  const due = await db.query<{
    id: string;
    user_id: string;
    title: string;
    due_at: string;
    language: SupportedLanguage;
  }>(
    `SELECT r.id, r.user_id, r.title, r.due_at, u.language
     FROM reminders r JOIN users u ON u.id = r.user_id
     WHERE r.status = 'scheduled' AND r.due_at <= $1 AND r.due_at >= $2
       AND (r.notified_due_at IS NULL OR r.notified_due_at <> r.due_at)
       AND EXISTS (SELECT 1 FROM push_subscriptions p WHERE p.user_id = r.user_id)
     ORDER BY r.due_at ASC LIMIT ${BATCH_SIZE}`,
    [now.toISOString(), new Date(now.getTime() - MAX_LATENESS_MS).toISOString()]
  );
  const result = { due: due.length, delivered: 0, failed: 0 };
  if (due.length === 0) return result;
  const sender = send ?? (await createWebPushSender(db));

  for (const reminder of due) {
    // Claim first: with several server instances only one of them gets the row back.
    const claimed = await db.query<{ notify_attempts: number }>(
      `UPDATE reminders SET notified_due_at = due_at, notify_attempts = notify_attempts + 1
       WHERE id = $1 AND due_at = $2 AND status = 'scheduled' AND (notified_due_at IS NULL OR notified_due_at <> due_at)
       RETURNING notify_attempts`,
      [reminder.id, reminder.due_at]
    );
    if (claimed.length === 0) continue;

    const targets = await db.query<PushTarget & { id: string }>(
      `SELECT id, endpoint, p256dh, auth FROM push_subscriptions WHERE user_id = $1`,
      [reminder.user_id]
    );
    const payload = JSON.stringify({
      title: HEADINGS[reminder.language] ?? HEADINGS.en,
      body: reminder.title,
      tag: `reminder-${reminder.id}`,
      url: '/reminders',
    });
    const outcomes = await Promise.all(
      targets.map(async (target) => {
        try {
          await sender(target, payload);
          return 'ok' as const;
        } catch (err) {
          const status = (err as { statusCode?: number })?.statusCode;
          if (status === 404 || status === 410) {
            await db.execute(`DELETE FROM push_subscriptions WHERE id = $1`, [target.id]);
            return 'gone' as const;
          }
          console.error('[Buddy push] Delivery failed:', status ?? (err instanceof Error ? err.message : 'unknown'));
          return 'retry' as const;
        }
      })
    );

    if (outcomes.includes('ok')) {
      result.delivered += 1;
      await db.execute(`UPDATE reminders SET notify_attempts = 0 WHERE id = $1`, [reminder.id]);
    } else {
      result.failed += 1;
      if (outcomes.includes('retry') && claimed[0].notify_attempts < MAX_ATTEMPTS) {
        await db.execute(`UPDATE reminders SET notified_due_at = NULL WHERE id = $1 AND due_at = $2`, [
          reminder.id,
          reminder.due_at,
        ]);
      }
    }
  }
  return result;
}
