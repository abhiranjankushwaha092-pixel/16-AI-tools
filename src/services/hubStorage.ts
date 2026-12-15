import {
  SEED_CATEGORIES,
  SEED_REVIEWS,
  SEED_TOOLS,
  SEED_USERS,
} from '../data/seedData';
import {
  AITool,
  Category,
  HubStateSnapshot,
  RecentToolEntry,
  ToolReview,
  UserProfile,
  UserRole,
  UserStatus,
} from '../types';

const STORAGE_KEY = 'ai_tools_hub_state_v1';

function createInitialSnapshot(): HubStateSnapshot {
  return {
    tools: SEED_TOOLS,
    categories: SEED_CATEGORIES,
    reviews: SEED_REVIEWS,
    users: SEED_USERS,
    currentUserId: null,
    favoritesByUser: {
      'user-standard': ['tool-prompt-workbench', 'tool-claude', 'tool-figma-ai'],
      'user-admin': ['tool-token-estimator', 'tool-cursor'],
    },
    upvotesByUser: {
      'user-standard': ['tool-prompt-workbench', 'tool-claude', 'tool-notebooklm'],
      'user-admin': ['tool-token-estimator', 'tool-cursor'],
    },
    recentByUser: {
      'user-standard': [
        { toolId: 'tool-prompt-workbench', usedAt: '2026-12-14T18:10:00Z' },
        { toolId: 'tool-claude', usedAt: '2026-12-13T15:40:00Z' },
        { toolId: 'tool-figma-ai', usedAt: '2026-12-12T11:20:00Z' },
      ],
      'user-admin': [
        { toolId: 'tool-token-estimator', usedAt: '2026-12-14T20:05:00Z' },
        { toolId: 'tool-cursor', usedAt: '2026-12-14T16:30:00Z' },
      ],
    },
  };
}

export function loadHubState(): HubStateSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialSnapshot();
      saveHubState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<HubStateSnapshot>;
    const fallback = createInitialSnapshot();
    return {
      tools: Array.isArray(parsed.tools) && parsed.tools.length > 0 ? parsed.tools : fallback.tools,
      categories:
        Array.isArray(parsed.categories) && parsed.categories.length > 0
          ? parsed.categories
          : fallback.categories,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : fallback.reviews,
      users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : fallback.users,
      currentUserId: parsed.currentUserId ?? null,
      favoritesByUser: parsed.favoritesByUser ?? fallback.favoritesByUser,
      upvotesByUser: parsed.upvotesByUser ?? fallback.upvotesByUser,
      recentByUser: parsed.recentByUser ?? fallback.recentByUser,
    };
  } catch {
    return createInitialSnapshot();
  }
}

export function saveHubState(state: HubStateSnapshot): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly in restricted contexts
  }
}

export function resetHubState(): HubStateSnapshot {
  const initial = createInitialSnapshot();
  saveHubState(initial);
  return initial;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getToolAverageRating(toolId: string, reviews: ToolReview[]): {
  average: number;
  count: number;
} {
  const matching = reviews.filter((r) => r.toolId === toolId);
  if (matching.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = matching.reduce((acc, r) => acc + r.rating, 0);
  return {
    average: Number((sum / matching.length).toFixed(1)),
    count: matching.length,
  };
}

export function createNewUserRecord(params: {
  name: string;
  email: string;
  jobTitle?: string;
  authProvider: 'email' | 'google';
}): UserProfile {
  return {
    id: `user-${Date.now()}`,
    name: params.name.trim(),
    email: params.email.trim().toLowerCase(),
    role: UserRole.USER,
    status: UserStatus.ACTIVE,
    jobTitle: params.jobTitle?.trim() || 'AI Tools Explorer',
    preferredCategoryId: 'cat-productivity',
    authProvider: params.authProvider,
    createdAt: new Date().toISOString(),
  };
}

export function upsertRecentEntry(
  list: RecentToolEntry[],
  toolId: string
): RecentToolEntry[] {
  const filtered = list.filter((entry) => entry.toolId !== toolId);
  return [{ toolId, usedAt: new Date().toISOString() }, ...filtered].slice(0, 12);
}

export type { AITool, Category, ToolReview, UserProfile };
