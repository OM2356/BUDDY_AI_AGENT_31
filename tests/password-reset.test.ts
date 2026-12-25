import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../server/app.ts';
import { setTestDb } from '../server/db.ts';
import { setMailSenderForTests } from '../server/password-reset.ts';
import { resetRateLimitsForTests } from '../server/rate-limit.ts';
import { SqliteAdapter } from '../server/sqlite-db.ts';

let server: Server;
let base = '';
let db: SqliteAdapter;
let mails: Array<{ to: string; text: string }> = [];

async function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  const res = await fetch(`${base}/api/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: (await res.json()) as { code?: string; data?: { token: string } } };
}

const tokenFrom = (text: string) => /reset-password#([\w-]{43})/.exec(text)?.[1] ?? '';

describe('password reset', () => {
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  beforeEach(async () => {
    resetRateLimitsForTests();
    db = new SqliteAdapter(':memory:');
    await setTestDb(db);
    mails = [];
    process.env.APP_URL = 'https://buddy.example.com';
    setMailSenderForTests(async (mail) => void mails.push(mail));
    await post('register', { email: 'a@example.com', password: 'OldPassword1', displayName: 'Asha' });
  });

  afterAll(async () => {
    delete process.env.APP_URL;
    setMailSenderForTests(null);
    await setTestDb(null);
    server.close();
  });

  it('changes the password once per link and signs out every device', async () => {
    const session = (await post('login', { email: 'a@example.com', password: 'OldPassword1' })).json.data!.token;
    // The forwarded host must not influence the emailed link.
    await post('forgot-password', { email: 'A@example.com' }, { 'X-Forwarded-Host': 'evil.example' });
    expect(mails).toHaveLength(1);
    expect(mails[0].text).toContain('https://buddy.example.com/reset-password#');
    const token = tokenFrom(mails[0].text);

    const attempts = await Promise.all([
      post('reset-password', { token, password: 'NewPassword1' }),
      post('reset-password', { token, password: 'NewPassword1' }),
    ]);
    expect(attempts.map((r) => r.status).sort()).toEqual([200, 400]);
    expect((await post('login', { email: 'a@example.com', password: 'OldPassword1' })).status).toBe(401);
    expect((await post('login', { email: 'a@example.com', password: 'NewPassword1' })).status).toBe(200);
    const me = await fetch(`${base}/api/auth/me`, { headers: { Authorization: `Bearer ${session}` } });
    expect(me.status).toBe(401);
  });

  it('answers the same for unknown addresses and limits emails per account', async () => {
    expect((await post('forgot-password', { email: 'nobody@example.com' })).status).toBe(200);
    expect(mails).toHaveLength(0);
    for (let i = 0; i < 5; i += 1) expect((await post('forgot-password', { email: 'a@example.com' })).status).toBe(200);
    expect(mails).toHaveLength(3);
  });

  it('rejects expired links and never stores the token itself', async () => {
    await post('forgot-password', { email: 'a@example.com' });
    const token = tokenFrom(mails[0].text);
    const rows = await db.query(`SELECT * FROM password_resets`);
    expect(JSON.stringify(rows)).not.toContain(token);
    await db.execute(`UPDATE password_resets SET expires_at = '2020-01-01T00:00:00.000Z'`);
    expect((await post('reset-password', { token, password: 'NewPassword1' })).json.code).toBe('INVALID_RESET_LINK');
  });

  it('says so when a hosted site has no email set up', async () => {
    setMailSenderForTests(null);
    process.env.RAILWAY_ENVIRONMENT = 'production';
    try {
      expect((await post('forgot-password', { email: 'a@example.com' })).json.code).toBe('EMAIL_NOT_CONFIGURED');
    } finally {
      delete process.env.RAILWAY_ENVIRONMENT;
    }
  });
});
