import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useHub } from '../context/HubContext';

export const Footer: React.FC = () => {
  const { navigateTo, theme, toggleTheme, categories } = useHub();

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white"
            >
              AI TOOLS HUB
            </button>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              A curated directory and evaluation workspace for discovering practical AI software,
              comparing pricing models, and testing deterministic browser utilities without API
              lock-in.
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    Switch to Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    Switch to Dark Mode
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Platform
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Homepage
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('directory', { categoryId: 'all', search: '' })}
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Tools Directory
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('playground')}
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  AI Playground
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard')}
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  User Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('admin')}
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Admin Console
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Categories
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-slate-600 dark:text-slate-400">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigateTo('directory', { categoryId: cat.id })}
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} AI TOOLS HUB. Built with modular architecture.</p>
          <p>Directory entries and sample reviews are provided for initial evaluation.</p>
        </div>
      </div>
    </footer>
  );
};
