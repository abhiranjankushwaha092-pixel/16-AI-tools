import React, { useMemo } from 'react';
import { Moon, RotateCcw, Search, Sun } from 'lucide-react';
import { useHub } from '../context/HubContext';
import { ToolCard } from '../components/ToolCard';
import { PricingTier, SortOption, ToolKind } from '../types';
import { getToolAverageRating } from '../services/hubStorage';

export const DirectoryPage: React.FC = () => {
  const { tools, categories, reviews, filters, setFilters, theme, toggleTheme } = useHub();

  const filteredTools = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const list = tools.filter((tool) => {
      if (filters.categoryId !== 'all' && tool.categoryId !== filters.categoryId) {
        return false;
      }
      if (filters.pricing !== 'all' && tool.pricing !== filters.pricing) {
        return false;
      }
      if (filters.toolKind !== 'all' && tool.toolKind !== filters.toolKind) {
        return false;
      }
      if (query) {
        const catName = categories.find((c) => c.id === tool.categoryId)?.name.toLowerCase() ?? '';
        const haystack = `${tool.name} ${tool.tagline} ${tool.description} ${catName}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (filters.sortBy) {
        case 'popular':
          return b.upvotes * 5 + b.launchCount - (a.upvotes * 5 + a.launchCount);
        case 'rating': {
          const ratingA = getToolAverageRating(a.id, reviews);
          const ratingB = getToolAverageRating(b.id, reviews);
          if (ratingB.average !== ratingA.average) return ratingB.average - ratingA.average;
          return ratingB.count - ratingA.count;
        }
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });
  }, [tools, categories, reviews, filters]);

  const resetFilters = () => {
    setFilters({
      search: '',
      categoryId: 'all',
      pricing: 'all',
      toolKind: 'all',
      sortBy: 'popular',
    });
  };

  const hasActiveFilter =
    filters.search.trim() !== '' ||
    filters.categoryId !== 'all' ||
    filters.pricing !== 'all' ||
    filters.toolKind !== 'all';

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Directory Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              AI Tools Directory
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Filter by workflow category, pricing model, or tool availability.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {filteredTools.length} of {tools.length} tools
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light or Dark mode"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-6 space-y-4">
          <div className="grid gap-3 md:grid-cols-12">
            {/* Search input */}
            <div className="relative md:col-span-5">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search by tool name or capability..."
                aria-label="Search tools by name"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            {/* Pricing segmented filter */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900 md:col-span-3">
              {(
                [
                  { label: 'All', value: 'all' },
                  { label: 'Free', value: PricingTier.FREE },
                  { label: 'Freemium', value: PricingTier.FREEMIUM },
                  { label: 'Paid', value: PricingTier.PAID },
                ] as const
              ).map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, pricing: item.value }))}
                  className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    filters.pricing === item.value
                      ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Tool Type filter */}
            <div className="md:col-span-2">
              <select
                aria-label="Filter by tool type"
                value={filters.toolKind}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, toolKind: e.target.value as 'all' | ToolKind }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="all">All Listing Types</option>
                <option value={ToolKind.WORKING_UTILITY}>Working Utilities</option>
                <option value={ToolKind.DIRECTORY_LISTING}>Directory Listings</option>
              </select>
            </div>

            {/* Sort dropdown */}
            <div className="md:col-span-2">
              <select
                aria-label="Sort tools"
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, sortBy: e.target.value as SortOption }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="popular">Sort: Most Popular</option>
                <option value="rating">Sort: Highest Rated</option>
                <option value="newest">Sort: Newest Added</option>
                <option value="name">Sort: Name (A–Z)</option>
              </select>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, categoryId: 'all' }))}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filters.categoryId === 'all'
                  ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => {
              const active = filters.categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, categoryId: cat.id }))}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Results Grid */}
        {filteredTools.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              No matching AI tools found
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Try clearing your search terms or switching category and pricing filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
