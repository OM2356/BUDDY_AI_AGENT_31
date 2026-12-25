import 'dotenv/config';
import { createDbAdapter, runMigrationsOnAdapter } from '../server/db.ts';
import { createResetLink } from '../server/password-reset.ts';

// For the site owner: prints a one-time link for someone who is locked out and cannot receive email.
async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error('Usage: npm run reset-link -- person@example.com');
  const db = await createDbAdapter();
  try {
    await runMigrationsOnAdapter(db);
    const user = await db.queryOne<{ id: string }>(`SELECT id FROM users WHERE email = $1 AND deleted_at IS NULL`, [email]);
    if (!user) throw new Error('No account uses that email address.');
    console.log(`Valid once, for one hour. Give it only to the account holder:\n${await createResetLink(db, user.id)}`);
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
