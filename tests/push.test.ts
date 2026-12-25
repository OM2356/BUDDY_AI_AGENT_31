import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runMigrationsOnAdapter } from '../server/db.ts';
import { dispatchDueReminders, getVapidKeys, isAllowedPushEndpoint } from '../server/push.ts';
import { SqliteAdapter } from '../server/sqlite-db.ts';

const NOW = new Date('2026-06-01T09:00:30.000Z');
let db: SqliteAdapter;

async function addReminder(id: string, dueAt: string) {
  await db.execute(
    `INSERT INTO reminders (id, user_id, created_by_id, title, due_at, status, created_at)
     VALUES ($1, 'u1', 'u1', 'Tablet', $2, 'scheduled', $3)`,
    [id, dueAt, dueAt]
  );
}

const subscriptions = () => db.query(`SELECT id FROM push_subscriptions`);

describe('reminder notifications', () => {
  beforeEach(async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    db = new SqliteAdapter(':memory:');
    await runMigrationsOnAdapter(db);
    await db.execute(
      `INSERT INTO users (id, email, password_hash, display_name, role, language, created_at)
       VALUES ('u1', 'u1@example.com', 'x', 'U One', 'senior', 'hi', 'now')`
    );
    await db.execute(
      `INSERT INTO push_subscriptions (id, user_id, endpoint, p256dh, auth, created_at)
       VALUES ('s1', 'u1', 'https://fcm.googleapis.com/fcm/send/a', 'p', 'a', 'now')`
    );
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await db.close();
  });

  it('sends a due reminder exactly once, even when two servers check together', async () => {
    await addReminder('due', '2026-06-01T09:00:00.000Z');
    await addReminder('future', '2026-06-01T10:00:00.000Z');
    await addReminder('stale', '2026-05-20T09:00:00.000Z');
    const send = vi.fn(async (_target: unknown, _payload: string) => {});
    await Promise.all([dispatchDueReminders(db, send, NOW), dispatchDueReminders(db, send, NOW)]);
    await dispatchDueReminders(db, send, NOW);
    expect(send).toHaveBeenCalledTimes(1);
    expect(JSON.parse(send.mock.calls[0][1])).toMatchObject({ title: 'रिमाइंडर', body: 'Tablet' });
  });

  it('forgets devices that no longer exist', async () => {
    await addReminder('due', '2026-06-01T09:00:00.000Z');
    await dispatchDueReminders(db, async () => Promise.reject(Object.assign(new Error('gone'), { statusCode: 410 })), NOW);
    expect(await subscriptions()).toEqual([]);
  });

  it('retries temporary failures a limited number of times', async () => {
    await addReminder('due', '2026-06-01T09:00:00.000Z');
    const send = vi.fn(async () => Promise.reject(new Error('timeout')));
    for (let i = 0; i < 8; i += 1) await dispatchDueReminders(db, send, NOW);
    expect(send).toHaveBeenCalledTimes(5);
    expect(await subscriptions()).toHaveLength(1);
  });

  it('creates push keys once and reuses them', async () => {
    expect(await getVapidKeys(db)).toEqual(await getVapidKeys(db));
  });

  it('accepts only real browser push services', () => {
    expect(isAllowedPushEndpoint('https://fcm.googleapis.com/fcm/send/abc')).toBe(true);
    expect(isAllowedPushEndpoint('https://web.push.apple.com/abc')).toBe(true);
    expect(isAllowedPushEndpoint('https://jmt17.google.com/fcm/send/abc')).toBe(true);
    for (const bad of ['http://fcm.googleapis.com/a', 'https://127.0.0.1/a', 'https://evilpush.apple.com.example.com/', 'https://notpush.apple.com/x', 'nope']) {
      expect(isAllowedPushEndpoint(bad), bad).toBe(false);
    }
  });
});
