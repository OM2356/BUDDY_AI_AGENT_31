import crypto from 'node:crypto';
import fs from 'node:fs';

// Creates .env from .env.example with strong random secrets. Never overwrites an existing file.
if (fs.existsSync('.env')) {
  console.log('.env already exists, nothing changed.');
} else {
  const generated = new Set(['JWT_SECRET', 'ADMIN_PASSCODE', 'POSTGRES_PASSWORD', 'CRON_SECRET']);
  const content = fs
    .readFileSync('.env.example', 'utf8')
    .replace(/^([A-Z_]+)=$/gm, (line, name: string) =>
      generated.has(name) ? `${name}=${crypto.randomBytes(24).toString('hex')}` : line
    );
  fs.writeFileSync('.env', content, { mode: 0o600 });
  console.log('Created .env with new secrets. Add GEMINI_API_KEY to it to switch on Buddy chat.');
}
