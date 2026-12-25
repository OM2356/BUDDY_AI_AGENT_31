function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Calendar date (YYYY-MM-DD) in the user's own time zone. */
export function localDateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Value for <input type="datetime-local">, in the user's own time zone. */
export function toLocalInputValue(d: Date): string {
  return `${localDateKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Hindi and Marathi follow the app language; otherwise the browser decides. */
function dateLocale(): string | undefined {
  const lang = document.documentElement.lang;
  return lang === 'hi' || lang === 'mr' ? `${lang}-IN` : undefined;
}

export function formatLongDate(d: Date): string {
  return d.toLocaleDateString(dateLocale(), { weekday: 'long', month: 'short', day: 'numeric' });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(dateLocale(), { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}

/**
 * Next future occurrence of a repeating reminder. Steps in local calendar days so
 * a 9:00 reminder stays at 9:00 across daylight-saving changes.
 */
export function nextOccurrence(dueAt: string, recurrence: string, now: Date = new Date()): string | null {
  const step = recurrence === 'daily' ? 1 : recurrence === 'weekly' ? 7 : 0;
  const next = new Date(dueAt);
  if (!step || Number.isNaN(next.getTime())) return null;
  // Jump close to now first so very old reminders do not loop for long.
  const elapsedSteps = Math.floor((now.getTime() - next.getTime()) / (step * 86_400_000));
  next.setDate(next.getDate() + step * Math.max(1, elapsedSteps));
  while (next.getTime() <= now.getTime()) next.setDate(next.getDate() + step);
  return next.toISOString();
}
