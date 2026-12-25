import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, History, Loader2, LogOut, Trash2, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme, type ThemeMode } from '../context/ThemeContext.tsx';
import { Link } from '../context/RouterContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { usePageMetadata } from '../lib/seo.ts';

interface HistoryItem {
  id: number;
  toolSlug: string;
  toolName: string;
  status: 'completed' | 'failed';
  createdAt: string;
}

interface DashboardPayload {
  profile: {
    email: string;
    fullName: string;
    avatarUrl: string | null;
    createdAt: string;
  };
  preferences: {
    theme: ThemeMode;
    language: 'en' | 'es' | 'fr' | 'de';
  };
  history: HistoryItem[];
}

export function DashboardPage() {
  const {
    user,
    loading: authLoading,
    authError,
    canUseGoogleAuth,
    openAuthModal,
    signInWithGoogleProvider,
    signOutUser,
  } = useAuth();
  const { setTheme } = useTheme();

  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [prefTheme, setPrefTheme] = useState<ThemeMode>('light');
  const [prefLang, setPrefLang] = useState<'en' | 'es' | 'fr' | 'de'>('en');
  const [savingMsg, setSavingMsg] = useState<string | null>(null);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);

  usePageMetadata({
    title: 'Account Dashboard — ToolSpace',
    description: 'Manage your ToolSpace profile, theme preferences, and tool usage history.',
    canonicalPath: '/dashboard',
    noindex: true,
  });

  useEffect(() => {
    if (!user) {
      setData(null);
      return;
    }

    let cancelled = false;
    const loadDashboard = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await authFetch('/api/dashboard');
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error ?? 'Could not load dashboard.');
        }
        const payload = (await res.json()) as DashboardPayload;
        if (!cancelled) {
          setData(payload);
          setFullName(payload.profile.fullName || user.displayName || '');
          setPrefTheme(payload.preferences.theme);
          setPrefLang(payload.preferences.language);
          setTheme(payload.preferences.theme);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadDashboard();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMsg(null);
    setError(null);
    try {
      const res = await authFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? 'Failed to save profile.');
      }
      const body = (await res.json()) as { profile: DashboardPayload['profile'] };
      setData((prev) => (prev ? { ...prev, profile: body.profile } : prev));
      setSavingMsg('Profile updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update profile.');
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMsg(null);
    setError(null);
    try {
      const res = await authFetch('/api/preferences', {
        method: 'PUT',
        body: JSON.stringify({ theme: prefTheme, language: prefLang }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? 'Failed to save preferences.');
      }
      setTheme(prefTheme);
      setData((prev) =>
        prev ? { ...prev, preferences: { theme: prefTheme, language: prefLang } } : prev,
      );
      setSavingMsg('Preferences saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save preferences.');
    }
  };

  const handleDeleteHistoryItem = async (id: number) => {
    try {
      const res = await authFetch(`/api/history/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete entry.');
      setData((prev) =>
        prev ? { ...prev, history: prev.history.filter((item) => item.id !== id) } : prev,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove entry.');
    }
  };

  const handleClearHistory = async () => {
    try {
      const res = await authFetch('/api/history', { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not clear history.');
      setData((prev) => (prev ? { ...prev, history: [] } : prev));
      setSavingMsg('Activity history cleared.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear history.');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const res = await authFetch('/api/account', { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to remove account data.');
      await signOutUser();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete account data.');
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 flex items-center justify-center gap-2.5 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-blue-600" aria-hidden="true" />
        <span>Checking account session...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <User className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Sign in to your dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Accounts are optional. Sign in or create an account to sync your theme preferences and view tool usage metadata—your files always remain in your browser.
          </p>
          {authError && (
            <p className="text-xs text-red-600 dark:text-red-400">{authError}</p>
          )}
          <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
            {canUseGoogleAuth && (
              <button
                type="button"
                onClick={() => void signInWithGoogleProvider()}
                className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Continue with Google
              </button>
            )}
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-950/70 transition-colors"
            >
              Sign Up
            </button>
            <Link
              to="/tools"
              className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Continue as Guest
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Account Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Signed in as <span className="font-medium text-slate-900 dark:text-white">{user.email}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => void signOutUser()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 w-fit"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          Sign Out
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {savingMsg && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savingMsg}</span>
        </div>
      )}

      {loading && !data ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex items-center gap-2.5 text-sm text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" aria-hidden="true" />
          <span>Loading your account details...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-6">
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
                Profile
              </h2>
              <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-4">
                <div>
                  <label
                    htmlFor="dash-fullname"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Display Name
                  </label>
                  <input
                    id="dash-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  Save Profile
                </button>
              </form>
            </section>

            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
                Preferences
              </h2>
              <form onSubmit={(e) => void handleSavePreferences(e)} className="space-y-4">
                <div>
                  <label
                    htmlFor="dash-theme"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Theme
                  </label>
                  <select
                    id="dash-theme"
                    value={prefTheme}
                    onChange={(e) => setPrefTheme(e.target.value as ThemeMode)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    <option value="system">System default</option>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="dash-lang"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Preferred Language
                  </label>
                  <select
                    id="dash-lang"
                    value={prefLang}
                    onChange={(e) =>
                      setPrefLang(e.target.value as 'en' | 'es' | 'fr' | 'de')
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors"
                >
                  Save Preferences
                </button>
              </form>
            </section>

            <section className="rounded-xl border border-red-200 dark:border-red-900/70 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Delete Account Data
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Removes your stored profile, preferences, and tool history from ToolSpace and signs you out.
              </p>
              {!confirmDeleteAccount ? (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteAccount(true)}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  Delete Account Data
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleDeleteAccount()}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg bg-red-600 hover:bg-red-700 text-white"
                  >
                    Confirm Permanent Deletion
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAccount(false)}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </section>
          </div>

          <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Tool Activity History
                </h2>
              </div>
              {data && data.history.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleClearHistory()}
                  className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            {!data || data.history.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No tool activity recorded yet. Use any tool while signed in and its tool name and status will appear here.
                </p>
                <Link
                  to="/tools"
                  className="inline-block px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                >
                  Open a Tool
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {data.history.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/tools/${item.toolSlug}`}
                        className="text-sm font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 truncate block"
                      >
                        {item.toolName}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                        {item.status === 'completed' ? 'Completed' : 'Failed'} ·{' '}
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteHistoryItem(item.id)}
                      aria-label={`Delete ${item.toolName} entry`}
                      className="p-2 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
