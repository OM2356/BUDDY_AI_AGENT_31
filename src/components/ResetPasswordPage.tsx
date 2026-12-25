import React, { useState } from 'react';
import type { SupportedLanguage } from '../../shared/types';
import { ApiClientError, api } from '../lib/api';
import { getTranslator, translateDynamic } from '../lib/translations';

export function ResetPasswordPage({ language, onFinished }: { language: SupportedLanguage; onFinished: () => void }) {
  const t = getTranslator(language);
  const [token] = useState(() => window.location.hash.slice(1));
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.resetPassword({ token, password });
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? translateDynamic(language, err.message)
          : t('Something went wrong. Please try again.')
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="hc-surface mx-auto my-8 max-w-md space-y-5 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-2xl font-bold text-stone-900 dark:text-white">{t('Choose a new password')}</h1>
      {done ? (
        <p role="status" className="text-base text-stone-800 dark:text-slate-200">
          {t('Your password has been changed. Please sign in with the new one.')}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reset-password" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
              {t('New password (at least 8 characters)')}
            </label>
            <input
              id="reset-password"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-4 text-base text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          {error && (
            <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="min-h-[48px] w-full rounded-xl bg-[#1F5E4B] px-5 text-base font-semibold text-white hover:bg-[#174839] disabled:opacity-60 dark:bg-emerald-700"
          >
            {t(busy ? 'Saving...' : 'Change Password')}
          </button>
        </form>
      )}
      <button
        type="button"
        onClick={onFinished}
        className="min-h-[44px] text-base font-semibold text-[#1F5E4B] underline underline-offset-4 dark:text-emerald-400"
      >
        {t('Go to sign in')}
      </button>
    </section>
  );
}
