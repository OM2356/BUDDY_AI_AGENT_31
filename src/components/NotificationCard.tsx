import React, { useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import type { SupportedLanguage } from '../../shared/types';
import { disablePush, enablePush, getPushState, type PushState } from '../lib/push';
import { getTranslator, type TextKey } from '../lib/translations';

const DESCRIPTION: Record<PushState, TextKey> = {
  off: 'Get reminders even when Buddy is closed.',
  on: 'Reminders will reach this device even when Buddy is closed.',
  blocked: 'Notifications are blocked. Allow them for this site in your browser settings.',
  unsupported: 'This browser cannot show notifications. On iPhone, first add Buddy to your Home Screen.',
};

export function NotificationCard({ language }: { language: SupportedLanguage }) {
  const t = getTranslator(language);
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getPushState()
      .then(setState)
      .catch(() => setState('unsupported'));
  }, []);

  if (!state) return null;

  async function toggle() {
    setBusy(true);
    setFailed(false);
    try {
      setState(state === 'on' ? await disablePush() : await enablePush());
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="hc-surface flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start gap-3">
        <BellRing className="mt-0.5 h-6 w-6 shrink-0 text-[#1F5E4B] dark:text-emerald-400" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-bold text-stone-900 dark:text-white">{t('Notifications on this device')}</h2>
          <p className="text-sm text-stone-600 dark:text-slate-300">{t(DESCRIPTION[state])}</p>
          {failed && (
            <p role="alert" className="mt-1 text-sm font-semibold text-red-700 dark:text-red-300">
              {t('Could not change notifications. Please try again.')}
            </p>
          )}
        </div>
      </div>
      {(state === 'on' || state === 'off') && (
        <button
          type="button"
          onClick={toggle}
          disabled={busy}
          className="min-h-[46px] shrink-0 rounded-xl border border-[#1F5E4B] px-5 text-base font-semibold text-[#1F5E4B] hover:bg-stone-100 disabled:opacity-50 dark:border-emerald-500 dark:text-emerald-300 dark:hover:bg-slate-800"
        >
          {t(state === 'on' ? 'Turn Off' : 'Turn On')}
        </button>
      )}
    </section>
  );
}
