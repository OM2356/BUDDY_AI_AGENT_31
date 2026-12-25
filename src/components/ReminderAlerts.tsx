import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Check, Clock } from 'lucide-react';
import type { ReminderItem, SupportedLanguage } from '../../shared/types';
import { REMINDERS_CHANGED_EVENT, api } from '../lib/api';
import { formatDateTime } from '../lib/dates';
import { getCopy } from '../lib/i18n';

const POLL_MS = 30_000;
const SNOOZE_MS = 10 * 60_000;
const MAX_VISIBLE = 3;

/** Shows reminders that are due while Buddy is open. */
export function ReminderAlerts({ language }: { language: SupportedLanguage }) {
  const copy = getCopy(language);
  const [due, setDue] = useState<ReminderItem[]>([]);
  const [snoozed, setSnoozed] = useState<Record<string, number>>({});
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const { reminders } = await api.listReminders();
      const now = Date.now();
      setDue(reminders.filter((r) => r.status !== 'acknowledged' && new Date(r.dueAt).getTime() <= now));
    } catch {
      // keep what is already on screen; the next poll tries again
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, POLL_MS);
    window.addEventListener(REMINDERS_CHANGED_EVENT, refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(REMINDERS_CHANGED_EVENT, refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [refresh]);

  const visible = due.filter((r) => (snoozed[r.id] ?? 0) <= Date.now()).slice(0, MAX_VISIBLE);
  if (visible.length === 0) return null;

  return (
    <section role="alert" aria-label={copy.reminderDue} className="mb-6 space-y-3">
      {visible.map((r) => (
        <div
          key={r.id}
          className="flex flex-col gap-3 rounded-2xl border-2 border-amber-500 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-amber-950"
        >
          <div className="flex items-start gap-3">
            <Bell className="mt-1 h-6 w-6 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                {copy.reminderDue} · {formatDateTime(r.dueAt)}
              </p>
              <p className="text-xl font-bold text-stone-900 dark:text-white">{r.title}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setFailed(false);
                api.ackReminder(r).catch(() => setFailed(true));
              }}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#1F5E4B] px-5 text-base font-semibold text-white hover:bg-[#174839] dark:bg-emerald-700"
            >
              <Check className="h-5 w-5" aria-hidden="true" />
              <span>{copy.reminderDone}</span>
            </button>
            <button
              type="button"
              onClick={() => setSnoozed((prev) => ({ ...prev, [r.id]: Date.now() + SNOOZE_MS }))}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-stone-400 bg-white px-4 text-base font-semibold text-stone-900 hover:bg-stone-100 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            >
              <Clock className="h-5 w-5" aria-hidden="true" />
              <span>{copy.reminderSnooze}</span>
            </button>
          </div>
        </div>
      ))}
      {failed && <p className="text-sm font-semibold text-red-700 dark:text-red-300">{copy.reminderSaveFailed}</p>}
    </section>
  );
}
