import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { isGeminiConfigured } from './server/ai.ts';
import { createApp } from './server/app.ts';
import { isJwtSecretConfigured } from './server/auth.ts';
import { getConfiguredDbEngine, getDb } from './server/db.ts';
import { dispatchDueReminders } from './server/push.ts';

const REMINDER_CHECK_MS = 30_000;

function startReminderScheduler(): NodeJS.Timeout {
  let running = false;
  return setInterval(async () => {
    if (running) return;
    running = true;
    try {
      await dispatchDueReminders(await getDb());
    } catch (err) {
      console.error('[Buddy push] Reminder check failed:', err instanceof Error ? err.message : err);
    } finally {
      running = false;
    }
  }, REMINDER_CHECK_MS);
}

async function startServer() {
  const app = createApp();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.get('/health', (_req, res) => {
    res.status(200).json({ ok: true, status: 'alive' });
  });

  // Warm DB in dev without crashing startup if SQLite is unavailable or DATABASE_URL is absent
  let dbStatus = getConfiguredDbEngine();
  if (!isProd || process.env.DATABASE_URL?.trim()) {
    try {
      const adapter = await getDb();
      dbStatus = adapter.engine;
    } catch (err) {
      console.warn('Database startup warning:', err instanceof Error ? err.message : String(err));
    }
  }

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) {
          return next();
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const authMode = isJwtSecretConfigured() ? 'env-jwt-secret' : 'ephemeral-dev-jwt-secret';
  const aiStatus = isGeminiConfigured() ? 'yes' : 'no';

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(
      `Buddy Elder AI listening on http://0.0.0.0:${port} | db=${dbStatus} | auth=${authMode} | aiConfigured=${aiStatus}`
    );
  });
  const scheduler = startReminderScheduler();

  let stopping = false;
  const shutdown = () => {
    if (stopping) return;
    stopping = true;
    clearInterval(scheduler);
    setTimeout(() => process.exit(0), 8_000).unref();
    server.close(async () => {
      if (dbStatus) await getDb().then((db) => db.close()).catch(() => {});
      process.exit(0);
    });
    server.closeIdleConnections();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
