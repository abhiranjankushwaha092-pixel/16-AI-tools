import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useHub } from '../context/HubContext';
import { ToolCard } from '../components/ToolCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { ToolKind } from '../types';

export const HomePage: React.FC = () => {
  const { tools, categories, reviews, navigateTo } = useHub();
  const [heroSearch, setHeroSearch] = useState('');
  const [heroImageError, setHeroImageError] = useState(false);
  const [showcaseImageError, setShowcaseImageError] = useState(false);

  const featuredTools = useMemo(() => tools.filter((t) => t.featured).slice(0, 6), [tools]);

  const recentlyAddedTools = useMemo(
    () =>
      [...tools]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 4),
    [tools]
  );

  const workingUtilityCount = useMemo(
    () => tools.filter((t) => t.toolKind === ToolKind.WORKING_UTILITY).length,
    [tools]
  );

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo('directory', { search: heroSearch.trim(), categoryId: 'all' });
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                Curated AI Directory · Local Evaluation Utilities
              </p>
              <h1
                className="mt-3 font-display font-bold tracking-tight text-slate-950 dark:text-white"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08, textWrap: 'balance' }}
              >
                Find, compare, and test practical AI tools in one workspace.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
                Explore vetted AI software across eight categories, read community ratings, save
                your stack, and run deterministic browser utilities before connecting paid APIs.
              </p>

              {/* Hero Search Bar */}
              <form onSubmit={handleHeroSearchSubmit} className="mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search tools by name, category, or workflow..."
                    aria-label="Search AI tools"
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 whitespace-nowrap shrink-0"
                >
                  Explore Directory
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-slate-500 dark:text-slate-400">
                <button
                  type="button"
                  onClick={() => navigateTo('playground')}
                  className="font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-blue-600 dark:text-slate-300 dark:decoration-slate-700 dark:hover:text-blue-400"
                >
                  Open Local AI Playground
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => navigateTo('directory', { categoryId: 'cat-coding' })}
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Browse AI Coding
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => navigateTo('directory', { categoryId: 'cat-writing' })}
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Browse AI Writing
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                {!heroImageError ? (
                  <img
                    src="/src/assets/images/hero_workspace_hub_1797320381258.jpg"
                    alt="Minimalist architectural studio desk with an ultrathin laptop running design grid workflows"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-8 text-center dark:from-slate-900 dark:to-slate-800">
                    <p className="font-display text-lg font-semibold text-slate-800 dark:text-slate-200">
                      AI TOOLS HUB
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Curated Software Directory & Interactive Workspace
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width 4-column factual index strip */}
          <div className="mt-10 grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/50 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="px-5 py-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Curated AI Tools</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
                {tools.length}
              </p>
            </div>
            <div className="px-5 py-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Specialized Categories</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
                {categories.length}
              </p>
            </div>
            <div className="px-5 py-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Browser Utilities</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
                {workingUtilityCount}
              </p>
            </div>
            <div className="px-5 py-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Community Reviews</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
                {reviews.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured AI Tools */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Featured AI Tools
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              High-utility platforms and interactive browser tools curated for daily workflows.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('directory', { categoryId: 'all' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            View all {tools.length} tools
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="border-y border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Popular Categories
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Browse tools organized by workflow discipline.
              </p>
            </div>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => {
              const count = tools.filter((t) => t.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigateTo('directory', { categoryId: cat.id })}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-5 text-left transition-colors hover:border-blue-600/40 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-blue-500/40 dark:hover:bg-slate-900"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <CategoryIcon
                        name={cat.iconName}
                        className="h-5 w-5 text-slate-700 transition-colors group-hover:text-blue-600 dark:text-slate-300 dark:group-hover:text-blue-400"
                      />
                      <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {count} {count === 1 ? 'tool' : 'tools'}
                      </span>
                    </div>
                    <h3 className="mt-3.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {cat.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Transparent Architecture & Playground Spotlight */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-12">
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Transparent Evaluation Architecture
            </p>
            <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Clear separation between directory listings, working tools, and local sandboxes.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Every listing in AI TOOLS HUB states whether it links to an external platform or runs
              directly in your browser. Use the built-in Prompt Structuring Workbench, Token Cost
              Estimator, or test prompt workflows in the Local AI Playground before wiring live APIs.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigateTo('playground')}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
              >
                Launch AI Playground
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('tool-detail', { toolId: 'tool-prompt-workbench' })}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Open Prompt Workbench
              </button>
            </div>
          </div>

          <div className="min-h-[240px] border-t border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950 lg:col-span-5 lg:border-l lg:border-t-0">
            {!showcaseImageError ? (
              <img
                src="/src/assets/images/directory_craft_showcase_1797320381285.jpg"
                alt="Minimalist matte notebooks, precision aluminum dial, and optical glass prism on architectural concrete"
                referrerPolicy="no-referrer"
                onError={() => setShowcaseImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[240px] items-center justify-center p-8 text-sm text-slate-500">
                Interactive Sandbox Preview
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recently Added Tools */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Recently Added Tools
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Latest software listings and utilities indexed in the directory.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('directory', { categoryId: 'all' })}
            className="text-sm font-medium text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
          >
            Browse newest
          </button>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recentlyAddedTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>
    </div>
  );
};
