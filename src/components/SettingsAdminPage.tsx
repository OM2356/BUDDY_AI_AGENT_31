import React, { useEffect, useState } from 'react';
import { Download, ShieldAlert, Trash2, UserCheck } from 'lucide-react';
import type {
  AuditLogEntry,
  EmergencyContactItem,
  FeedbackEntry,
  SupportedLanguage,
  TextSize,
  ThemeMode,
  UserProfile,
  UserRole,
} from '../../shared/types';
import { ApiClientError, api } from '../lib/api';
import { TEXT_SIZE_LABEL, getTranslator, translateDynamic } from '../lib/translations';
import { LANGUAGE_LABELS } from '../lib/i18n';
import { NotificationCard } from './NotificationCard';

export function SettingsAdminPage({
  user,
  mode,
  onUserUpdated,
  onDeletedAccount,
}: {
  user: UserProfile;
  mode: 'settings' | 'admin';
  onUserUpdated: (user: UserProfile) => void;
  onDeletedAccount: () => void;
}) {
  const language = user.language;
  const t = getTranslator(language);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [contacts, setContacts] = useState<EmergencyContactItem[]>([]);
  const [contactName, setContactName] = useState('');
  const [contactRel, setContactRel] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [fbCategory, setFbCategory] = useState('general');
  const [fbRating, setFbRating] = useState(5);
  const [fbMessage, setFbMessage] = useState('');
  const [feedbackList, setFeedbackList] = useState<FeedbackEntry[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Admin state
  const [adminStatus, setAdminStatus] = useState<{
    passcodeConfigured: boolean;
    needsBootstrap: boolean;
    isAdmin: boolean;
  } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [overview, setOverview] = useState<Awaited<ReturnType<typeof api.adminOverview>> | null>(null);
  const [users, setUsers] = useState<Array<Pick<UserProfile, 'id' | 'email' | 'displayName' | 'role' | 'language' | 'createdAt'>>>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === 'settings') {
      Promise.all([api.listContacts(), api.listFeedback()])
        .then(([c, f]) => {
          setContacts(c.contacts);
          setFeedbackList(f.feedback);
        })
        .catch(() => {});
    } else {
      api
        .adminStatus()
        .then(async (status) => {
          setAdminStatus(status);
          if (status.isAdmin) {
            const [ov, us, logs] = await Promise.all([api.adminOverview(), api.adminUsers(), api.adminAuditLogs()]);
            setOverview(ov);
            setUsers(us.users);
            setAuditLogs(logs.logs);
          }
        })
        .catch((err) => setError(err instanceof ApiClientError ? err.message : 'Unable to load admin status.'));
    }
  }, [mode, user.role]);

  async function savePref(patch: {
    language?: SupportedLanguage;
    textSize?: TextSize;
    highContrast?: boolean;
    theme?: ThemeMode;
  }) {
    setError(null);
    try {
      const res = await api.updatePreferences(patch);
      onUserUpdated(res.user);
      setNotice(t('Preferences saved.'));
    } catch (err) {
      setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Could not update preferences.'));
    }
  }

  async function handleExport() {
    setError(null);
    try {
      const data = await api.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `buddy-elder-ai-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice(t('Your data export has been downloaded.'));
    } catch (err) {
      setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Export failed.'));
    }
  }

  if (mode === 'admin') {
    return (
      <div className="space-y-8 pb-12">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl dark:text-white">Admin Portal</h1>
          <p className="mt-1 text-base text-stone-600 dark:text-slate-300">
            Verify server passcode, manage user roles, confirm HELLO messaging channels, and review audit logs.
          </p>
        </div>

        {notice && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
            {notice}
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
            {error}
          </div>
        )}

        {user.role === 'senior' ? (
          <div className="hc-surface rounded-2xl border border-stone-200 bg-white p-6 text-base text-stone-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
            Senior accounts do not have access to administration controls.
          </div>
        ) : !adminStatus?.isAdmin ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              try {
                if (adminStatus?.needsBootstrap) {
                  await api.adminBootstrap(passcode);
                  const me = await api.me();
                  onUserUpdated(me.user);
                } else {
                  const res = await api.adminVerifyPasscode(passcode);
                  onUserUpdated(res.user);
                }
                setPasscode('');
              } catch (err) {
                setError(err instanceof ApiClientError ? err.message : 'Passcode verification failed.');
              }
            }}
            className="hc-surface max-w-md space-y-4 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">
              {adminStatus?.needsBootstrap ? 'First-Run Admin Passcode Setup' : 'Verify Admin Passcode'}
            </h2>
            <p className="text-sm text-stone-600 dark:text-slate-300">
              {adminStatus?.needsBootstrap
                ? 'No ADMIN_PASSCODE environment variable is set yet. Create a passcode to claim initial admin access.'
                : 'Enter the server ADMIN_PASSCODE to unlock admin controls.'}
            </p>
            <div>
              <label htmlFor="admin-pass" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
                Passcode
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-4 text-base text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="min-h-[46px] rounded-xl bg-[#1F5E4B] px-5 font-semibold text-white hover:bg-[#174839] dark:bg-emerald-700"
            >
              {adminStatus?.needsBootstrap ? 'Claim Admin Access' : 'Verify Passcode'}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            {overview && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="hc-surface rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-medium text-stone-600 dark:text-slate-400">Active Users</div>
                  <div className="mt-1 font-mono text-3xl font-bold text-stone-900 dark:text-white">
                    {overview.stats.totalUsers}
                  </div>
                </div>
                <div className="hc-surface rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-medium text-stone-600 dark:text-slate-400">Scam Checks</div>
                  <div className="mt-1 font-mono text-3xl font-bold text-stone-900 dark:text-white">
                    {overview.stats.totalScamChecks}
                  </div>
                </div>
                <div className="hc-surface rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-medium text-stone-600 dark:text-slate-400">Daily Check-Ins</div>
                  <div className="mt-1 font-mono text-3xl font-bold text-stone-900 dark:text-white">
                    {overview.stats.totalCheckins}
                  </div>
                </div>
              </div>
            )}

            <section className="hc-surface rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">Users &amp; Roles</h2>
              <div className="mt-4 divide-y divide-stone-200 dark:divide-slate-800">
                {users.map((u) => (
                  <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-semibold text-stone-900 dark:text-white">{u.displayName}</p>
                      <p className="text-xs text-stone-600 dark:text-slate-400">{u.email}</p>
                    </div>
                    <select
                      aria-label={`Role for ${u.email}`}
                      value={u.role}
                      onChange={async (e) => {
                        const nextRole = e.target.value as UserRole;
                        await api.adminChangeRole(u.id, nextRole);
                        const us = await api.adminUsers();
                        setUsers(us.users);
                        setNotice(`Updated role for ${u.email} to ${nextRole}.`);
                      }}
                      className="min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      <option value="senior">senior</option>
                      <option value="caregiver">caregiver</option>
                      <option value="admin">admin</option>
                    </select>
                  </div>
                ))}
              </div>
            </section>

            {overview && overview.messagingChannels.length > 0 && (
              <section className="hc-surface rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="text-lg font-bold text-stone-900 dark:text-white">Messaging HELLO Verification</h2>
                <div className="mt-4 divide-y divide-stone-200 dark:divide-slate-800">
                  {overview.messagingChannels.map((ch) => (
                    <div key={ch.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="font-mono text-sm">
                        <span>{ch.phone_e164}</span> · <span>{ch.hello_token}</span> ·{' '}
                        <strong className="uppercase">{ch.status}</strong>
                      </div>
                      {ch.status === 'pending_hello' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await api.adminVerifyHello(ch.id, ch.hello_token);
                            const ov = await api.adminOverview();
                            setOverview(ov);
                            setNotice(`Verified ${ch.phone_e164}`);
                          }}
                          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[#1F5E4B] px-3 text-xs font-semibold text-white"
                        >
                          <UserCheck className="h-4 w-4" aria-hidden="true" />
                          <span>Verify HELLO</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="hc-surface rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">Recent Audit Logs</h2>
              <div className="mt-3 divide-y divide-stone-200 text-xs dark:divide-slate-800">
                {auditLogs.slice(0, 15).map((log) => (
                  <div key={log.id} className="flex flex-wrap justify-between gap-2 py-2">
                    <span className="font-mono font-semibold text-stone-800 dark:text-slate-200">{log.action}</span>
                    <span className="font-mono text-stone-500 dark:text-slate-400">{log.createdAt}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl dark:text-white">{t('Accessibility & Account')}</h1>
        <p className="mt-1 text-base text-stone-600 dark:text-slate-300">
          {t('Customize text size, contrast, theme, emergency contacts, feedback, and privacy controls.')}
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          {error}
        </div>
      )}

      {/* Accessibility Preferences */}
      <section className="hc-surface space-y-5 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-stone-900 dark:text-white">{t('Display & Language')}</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="pref-lang" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
              {t('Preferred Language')}
            </label>
            <select
              id="pref-lang"
              value={user.language}
              onChange={(e) => savePref({ language: e.target.value as SupportedLanguage })}
              className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {LANGUAGE_LABELS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">{t('Text Size')}</span>
            <div className="grid grid-cols-4 gap-2">
              {(['sm', 'normal', 'lg', 'xl'] as TextSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => savePref({ textSize: sz })}
                  aria-label={t(TEXT_SIZE_LABEL[sz])}
                  aria-pressed={user.textSize === sz}
                  className={`min-h-[46px] rounded-xl border text-sm font-bold uppercase ${
                    user.textSize === sz
                      ? 'border-[#1F5E4B] bg-[#1F5E4B] text-white dark:bg-emerald-700'
                      : 'border-stone-300 text-stone-800 dark:border-slate-700 dark:text-slate-200'
                  }`}
                >
                  {sz === 'normal' ? 'M' : sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => savePref({ highContrast: !user.highContrast })}
            aria-pressed={user.highContrast}
            className="min-h-[46px] rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-900 hover:bg-stone-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
          >
            {t('High Contrast')}: {t(user.highContrast ? 'On' : 'Off')}
          </button>
          <button
            type="button"
            onClick={() => savePref({ theme: user.theme === 'dark' ? 'light' : 'dark' })}
            className="min-h-[46px] rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-900 hover:bg-stone-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
          >
            {t('Theme')}: {t(user.theme === 'dark' ? 'Dark' : 'Light')}
          </button>
        </div>
      </section>

      <NotificationCard language={language} />

      {/* Emergency Contacts */}
      <section className="hc-surface space-y-4 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-stone-900 dark:text-white">{t('Emergency Contacts')}</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            try {
              const res = await api.addContact({
                name: contactName,
                relationship: contactRel,
                phone: contactPhone,
                isPrimary: contacts.length === 0,
              });
              setContacts((prev) => [...prev, res.contact]);
              setContactName('');
              setContactRel('');
              setContactPhone('');
            } catch {
              setError(t('Could not save this contact.'));
            }
          }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            aria-label="Contact name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder={t('Name')}
            className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            type="text"
            required
            aria-label={t('Relationship')}
            value={contactRel}
            onChange={(e) => setContactRel(e.target.value)}
            placeholder={t('Relationship')}
            className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            type="tel"
            required
            aria-label={t('Phone number')}
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder={t('Phone number')}
            className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-[#1F5E4B] px-4 text-sm font-semibold text-white hover:bg-[#174839]"
          >
            {t('Add Contact')}
          </button>
        </form>

        {contacts.length > 0 && (
          <div className="divide-y divide-stone-200 dark:divide-slate-800">
            {contacts.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-2.5 text-sm">
                <span>
                  <strong>{c.name}</strong> ({c.relationship}) · <span className="font-mono">{c.phone}</span>
                </span>
                <button
                  type="button"
                  aria-label={`${t('Remove contact')} ${c.name}`}
                  onClick={async () => {
                    await api.deleteContact(c.id);
                    setContacts((prev) => prev.filter((item) => item.id !== c.id));
                  }}
                  className="rounded-lg p-2 text-stone-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Feedback */}
      <section className="hc-surface space-y-4 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-stone-900 dark:text-white">{t('Share Feedback')}</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            try {
              const res = await api.submitFeedback({ category: fbCategory, rating: fbRating, message: fbMessage });
              setFeedbackList((prev) => [res.entry, ...prev]);
              setFbMessage('');
              setNotice(t('Thank you! Feedback submitted.'));
            } catch {
              setError(t('Could not send feedback.'));
            }
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              aria-label={t('Feedback category')}
              value={fbCategory}
              onChange={(e) => setFbCategory(e.target.value)}
              className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="general">{t('General Experience')}</option>
              <option value="scam_shield">{t('Scam Shield')}</option>
              <option value="accessibility">{t('Accessibility')}</option>
              <option value="bug">{t('Report a Problem')}</option>
            </select>
            <select
              aria-label={t('Rating')}
              value={fbRating}
              onChange={(e) => setFbRating(Number(e.target.value))}
              className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5 {t('stars')}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            required
            aria-label={t('Feedback message')}
            value={fbMessage}
            onChange={(e) => setFbMessage(e.target.value)}
            placeholder={t('How can we make Buddy easier for you?')}
            className="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-[#1F5E4B] px-5 text-sm font-semibold text-white hover:bg-[#174839]"
          >
            {t('Submit Feedback')}
          </button>
        </form>
        {feedbackList.length > 0 && (
          <ul className="space-y-1 text-sm text-stone-600 dark:text-slate-400">
            {feedbackList.slice(0, 5).map((f) => (
              <li key={f.id}>
                {f.rating}/5 · {f.message}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="hc-surface space-y-4 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-stone-900 dark:text-white">{t('Change Password')}</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setNotice(null);
            try {
              await api.changePassword({ currentPassword, newPassword });
              setNotice(t('Password changed. Your other devices have been signed out.'));
              setCurrentPassword('');
              setNewPassword('');
            } catch (err) {
              setError(err instanceof ApiClientError ? translateDynamic(language, err.message) : t('Could not change the password.'));
            }
            window.scrollTo({ top: 0 });
          }}
          className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3"
        >
          <div>
            <label htmlFor="current-password" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
              {t('Current password')}
            </label>
            <input
              id="current-password"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3 text-base dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-slate-200">
              {t('New password (at least 8 characters)')}
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3 text-base dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            className="min-h-[46px] rounded-xl bg-[#1F5E4B] px-5 text-sm font-semibold text-white hover:bg-[#174839]"
          >
            {t('Change Password')}
          </button>
        </form>
      </section>

      {/* Data Export & Account Deletion */}
      <section className="hc-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-lg font-bold text-stone-900 dark:text-white">{t('Your Data & Privacy')}</h2>
          <p className="text-sm text-stone-600 dark:text-slate-300">
            {t('Download a copy of your records or permanently delete your account.')}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[46px] inline-flex items-center gap-2 rounded-xl border border-stone-300 px-4 text-sm font-semibold text-stone-900 hover:bg-stone-100 dark:border-slate-700 dark:text-white"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{t('Export My Data')}</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="min-h-[46px] inline-flex items-center gap-2 rounded-xl border border-red-300 px-4 text-sm font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300"
          >
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <span>{t('Delete Account')}</span>
          </button>
        </div>
      </section>

      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="del-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 dark:bg-slate-900">
            <h3 id="del-title" className="text-xl font-bold text-stone-900 dark:text-white">
              {t('Delete your account permanently?')}
            </h3>
            <p className="text-sm text-stone-600 dark:text-slate-300">
              {t('This removes your profile, check-ins, reminders, and conversations immediately.')}
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[44px] rounded-xl border border-stone-300 px-4 text-sm font-semibold"
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                onClick={async () => {
                  setConfirmDelete(false);
                  try {
                    await api.deleteAccount();
                    onDeletedAccount();
                  } catch {
                    setError(t('Could not delete the account. Please try again.'));
                  }
                }}
                className="min-h-[44px] rounded-xl bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800"
              >
                {t('Confirm Delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
