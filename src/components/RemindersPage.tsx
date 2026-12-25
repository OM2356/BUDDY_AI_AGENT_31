import React, { useEffect, useState } from 'react';
import { Bell, Check, RefreshCw, Trash2, AlertCircle } from 'lucide-react';
import type { ReminderItem, SupportedLanguage } from '../../shared/types';
import { ApiClientError, REMINDERS_CHANGED_EVENT, api } from '../lib/api';
import { formatDateTime, toLocalInputValue } from '../lib/dates';
import { NotificationCard } from './NotificationCard';
import { getTranslator, translateDynamic, type TextKey } from '../lib/translations';
import { getCopy } from '../lib/i18n';

const STATUS_LABEL: Record<ReminderItem['status'], TextKey> = {
  scheduled: 'Scheduled',
  sent: 'Scheduled',
  failed: 'Not delivered',
  acknowledged: 'Completed',
};

const CATEGORY_LABEL: Record<string, TextKey> = {
  medication: 'Medication',
  appointment: 'Appointment',
  hydration: 'Hydration',
  family: 'Family Call',
};

export function RemindersPage({ language }: { language: SupportedLanguage }) {
  const copy = getCopy(language);
  const t = getTranslator(language);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('medication');
  const [dueAt, setDueAt] = useState(() => toLocalInputValue(new Date(Date.now() + 3600_000)));
  const [recurrence, setRecurrence] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const res = await api.listReminders();
    setReminders(res.reminders);
  }

  useEffect(() => {
    let active = true;
    api
      .listReminders()
      .then((res) => {
        if (active) setReminders(res.reminders);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Unable to load reminders.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    const onChanged = () => {
      refresh().catch(() => {});
    };
    window.addEventListener(REMINDERS_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(REMINDERS_CHANGED_EVENT, onChanged);
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await api.createReminder({
        title,
        category,
        dueAt: new Date(dueAt).toISOString(),
        recurrence,
        channel: 'app',
      });
      setTitle('');
      await refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Unable to create reminder.'));
    } finally {
      setSaving(false);
    }
  }

  async function runAction(fn: () => Promise<unknown>) {
    setError(null);
    try {
      await fn();
      await refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Reminder action failed.'));
    }
  }

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl dark:text-white">{copy.tileRemindersTitle}</h1>
        <p className="mt-1 text-base text-stone-600 dark:text-slate-300">
          {t('Schedule medicines, appointments, and water breaks. Buddy alerts you at the chosen time.')}
        </p>
      </div>

      <NotificationCard language={language} />

      <form
        onSubmit={handleCreate}
        className="hc-surface grid grid-cols-1 gap-4 rounded-2xl border border-stone-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="sm:col-span-2">
          <label htmlFor="rem-title" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
            {t('Reminder Title')}
          </label>
          <input
            id="rem-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('e.g. Evening Blood Pressure Tablet')}
            className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-4 text-base text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="rem-cat" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
            {t('Category')}
          </label>
          <select
            id="rem-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="medication">{t('Medication')}</option>
            <option value="appointment">{t('Appointment')}</option>
            <option value="hydration">{t('Hydration')}</option>
            <option value="family">{t('Family Call')}</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="rem-due" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
            {t('Time')}
          </label>
          <input
            id="rem-due"
            type="datetime-local"
            required
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="rem-rec" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
            {t('Repeat')}
          </label>
          <select
            id="rem-rec"
            value={recurrence}
            onChange={(e) => setRecurrence(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="once">{t('Once')}</option>
            <option value="daily">{t('Daily')}</option>
            <option value="weekly">{t('Weekly')}</option>
          </select>
        </div>

        <div className="flex items-end sm:col-span-2 lg:col-span-6">
          <button
            type="submit"
            disabled={saving || !title.trim()}
            className="min-h-[46px] inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F5E4B] px-5 font-semibold text-white hover:bg-[#174839] disabled:opacity-50 dark:bg-emerald-700"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            <span>{t(saving ? 'Scheduling...' : 'Add Reminder')}</span>
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          {error}
        </div>
      )}

      <section className="hc-surface rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-stone-900 dark:text-white">{t('Your Reminders')}</h2>
        {loading ? (
          <p className="mt-3 text-sm text-stone-500">{copy.loading}</p>
        ) : reminders.length === 0 ? (
          <p className="mt-3 text-sm text-stone-600 dark:text-slate-400">
            {t('No reminders scheduled yet. Add a medicine or appointment reminder above.')}
          </p>
        ) : (
          <div className="mt-4 divide-y divide-stone-200 dark:divide-slate-800">
            {reminders.map((rem) => (
              <div key={rem.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600 dark:text-slate-400">
                    <span className="font-semibold text-stone-900 dark:text-white">{t(STATUS_LABEL[rem.status])}</span>
                    <span aria-hidden="true">·</span>
                    <span>{CATEGORY_LABEL[rem.category] ? t(CATEGORY_LABEL[rem.category]) : rem.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{formatDateTime(rem.dueAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t(rem.recurrence === 'daily' ? 'Daily' : rem.recurrence === 'weekly' ? 'Weekly' : 'Once')}</span>
                    {rem.ackAt && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{t('Last done')} {formatDateTime(rem.ackAt)}</span>
                      </>
                    )}
                  </div>
                  <p className="text-base font-bold text-stone-900 dark:text-white">{rem.title}</p>
                  {rem.lastError && (
                    <p className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-300">
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{rem.lastError}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {rem.status !== 'acknowledged' && (
                    <button
                      type="button"
                      onClick={() => runAction(() => api.ackReminder(rem))}
                      className="min-h-[40px] inline-flex items-center gap-1 rounded-lg bg-[#1F5E4B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#174839] dark:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.reminderDone}</span>
                    </button>
                  )}
                  {rem.status === 'failed' && (
                    <button
                      type="button"
                      onClick={() => runAction(() => api.retryReminder(rem.id))}
                      className="min-h-[40px] inline-flex items-center gap-1 rounded-lg border border-amber-500 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('Schedule Again')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`${t('Delete reminder')} ${rem.title}`}
                    onClick={() => runAction(() => api.deleteReminder(rem.id))}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-stone-300 text-stone-600 hover:bg-red-50 hover:text-red-700 dark:border-slate-700 dark:text-slate-300"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
