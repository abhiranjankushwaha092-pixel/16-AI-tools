import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronUp,
  ExternalLink,
  Star,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { useHub } from '../context/HubContext';
import { ToolKind, UserRole } from '../types';
import { getToolAverageRating } from '../services/hubStorage';
import { ToolCard } from '../components/ToolCard';
import { ToolWorkbench } from '../components/utilities/ToolWorkbench';

export const ToolDetailPage: React.FC = () => {
  const {
    tools,
    categories,
    reviews,
    selectedToolId,
    currentUser,
    favorites,
    upvotedToolIds,
    navigateTo,
    toggleFavorite,
    toggleUpvote,
    recordToolLaunch,
    submitReview,
    deleteReview,
    toggleReviewHelpful,
    openAuthModal,
  } = useHub();

  const workbenchRef = useRef<HTMLDivElement>(null);

  const tool = useMemo(
    () => tools.find((t) => t.id === selectedToolId) ?? tools[0] ?? null,
    [tools, selectedToolId]
  );

  const toolReviews = useMemo(() => {
    if (!tool) return [];
    return reviews
      .filter((r) => r.toolId === tool.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [reviews, tool]);

  const userExistingReview = useMemo(() => {
    if (!currentUser || !tool) return null;
    return toolReviews.find((r) => r.userId === currentUser.id) ?? null;
  }, [currentUser, tool, toolReviews]);

  const [ratingInput, setRatingInput] = useState<number>(userExistingReview?.rating ?? 5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewTitle, setReviewTitle] = useState<string>(userExistingReview?.title ?? '');
  const [reviewComment, setReviewComment] = useState<string>(userExistingReview?.comment ?? '');
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    setRatingInput(userExistingReview?.rating ?? 5);
    setReviewTitle(userExistingReview?.title ?? '');
    setReviewComment(userExistingReview?.comment ?? '');
    setReviewError(null);
  }, [tool?.id, userExistingReview?.id]);

  if (!tool) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-400">No tool selected.</p>
        <button
          type="button"
          onClick={() => navigateTo('directory')}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
        >
          Back to Directory
        </button>
      </div>
    );
  }

  const category = categories.find((c) => c.id === tool.categoryId);
  const isFavorited = favorites.includes(tool.id);
  const isUpvoted = upvotedToolIds.includes(tool.id);
  const { average, count } = getToolAverageRating(tool.id, reviews);

  const starCounts = [5, 4, 3, 2, 1].map((stars) => {
    const num = toolReviews.filter((r) => r.rating === stars).length;
    const pct = count > 0 ? Math.round((num / count) * 100) : 0;
    return { stars, num, pct };
  });

  const relatedTools = tools
    .filter((t) => t.categoryId === tool.categoryId && t.id !== tool.id)
    .slice(0, 3);

  const handleOpenWorkingUtility = () => {
    recordToolLaunch(tool.id);
    workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    const res = submitReview({
      toolId: tool.id,
      rating: ratingInput,
      title: reviewTitle,
      comment: reviewComment,
    });
    if (!res.ok) {
      setReviewError(res.error ?? 'Could not publish review.');
    }
  };

  const activeStarValue = hoverRating ?? ratingInput;

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={() => navigateTo('directory')}
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Directory
          </button>
          <span aria-hidden="true">/</span>
          {category && (
            <>
              <button
                type="button"
                onClick={() => navigateTo('directory', { categoryId: category.id })}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                {category.name}
              </button>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span className="text-slate-900 dark:text-slate-100">{tool.name}</span>
        </div>

        {/* Tool Header Block */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {category?.name ?? 'General'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-900 dark:text-white">{tool.pricing}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    tool.toolKind === ToolKind.WORKING_UTILITY
                      ? 'font-medium text-blue-600 dark:text-blue-400'
                      : ''
                  }
                >
                  {tool.toolKind === ToolKind.WORKING_UTILITY
                    ? 'Working Browser Utility'
                    : 'External Directory Listing'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {tool.launchCount.toLocaleString()} launches
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                {tool.name}
              </h1>
              <p className="mt-2 text-base font-medium text-slate-700 dark:text-slate-300">
                {tool.tagline}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {tool.description}
              </p>
            </div>

            {/* Action Cluster */}
            <div className="flex flex-wrap items-center gap-2.5 lg:flex-col lg:items-stretch lg:min-w-[210px]">
              {tool.toolKind === ToolKind.WORKING_UTILITY ? (
                <button
                  type="button"
                  onClick={handleOpenWorkingUtility}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 whitespace-nowrap"
                >
                  Open Tool Workbench
                </button>
              ) : (
                <a
                  href={tool.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => recordToolLaunch(tool.id)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 whitespace-nowrap"
                >
                  Open Tool
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleUpvote(tool.id)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors tabular-nums ${
                    isUpvoted
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  <span>{isUpvoted ? 'Upvoted' : 'Upvote'}</span>
                  <span className="font-mono text-xs">({tool.upvotes})</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleFavorite(tool.id)}
                  aria-label={isFavorited ? 'Remove from favorites' : 'Save tool'}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isFavorited
                      ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{isFavorited ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Features & Usage Instructions (hairline separated, no nested cards) */}
          <div className="mt-8 grid gap-8 border-t border-slate-200 pt-7 dark:border-slate-800 md:grid-cols-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Key Features
              </h2>
              <ul className="mt-3.5 space-y-2.5">
                {tool.features.map((feat, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                How to Get Started
              </h2>
              <ol className="mt-3.5 space-y-2.5">
                {tool.instructions.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400"
                  >
                    <span className="mt-0.5 font-mono text-xs font-semibold text-slate-400 tabular-nums dark:text-slate-500">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Interactive Client-Side Workbench for Working Utilities */}
        {tool.toolKind === ToolKind.WORKING_UTILITY && tool.utilityKey && (
          <div ref={workbenchRef} className="mt-8">
            <ToolWorkbench
              utilityKey={tool.utilityKey}
              onInteract={() => recordToolLaunch(tool.id)}
            />
          </div>
        )}

        {/* Ratings & Reviews Section */}
        <section
          aria-labelledby="reviews-heading"
          className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end">
            <div>
              <h2
                id="reviews-heading"
                className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                Community Ratings & Reviews
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Evaluate {tool.name} with a star rating, written review, or upvote.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{tool.upvotes} community upvotes</span>
              <span aria-hidden="true">·</span>
              <span>{count} {count === 1 ? 'review' : 'reviews'}</span>
            </div>
          </div>

          <div className="mt-7 grid gap-8 lg:grid-cols-12">
            {/* Rating Breakdown & Submission Form */}
            <div className="space-y-7 lg:col-span-5">
              {/* Summary & Distribution */}
              <div className="flex items-start gap-6">
                <div>
                  <p className="font-mono text-4xl font-bold text-slate-950 tabular-nums dark:text-white">
                    {count > 0 ? average.toFixed(1) : '—'}
                  </p>
                  <div className="mt-1.5 flex items-center gap-0.5" aria-label={`Rated ${average} out of 5`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= Math.round(average)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {count} {count === 1 ? 'rating' : 'ratings'}
                  </p>
                </div>

                <div className="flex-1 space-y-1.5">
                  {starCounts.map((row) => (
                    <div key={row.stars} className="flex items-center gap-2 text-xs">
                      <span className="w-6 font-mono text-slate-600 tabular-nums dark:text-slate-400">
                        {row.stars}★
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-amber-400 transition-all"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono text-slate-500 tabular-nums dark:text-slate-400">
                        {row.num}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Write a Review Form */}
              <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {userExistingReview ? 'Update your review' : 'Write a review'}
                </h3>

                {currentUser ? (
                  <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Your Star Rating
                      </label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRatingInput(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(null)}
                            aria-label={`Rate ${star} out of 5 stars`}
                            className="rounded p-1 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-blue-600"
                          >
                            <Star
                              className={`h-6 w-6 ${
                                star <= activeStarValue
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300 dark:text-slate-700'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-2 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {activeStarValue} / 5
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Headline
                      </label>
                      <input
                        type="text"
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        placeholder="Summarize your experience in one line"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Review Details
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share what worked well, limitations, or team use cases..."
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    {reviewError && (
                      <p className="text-xs text-rose-600 dark:text-rose-400">{reviewError}</p>
                    )}

                    <button
                      type="submit"
                      className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
                    >
                      {userExistingReview ? 'Update Review' : 'Publish Review'}
                    </button>
                  </form>
                ) : (
                  <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Sign in to submit a star rating, write a review, or upvote tools.
                    </p>
                    <button
                      type="button"
                      onClick={() => openAuthModal(`Sign in to rate and review ${tool.name}.`)}
                      className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
                    >
                      Sign In to Review
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Reviews List */}
            <div className="lg:col-span-7">
              {toolReviews.length > 0 ? (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {toolReviews.map((rev) => {
                    const canDelete =
                      currentUser?.id === rev.userId || currentUser?.role === UserRole.ADMIN;
                    return (
                      <article key={rev.id} className="py-5 first:pt-0 last:pb-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {rev.userName}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{rev.userRoleLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {new Date(rev.createdAt).toLocaleDateString()}
                              </span>
                            </div>

                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`h-3.5 w-3.5 ${
                                      star <= rev.rating
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-300 dark:text-slate-700'
                                    }`}
                                  />
                                ))}
                              </div>
                              <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                                {rev.title}
                              </h4>
                            </div>
                          </div>

                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => deleteReview(rev.id)}
                              aria-label="Delete review"
                              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {rev.comment}
                        </p>

                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => toggleReviewHelpful(rev.id)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white tabular-nums"
                          >
                            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                            Helpful ({rev.helpfulCount})
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-8 text-center dark:border-slate-800 dark:bg-slate-950">
                  <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    No reviews yet
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Be the first user to rate and review {tool.name}.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Related Tools */}
        {relatedTools.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Related Tools in {category?.name}
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedTools.map((rel) => (
                <ToolCard key={rel.id} tool={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
