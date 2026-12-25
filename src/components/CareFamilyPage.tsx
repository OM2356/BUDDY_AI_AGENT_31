import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, PauseCircle, Shield, Users } from 'lucide-react';
import type {
  CaregiverLinkView,
  CaregiverSeniorSummary,
  MessagingChannelItem,
  PermissionLevel,
  UserProfile,
} from '../../shared/types';
import { ApiClientError, api } from '../lib/api';
import { getTranslator, translateDynamic, type TextKey } from '../lib/translations';
import { formatDateTime } from '../lib/dates';

const LEVEL_LABEL: Record<PermissionLevel, TextKey> = { minimal: 'Minimal', balanced: 'Balanced', full: 'Full' };

export function CareFamilyPage({
  user,
  initialTab,
}: {
  user: UserProfile;
  initialTab: 'permissions' | 'caregiver' | 'messaging';
}) {
  const language = user.language;
  const t = getTranslator(language);
  const [tab, setTab] = useState<'permissions' | 'caregiver' | 'messaging'>(initialTab);
  const [links, setLinks] = useState<CaregiverLinkView[]>([]);
  const [generatedInvite, setGeneratedInvite] = useState<{
    code: string;
    expiresAt: string;
    permissionLevel: PermissionLevel;
  } | null>(null);
  const [inviteLevel, setInviteLevel] = useState<PermissionLevel>('balanced');
  const [redeemCode, setRedeemCode] = useState('');
  const [selectedSeniorId, setSelectedSeniorId] = useState<string | null>(null);
  const [seniorSummary, setSeniorSummary] = useState<CaregiverSeniorSummary | null>(null);

  // Messaging onboarding
  const [channels, setChannels] = useState<MessagingChannelItem[]>([]);
  const [buddyNumber, setBuddyNumber] = useState<string | null>(null);
  const [msgChannel, setMsgChannel] = useState<'whatsapp' | 'sms'>('whatsapp');
  const [phoneE164, setPhoneE164] = useState('+91');
  const [ownedBySenior, setOwnedBySenior] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  async function loadAll() {
    setLoading(true);
    try {
      const [linksRes, msgRes] = await Promise.all([api.listLinks(), api.listMessagingChannels()]);
      setLinks(linksRes.links);
      setChannels(msgRes.channels);
      setBuddyNumber(msgRes.buddyNumber);
      const firstSeniorLink = linksRes.links.find(
        (l) => l.caregiverId === user.id && l.status === 'active'
      );
      if (firstSeniorLink) {
        setSelectedSeniorId((prev) => prev || firstSeniorLink.seniorId);
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Unable to load family & messaging settings.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [user.id]);

  useEffect(() => {
    if (!selectedSeniorId || user.role === 'senior') {
      setSeniorSummary(null);
      return;
    }
    api
      .getSeniorSummary(selectedSeniorId)
      .then((res) => setSeniorSummary(res.summary))
      .catch((err) => {
        setSeniorSummary(null);
        setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Cannot view senior summary.'));
      });
  }, [selectedSeniorId, user.role, links]);

  async function handleGenerateInvite() {
    setError(null);
    setNotice(null);
    try {
      const res = await api.createInvite(inviteLevel);
      setGeneratedInvite(res);
    } catch (err) {
      setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Could not create invite code.'));
    }
  }

  async function handleRedeem(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const res = await api.redeemInvite({ code: redeemCode });
      setRedeemCode('');
      setNotice(t('Caregiver link activated!'));
      await loadAll();
      setSelectedSeniorId(res.seniorId);
    } catch (err) {
      setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Invalid invite code.'));
    }
  }

  async function handleUpdateLink(id: string, body: { permissionLevel?: PermissionLevel; status?: 'active' | 'revoked' }) {
    setError(null);
    try {
      await api.updateLink(id, body);
      await loadAll();
      setNotice(t(body.status === 'revoked' ? 'Caregiver access revoked immediately.' : 'Permission level updated.'));
    } catch (err) {
      setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Unable to update permission.'));
    }
  }

  async function handleMessagingOnboard(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!ownedBySenior) {
      setError(t('You must confirm this phone number is owned directly by the senior.'));
      return;
    }
    try {
      const res = await api.onboardMessaging({
        channel: msgChannel,
        phoneE164: phoneE164.trim(),
        ownedBySenior: true,
      });
      setNotice(
        `${t('Code created. The senior should send it from their own phone:')} ${res.channel.helloToken}`
      );
      setOwnedBySenior(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Unable to start messaging onboarding.'));
    }
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl dark:text-white">
            {t('Family Permissions & Messaging')}
          </h1>
          <p className="mt-1 text-base text-stone-600 dark:text-slate-300">
            {t('Seniors stay in full control of what caregivers see and how messaging numbers are verified.')}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-stone-200/70 p-1 dark:bg-slate-800" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'permissions'}
            onClick={() => setTab('permissions')}
            className={`min-h-[40px] rounded-lg px-4 text-sm font-semibold whitespace-nowrap ${
              tab === 'permissions'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-stone-700 dark:text-slate-300'
            }`}
          >
            {t('Permissions')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'caregiver'}
            onClick={() => setTab('caregiver')}
            className={`min-h-[40px] rounded-lg px-4 text-sm font-semibold whitespace-nowrap ${
              tab === 'caregiver'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-stone-700 dark:text-slate-300'
            }`}
          >
            {t('Caregiver Portal')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'messaging'}
            onClick={() => setTab('messaging')}
            className={`min-h-[40px] rounded-lg px-4 text-sm font-semibold whitespace-nowrap ${
              tab === 'messaging'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-stone-700 dark:text-slate-300'
            }`}
          >
            {t('WhatsApp & SMS')}
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          {error}
        </div>
      )}

      {tab === 'permissions' && (
        <div className="space-y-6">
          {user.role !== 'caregiver' && (
            <section className="hc-surface space-y-4 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">{t('Invite a Family Caregiver')}</h2>
              <p className="text-sm text-stone-600 dark:text-slate-300">
                {t('Choose what this person may see, then share the one-time 24-hour code with them. You can change or revoke access at any time.')}
              </p>
              <div className="max-w-sm">
                <label htmlFor="invite-level" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
                  {t('Access Level')}
                </label>
                <select
                  id="invite-level"
                  value={inviteLevel}
                  onChange={(e) => {
                    setInviteLevel(e.target.value as PermissionLevel);
                    setGeneratedInvite(null);
                  }}
                  className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="minimal">{t('Minimal: activity counts only')}</option>
                  <option value="balanced">{t('Balanced: mood and scam risk levels')}</option>
                  <option value="full">{t('Full: notes, reminders and alerts')}</option>
                </select>
              </div>
              <button
                type="button"
                onClick={handleGenerateInvite}
                className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-[#1F5E4B] px-5 font-semibold text-white hover:bg-[#174839] dark:bg-emerald-700"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>{t('Generate Invite Code')}</span>
              </button>
              {generatedInvite && (
                <div className="rounded-xl border border-stone-300 bg-stone-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                  <div className="text-xs font-semibold text-stone-600 dark:text-slate-400">
                    {t('Share this code')} ({t(LEVEL_LABEL[generatedInvite.permissionLevel])}):
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold tracking-wider text-stone-900 dark:text-white">
                    {generatedInvite.code}
                  </div>
                </div>
              )}
            </section>
          )}

          <section className="hc-surface rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">{t('Linked Caregivers & Access Levels')}</h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-slate-300">
              {t('Minimal: activity counts only')} · {t('Balanced: mood and scam risk levels')} · {t('Full: notes, reminders and alerts')}
            </p>
            {loading ? (
              <p className="mt-4 text-sm text-stone-500">{t('Loading...')}</p>
            ) : links.length === 0 ? (
              <p className="mt-4 text-sm text-stone-600 dark:text-slate-400">{t('No caregiver links yet.')}</p>
            ) : (
              <div className="mt-4 divide-y divide-stone-200 dark:divide-slate-800">
                {links.map((link) => (
                  <div key={link.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-base font-bold text-stone-900 dark:text-white">
                        {link.seniorId === user.id ? link.caregiverName : link.seniorName}
                      </p>
                      <p className="text-xs text-stone-600 dark:text-slate-400">
                        {link.seniorId === user.id ? link.caregiverEmail : link.seniorEmail} ·{' '}
                        <strong>{t(link.status === 'active' ? 'Active' : 'Revoked')}</strong>
                      </p>
                    </div>

                    {link.seniorId === user.id && (
                      <div className="flex flex-wrap items-center gap-2">
                        <label htmlFor={`perm-${link.id}`} className="sr-only">
                          {t('Permission level')}
                        </label>
                        <select
                          id={`perm-${link.id}`}
                          value={link.permissionLevel}
                          disabled={link.status === 'revoked'}
                          onChange={(e) =>
                            handleUpdateLink(link.id, { permissionLevel: e.target.value as PermissionLevel })
                          }
                          className="min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        >
                          <option value="minimal">{t('Minimal')}</option>
                          <option value="balanced">{t('Balanced')}</option>
                          <option value="full">{t('Full')}</option>
                        </select>
                        {link.status === 'active' ? (
                          <button
                            type="button"
                            onClick={() => handleUpdateLink(link.id, { status: 'revoked' })}
                            className="min-h-[40px] rounded-lg border border-red-300 px-3 text-sm font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300"
                          >
                            {t('Revoke Access')}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleUpdateLink(link.id, { status: 'active' })}
                            className="min-h-[40px] rounded-lg border border-stone-300 px-3 text-sm font-semibold text-stone-800 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200"
                          >
                            {t('Restore')}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'caregiver' && (
        <div className="space-y-6">
          {user.role !== 'senior' ? (
            <form
              onSubmit={handleRedeem}
              className="hc-surface grid grid-cols-1 gap-4 rounded-2xl border border-stone-200 bg-white p-6 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <label htmlFor="invite-code" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
                  {t('Senior Invite Code')}
                </label>
                <input
                  id="invite-code"
                  type="text"
                  required
                  value={redeemCode}
                  onChange={(e) => setRedeemCode(e.target.value)}
                  placeholder="BUDDY-XXXXXX"
                  className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-4 font-mono text-base uppercase text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="min-h-[46px] inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F5E4B] px-5 font-semibold text-white hover:bg-[#174839] dark:bg-emerald-700"
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  <span>{t('Link Senior')}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="hc-surface rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              {t('You are signed in with a Senior account. Use the Permissions tab to share an invite code with your caregiver.')}
            </div>
          )}

          {seniorSummary && (
            <section className="hc-surface space-y-5 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-stone-900 dark:text-white">
                    {seniorSummary.senior.displayName}
                  </h2>
                  <p className="text-sm text-stone-600 dark:text-slate-400">
                    {t('Permission level')}: <strong>{t(LEVEL_LABEL[seniorSummary.permissionLevel])}</strong>
                  </p>
                </div>
                <div className="flex gap-4 font-mono text-sm">
                  <span>{t('Check-ins')}: {seniorSummary.recentCheckinsCount}</span>
                  <span>{t('High-Risk Scams')}: {seniorSummary.highRiskScamsCount}</span>
                </div>
              </div>

              {seniorSummary.permissionLevel === 'minimal' ? (
                <p className="text-sm text-stone-600 dark:text-slate-300">
                  {t('Minimal permission is active: only summary activity counts are shared.')}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <h3 className="text-sm font-bold text-stone-800 dark:text-slate-200">{t('Latest Wellness Check-In')}</h3>
                    {seniorSummary.latestCheckin ? (
                      <div className="mt-2 space-y-1 text-sm text-stone-700 dark:text-slate-300">
                        <p className="font-mono">{t('Date')}: {seniorSummary.latestCheckin.checkinDate}</p>
                        <p className="font-mono">
                          {t('Mood')} {seniorSummary.latestCheckin.mood}/5 · {t('Energy')} {seniorSummary.latestCheckin.energy}/5
                        </p>
                        {seniorSummary.latestCheckin.note && <p>{t('Note')}: {seniorSummary.latestCheckin.note}</p>}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-stone-500">{t('No recent check-ins.')}</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-stone-800 dark:text-slate-200">{t('Safety Alerts')}</h3>
                    {seniorSummary.alerts && seniorSummary.alerts.length > 0 ? (
                      <ul className="mt-2 space-y-2">
                        {seniorSummary.alerts.map((alert) => (
                          <li key={alert.id} className="flex items-center justify-between gap-2 text-sm">
                            <span className={alert.resolved ? 'line-through opacity-60' : 'font-medium'}>
                              {alert.summary}
                            </span>
                            {!alert.resolved && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await api.resolveAlert(alert.id);
                                  const refreshed = await api.getSeniorSummary(seniorSummary.senior.id);
                                  setSeniorSummary(refreshed.summary);
                                }}
                                className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold hover:bg-stone-100 dark:border-slate-700"
                              >
                                {t('Resolve')}
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-stone-500">{t('No open safety alerts.')}</p>
                    )}
                  </div>
                </div>
              )}

              {seniorSummary.permissionLevel === 'full' && (
                <div>
                  <h3 className="text-sm font-bold text-stone-800 dark:text-slate-200">{t('Reminders')}</h3>
                  {seniorSummary.reminders.length === 0 ? (
                    <p className="mt-2 text-sm text-stone-500">{t('No reminders set.')}</p>
                  ) : (
                    <ul className="mt-2 space-y-2 text-sm text-stone-700 dark:text-slate-300">
                      {seniorSummary.reminders.map((r) => (
                        <li key={r.id}>
                          <strong>{r.title}</strong> ·{' '}
                          {r.status === 'acknowledged' ? t('Completed') : `${t('Due')} ${formatDateTime(r.dueAt)}`}
                          {r.ackAt && ` · ${t('Last done')} ${formatDateTime(r.ackAt)}`}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {tab === 'messaging' && (
        <div className="space-y-6">
          <form
            onSubmit={handleMessagingOnboard}
            className="hc-surface space-y-4 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#1F5E4B] dark:text-emerald-400" aria-hidden="true" />
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                {t('Verify Your Phone Number')}
              </h2>
            </div>
            <p className="text-sm text-stone-600 dark:text-slate-300">
              {t("The code must be sent from the senior's own phone, to prevent impersonation. Buddy does not send WhatsApp or SMS messages yet.")}
              {buddyNumber ? ` ${t('Official Buddy number')}: ${buddyNumber}` : ''}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="msg-chan" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
                  {t('Channel')}
                </label>
                <select
                  id="msg-chan"
                  value={msgChannel}
                  onChange={(e) => setMsgChannel(e.target.value as 'whatsapp' | 'sms')}
                  className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="whatsapp">{t('WhatsApp')}</option>
                  <option value="sms">{t('SMS')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="msg-phone" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
                  {t("Senior's Phone Number (with country code)")}
                </label>
                <input
                  id="msg-phone"
                  type="tel"
                  required
                  value={phoneE164}
                  onChange={(e) => setPhoneE164(e.target.value)}
                  placeholder="+919876543210"
                  className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-4 font-mono text-base text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <label className="flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border border-stone-300 p-3.5 dark:border-slate-700">
              <input
                type="checkbox"
                checked={ownedBySenior}
                onChange={(e) => setOwnedBySenior(e.target.checked)}
                className="h-5 w-5 accent-[#1F5E4B]"
              />
              <span className="text-sm font-medium text-stone-900 dark:text-white">
                {t('I confirm this phone belongs to the senior, who will send the HELLO code from it.')}
              </span>
            </label>

            <button
              type="submit"
              className="min-h-[46px] rounded-xl bg-[#1F5E4B] px-5 py-2.5 text-base font-semibold text-white hover:bg-[#174839] dark:bg-emerald-700"
            >
              {t('Generate HELLO Code')}
            </button>
          </form>

          <section className="hc-surface rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">{t('Registered Numbers')}</h2>
            {channels.length === 0 ? (
              <p className="mt-3 text-sm text-stone-600 dark:text-slate-400">{t('No phone numbers registered yet.')}</p>
            ) : (
              <div className="mt-4 divide-y divide-stone-200 dark:divide-slate-800">
                {channels.map((ch) => (
                  <div key={ch.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-mono text-base font-bold text-stone-900 dark:text-white">
                        {ch.channel.toUpperCase()} · {ch.phoneE164}
                      </p>
                      <p className="font-mono text-xs text-stone-600 dark:text-slate-400">
                        {t('HELLO code')}: <strong>{ch.helloToken}</strong> ·{' '}
                        <strong>
                          {t(
                            ch.status === 'backend_verified'
                              ? 'Verified'
                              : ch.status === 'paused'
                                ? 'Paused'
                                : 'Waiting for HELLO'
                          )}
                        </strong>
                      </p>
                    </div>
                    {ch.status !== 'paused' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await api.pauseMessaging(ch.id);
                          await loadAll();
                        }}
                        className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 text-xs font-semibold text-stone-800 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200"
                      >
                        <PauseCircle className="h-4 w-4" aria-hidden="true" />
                        <span>{t('Pause')}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
