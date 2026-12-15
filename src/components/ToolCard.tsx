import React from 'react';
import { ArrowUpRight, Bookmark, ChevronUp, Star } from 'lucide-react';
import { AITool, ToolKind } from '../types';
import { useHub } from '../context/HubContext';
import { getToolAverageRating } from '../services/hubStorage';

interface ToolCardProps {
  tool: AITool;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool }) => {
  const {
    categories,
    reviews,
    favorites,
    upvotedToolIds,
    toggleFavorite,
    toggleUpvote,
    navigateTo,
  } = useHub();

  const category = categories.find((c) => c.id === tool.categoryId);
  const isFavorited = favorites.includes(tool.id);
  const isUpvoted = upvotedToolIds.includes(tool.id);
  const { average, count } = getToolAverageRating(tool.id, reviews);

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div>
        {/* Unboxed inline metadata line (Zero-Pill Discipline) */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span>{category?.name ?? 'General'}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-slate-700 dark:text-slate-300">{tool.pricing}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              tool.toolKind === ToolKind.WORKING_UTILITY
                ? 'font-medium text-blue-600 dark:text-blue-400'
                : 'text-slate-500 dark:text-slate-400'
            }
          >
            {tool.toolKind === ToolKind.WORKING_UTILITY ? 'Working Utility' : 'Directory'}
          </span>
        </div>

        {/* Title & Tagline */}
        <button
          type="button"
          onClick={() => navigateTo('tool-detail', { toolId: tool.id })}
          className="mt-2.5 block text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <h3 className="font-display text-lg font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
            {tool.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {tool.tagline}
          </p>
        </button>
      </div>

      {/* Footer Actions & Metrics */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          <button
            type="button"
            onClick={() => toggleUpvote(tool.id)}
            aria-label={isUpvoted ? `Remove upvote from ${tool.name}` : `Upvote ${tool.name}`}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
              isUpvoted
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600'
            }`}
          >
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tool.upvotes}</span>
          </button>

          <span className="inline-flex items-center gap-1">
            <Star
              className={`h-3.5 w-3.5 ${
                count > 0
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-300 dark:text-slate-600'
              }`}
              aria-hidden="true"
            />
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {count > 0 ? average.toFixed(1) : 'New'}
            </span>
            {count > 0 && <span className="text-slate-400 dark:text-slate-500">({count})</span>}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => toggleFavorite(tool.id)}
            aria-label={isFavorited ? `Remove ${tool.name} from favorites` : `Save ${tool.name}`}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
              isFavorited
                ? 'border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-400'
                : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => navigateTo('tool-detail', { toolId: tool.id })}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white whitespace-nowrap shrink-0"
          >
            Details
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
