import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { localDateKey, nextOccurrence, toLocalInputValue } from '../src/lib/dates.ts';

describe('local date helpers', () => {
  const prevTz = process.env.TZ;
  beforeEach(() => {
    process.env.TZ = 'Asia/Kolkata';
  });
  afterEach(() => {
    if (prevTz === undefined) delete process.env.TZ;
    else process.env.TZ = prevTz;
  });

  it('uses the local calendar day, not the UTC day', () => {
    const earlyMorningInIndia = new Date('2026-03-09T22:30:00Z');
    expect(localDateKey(earlyMorningInIndia)).toBe('2026-03-10');
    expect(toLocalInputValue(earlyMorningInIndia)).toBe('2026-03-10T04:00');
  });

  it('keeps the wall-clock time across a daylight-saving change', () => {
    process.env.TZ = 'America/New_York';
    const next = nextOccurrence('2026-03-07T14:00:00Z', 'daily', new Date('2026-03-07T14:05:00Z'));
    expect(next).toBe('2026-03-08T13:00:00.000Z');
  });

  it('skips missed occurrences and ignores one-off reminders', () => {
    const now = new Date('2026-06-20T10:00:00Z');
    expect(nextOccurrence('2026-06-01T09:00:00Z', 'daily', now)).toBe('2026-06-21T09:00:00.000Z');
    expect(nextOccurrence('2026-06-01T09:00:00Z', 'weekly', now)).toBe('2026-06-22T09:00:00.000Z');
    expect(nextOccurrence('2026-06-01T09:00:00Z', 'once', now)).toBeNull();
  });
});
