import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Clock,
  LogOut,
  Moon,
  Settings,
  Sun,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useHub } from '../context/HubContext';
import { ToolCard } from '../components/ToolCard';
import { UserRole } from '../types';

export const UserDashboardPage: React.FC = () => {
  const {
    currentUser,
    tools,
    categories,
    reviews,
    favorites,
    recentlyUsed,
    theme,
    toggleTheme,
    openAuthModal,
    quickSignInDemo,
    signOut,
    navigateTo,
    updateCurrentProfile,
    clearRecentlyUsed,
  } = useHub();

  const [activeTab, setActiveTab] = useState<'recent' | 'favorites' | 'settings'>('recent');
  const [nameInput, setNameInput] = useState(currentUser?.name ?? '');
  const [jobTitleInput, setJobTitleInput] = useState(currentUser?.jobTitle ?? '');
  const [prefCategoryInput, setPrefCategoryInput] = useState(
    currentUser?.preferredCategoryId ?? 'cat-productivity'
  );
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setNameInput(currentUser.name);
      setJobTitleInput(currentUser.jobTitle);
      setPrefCategoryInput(currentUser.preferredCategoryId);
    }
  }, [currentUser]);

  const favoriteTools = useMemo(
    () => tools.filter((t) => favorites.includes(t.id)),
    [tools, favorites]
  );

  const recentTools = useMemo(() => {
    return recentlyUsed
      .map((entry) => {
        const tool = tools.find((t) => t.id === entry.toolId);
        return tool ? { tool, usedAt: entry.usedAt } : null;
      })
      .filter((item): item is { tool: (typeof tools)[number]; usedAt: string } => item !== null);
  }, [recentlyUsed, tools]);

  const userReviewCount = useMemo(() => {
    if (!currentUser) return 0;
    return reviews.filter((r) => r.userId === currentUser.id).length;
  }, [reviews, currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-slate-50 py-16 dark:bg-slate-950">
        <div className="mx-auto max-w-lg px-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <UserIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Sign in to access your Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              View your recently launched AI tools, manage saved favorites, and customize your
              workspace preferences.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Sign In / Create Account
              </button>
              <button
                type="button"
                onClick={() => quickSignInDemo(UserRole.USER)}
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Continue as Demo User
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    updateCurrentProfile({
      name: nameInput.trim(),
      jobTitle: jobTitleInput.trim() || 'AI Tools Explorer',
      preferredCategoryId: prefCategoryInput,
    });
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-7 dark:border-slate-800 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 overflow-hidden rounded-full border border-slate-200 bg-slate-200 dark:border-slate-800 dark:bg-slate-800 shrink-0">
              {currentUser.avatarUrl && !avatarError ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-slate-700 dark:text-slate-200">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {currentUser.name}
              </h1>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                {currentUser.jobTitle} · {currentUser.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('directory')}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              Browse Directory
            </button>
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <div className="mt-6 grid grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          <div className="px-5 py-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Saved Favorites</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {favoriteTools.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Recently Used</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {recentTools.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Published Reviews</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {userReviewCount}
            </p>
          </div>
        </div>

        {/* Dashboard Section Navigation */}
        <div className="mt-7 flex flex-wrap items-center gap-1 border-b border-slate-200 pb-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('recent')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              activeTab === 'recent'
                ? 'bg-slate-900 text-white dark:bg-blue-500'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            Recently Used Tools
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('favorites')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              activeTab === 'favorites'
                ? 'bg-slate-900 text-white dark:bg-blue-500'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
            }`}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            Favorite Tools ({favoriteTools.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              activeTab === 'settings'
                ? 'bg-slate-900 text-white dark:bg-blue-500'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
            }`}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            Account Settings
          </button>
        </div>

        {/* Tab 1: Recently Used */}
        {activeTab === 'recent' && (
          <div className="mt-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Recently Used Tools
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Recorded whenever you open a directory listing or run a built-in utility.
                </p>
              </div>
              {recentTools.length > 0 && (
                <button
                  type="button"
                  onClick={clearRecentlyUsed}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear History
                </button>
              )}
            </div>

            {recentTools.length > 0 ? (
              <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentTools.map(({ tool, usedAt }) => {
                    const cat = categories.find((c) => c.id === tool.categoryId);
                    return (
                      <div
                        key={tool.id}
                        className="flex flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span>{cat?.name ?? 'General'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{tool.pricing}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              Last used {new Date(usedAt).toLocaleDateString()}
                            </span>
                          </div>
                          <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                            {tool.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                            {tool.tagline}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigateTo('tool-detail', { toolId: tool.id })}
                          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 sm:self-center whitespace-nowrap shrink-0"
                        >
                          Open Details
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  No recent tool launches yet
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Open any tool from the directory to keep quick access here.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('directory')}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Explore Tools
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Favorite Tools */}
        {activeTab === 'favorites' && (
          <div className="mt-7">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Saved Favorite Tools
            </h2>
            {favoriteTools.length > 0 ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Your saved list is empty
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Bookmark tools while browsing the directory to build your personal stack.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('directory')}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Browse Directory
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Account Settings */}
        {activeTab === 'settings' && (
          <div className="mt-7 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSettingsSubmit}
              className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Profile & Preferences
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Changes persist locally in your browser session.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Role / Title
                </label>
                <input
                  type="text"
                  value={jobTitleInput}
                  onChange={(e) => setJobTitleInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Preferred Workflow Category
                </label>
                <select
                  value={prefCategoryInput}
                  onChange={(e) => setPrefCategoryInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                Save Settings
              </button>
            </form>

            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Session & Appearance
              </h2>
              <div className="space-y-3 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Account Role</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {currentUser.role}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Auth Provider</span>
                  <span className="font-medium capitalize text-slate-900 dark:text-white">
                    {currentUser.authProvider}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Theme</span>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/30"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
