CREATE TABLE push_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_push_subscriptions_user ON push_subscriptions(user_id);
CREATE INDEX idx_reminders_status_due ON reminders(status, due_at);
ALTER TABLE reminders ADD COLUMN notified_due_at TEXT;
ALTER TABLE reminders ADD COLUMN notify_attempts INTEGER NOT NULL DEFAULT 0;
