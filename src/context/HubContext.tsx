import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AITool,
  AppPage,
  Category,
  HubStateSnapshot,
  PricingTier,
  RecentToolEntry,
  SortOption,
  ToolKind,
  ToolReview,
  UserProfile,
  UserRole,
  UserStatus,
} from '../types';
import {
  createNewUserRecord,
  loadHubState,
  resetHubState,
  saveHubState,
  slugify,
  upsertRecentEntry,
} from '../services/hubStorage';

export interface DirectoryFilterState {
  search: string;
  categoryId: string;
  pricing: 'all' | PricingTier;
  toolKind: 'all' | ToolKind;
  sortBy: SortOption;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'neutral' | 'success' | 'error';
}

export interface ToolFormInput {
  name: string;
  tagline: string;
  description: string;
  categoryId: string;
  pricing: PricingTier;
  toolKind: ToolKind;
  websiteUrl: string;
  features: string[];
  instructions: string[];
  featured: boolean;
}

interface HubContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  page: AppPage;
  selectedToolId: string | null;
  navigateTo: (page: AppPage, options?: { toolId?: string; categoryId?: string; search?: string }) => void;
  filters: DirectoryFilterState;
  setFilters: React.Dispatch<React.SetStateAction<DirectoryFilterState>>;
  tools: AITool[];
  categories: Category[];
  reviews: ToolReview[];
  users: UserProfile[];
  currentUser: UserProfile | null;
  favorites: string[];
  upvotedToolIds: string[];
  recentlyUsed: RecentToolEntry[];
  authModalOpen: boolean;
  authModalReason: string | null;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  signInWithEmail: (email: string) => { ok: boolean; error?: string };
  signUpWithEmail: (name: string, email: string, jobTitle: string) => { ok: boolean; error?: string };
  signInWithGoogle: () => void;
  quickSignInDemo: (role: UserRole) => void;
  signOut: () => void;
  updateCurrentProfile: (updates: Partial<Pick<UserProfile, 'name' | 'jobTitle' | 'preferredCategoryId'>>) => void;
  toggleFavorite: (toolId: string) => void;
  toggleUpvote: (toolId: string) => void;
  recordToolLaunch: (toolId: string) => void;
  clearRecentlyUsed: () => void;
  submitReview: (params: { toolId: string; rating: number; title: string; comment: string }) => { ok: boolean; error?: string };
  deleteReview: (reviewId: string) => void;
  toggleReviewHelpful: (reviewId: string) => void;
  addTool: (input: ToolFormInput) => AITool;
  updateTool: (toolId: string, updates: Partial<ToolFormInput>) => void;
  deleteTool: (toolId: string) => void;
  toggleToolFeatured: (toolId: string) => void;
  addCategory: (input: { name: string; description: string; iconName: string }) => void;
  updateCategory: (categoryId: string, updates: Partial<Pick<Category, 'name' | 'description' | 'iconName'>>) => void;
  deleteCategory: (categoryId: string) => { ok: boolean; error?: string };
  updateUserRole: (userId: string, role: UserRole) => void;
  updateUserStatus: (userId: string, status: UserStatus) => void;
  resetDemoCatalog: () => void;
}

const HubContext = createContext<HubContextValue | null>(null);

const THEME_STORAGE_KEY = 'ai_tools_hub_theme';

export const HubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<HubStateSnapshot>(() => loadHubState());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  const [page, setPage] = useState<AppPage>('home');
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const [filters, setFilters] = useState<DirectoryFilterState>({
    search: '',
    categoryId: 'all',
    pricing: 'all',
    toolKind: 'all',
    sortBy: 'popular',
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [helpfulClickedIds, setHelpfulClickedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    saveHubState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'neutral') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId) ?? null;
  }, [state.currentUserId, state.users]);

  const favorites = useMemo(() => {
    if (!currentUser) return [];
    return state.favoritesByUser[currentUser.id] ?? [];
  }, [currentUser, state.favoritesByUser]);

  const upvotedToolIds = useMemo(() => {
    if (!currentUser) return [];
    return state.upvotesByUser[currentUser.id] ?? [];
  }, [currentUser, state.upvotesByUser]);

  const recentlyUsed = useMemo(() => {
    if (!currentUser) return [];
    return state.recentByUser[currentUser.id] ?? [];
  }, [currentUser, state.recentByUser]);

  const openAuthModal = useCallback((reason?: string) => {
    setAuthModalReason(reason ?? null);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalReason(null);
  }, []);

  const navigateTo = useCallback(
    (
      nextPage: AppPage,
      options?: { toolId?: string; categoryId?: string; search?: string }
    ) => {
      if (options?.toolId !== undefined) {
        setSelectedToolId(options.toolId);
      }
      if (nextPage === 'directory' && (options?.categoryId !== undefined || options?.search !== undefined)) {
        setFilters((prev) => ({
          ...prev,
          categoryId: options?.categoryId ?? prev.categoryId,
          search: options?.search ?? prev.search,
        }));
      }
      setPage(nextPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const signInWithEmail = useCallback(
    (email: string): { ok: boolean; error?: string } => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !normalized.includes('@')) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      const existing = state.users.find((u) => u.email.toLowerCase() === normalized);
      if (!existing) {
        return {
          ok: false,
          error: 'No account found with that email. Try Sign Up or use a quick demo account below.',
        };
      }
      if (existing.status === UserStatus.SUSPENDED) {
        return { ok: false, error: 'This account is currently suspended.' };
      }
      setState((prev) => ({ ...prev, currentUserId: existing.id }));
      closeAuthModal();
      showToast(`Signed in as ${existing.name}`, 'success');
      return { ok: true };
    },
    [state.users, closeAuthModal, showToast]
  );

  const signUpWithEmail = useCallback(
    (name: string, email: string, jobTitle: string): { ok: boolean; error?: string } => {
      const normalized = email.trim().toLowerCase();
      if (!name.trim()) {
        return { ok: false, error: 'Please enter your full name.' };
      }
      if (!normalized || !normalized.includes('@')) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      const exists = state.users.some((u) => u.email.toLowerCase() === normalized);
      if (exists) {
        return { ok: false, error: 'An account with this email already exists. Please sign in.' };
      }
      const newUser = createNewUserRecord({
        name,
        email: normalized,
        jobTitle,
        authProvider: 'email',
      });
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
      }));
      closeAuthModal();
      showToast(`Welcome to AI TOOLS HUB, ${newUser.name}`, 'success');
      return { ok: true };
    },
    [state.users, closeAuthModal, showToast]
  );

  const signInWithGoogle = useCallback(() => {
    const googleUser =
      state.users.find((u) => u.email === 'alex@aitoolshub.io') ?? state.users[0];
    if (!googleUser) return;
    if (googleUser.status === UserStatus.SUSPENDED) {
      showToast('Demo Google account is suspended in Admin Users.', 'error');
      return;
    }
    setState((prev) => ({ ...prev, currentUserId: googleUser.id }));
    closeAuthModal();
    showToast(`Signed in with Google preview (${googleUser.name})`, 'success');
  }, [state.users, closeAuthModal, showToast]);

  const quickSignInDemo = useCallback(
    (role: UserRole) => {
      const target =
        state.users.find((u) => u.role === role && u.status === UserStatus.ACTIVE) ??
        state.users.find((u) => u.role === role);
      if (!target) return;
      if (target.status === UserStatus.SUSPENDED) {
        showToast('That account is currently suspended.', 'error');
        return;
      }
      setState((prev) => ({ ...prev, currentUserId: target.id }));
      closeAuthModal();
      showToast(`Signed in as ${target.name} (${target.role})`, 'success');
    },
    [state.users, closeAuthModal, showToast]
  );

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    if (page === 'admin' || page === 'dashboard') {
      setPage('home');
    }
    showToast('Signed out of your workspace');
  }, [page, showToast]);

  const updateCurrentProfile = useCallback(
    (updates: Partial<Pick<UserProfile, 'name' | 'jobTitle' | 'preferredCategoryId'>>) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)),
      }));
      showToast('Profile settings saved', 'success');
    },
    [currentUser, showToast]
  );

  const toggleFavorite = useCallback(
    (toolId: string) => {
      if (!currentUser) {
        openAuthModal('Sign in to save favorite AI tools to your personal workspace.');
        return;
      }
      setState((prev) => {
        const currentFavs = prev.favoritesByUser[currentUser.id] ?? [];
        const exists = currentFavs.includes(toolId);
        const nextFavs = exists
          ? currentFavs.filter((id) => id !== toolId)
          : [toolId, ...currentFavs];
        showToast(exists ? 'Removed from saved tools' : 'Saved to your favorites', 'success');
        return {
          ...prev,
          favoritesByUser: {
            ...prev.favoritesByUser,
            [currentUser.id]: nextFavs,
          },
        };
      });
    },
    [currentUser, openAuthModal, showToast]
  );

  const toggleUpvote = useCallback(
    (toolId: string) => {
      if (!currentUser) {
        openAuthModal('Sign in to upvote your favorite AI tools.');
        return;
      }
      setState((prev) => {
        const currentUpvotes = prev.upvotesByUser[currentUser.id] ?? [];
        const alreadyUpvoted = currentUpvotes.includes(toolId);
        const nextUserUpvotes = alreadyUpvoted
          ? currentUpvotes.filter((id) => id !== toolId)
          : [toolId, ...currentUpvotes];
        return {
          ...prev,
          tools: prev.tools.map((tool) =>
            tool.id === toolId
              ? { ...tool, upvotes: Math.max(0, tool.upvotes + (alreadyUpvoted ? -1 : 1)) }
              : tool
          ),
          upvotesByUser: {
            ...prev.upvotesByUser,
            [currentUser.id]: nextUserUpvotes,
          },
        };
      });
    },
    [currentUser, openAuthModal]
  );

  const recordToolLaunch = useCallback(
    (toolId: string) => {
      setState((prev) => {
        const nextRecent = currentUser
          ? {
              ...prev.recentByUser,
              [currentUser.id]: upsertRecentEntry(
                prev.recentByUser[currentUser.id] ?? [],
                toolId
              ),
            }
          : prev.recentByUser;

        return {
          ...prev,
          tools: prev.tools.map((t) =>
            t.id === toolId ? { ...t, launchCount: t.launchCount + 1 } : t
          ),
          recentByUser: nextRecent,
        };
      });
    },
    [currentUser]
  );

  const clearRecentlyUsed = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      recentByUser: {
        ...prev.recentByUser,
        [currentUser.id]: [],
      },
    }));
    showToast('Cleared recently used history');
  }, [currentUser, showToast]);

  const submitReview = useCallback(
    ({
      toolId,
      rating,
      title,
      comment,
    }: {
      toolId: string;
      rating: number;
      title: string;
      comment: string;
    }): { ok: boolean; error?: string } => {
      if (!currentUser) {
        openAuthModal('Sign in to rate tools and publish reviews.');
        return { ok: false, error: 'Authentication required.' };
      }
      if (rating < 1 || rating > 5) {
        return { ok: false, error: 'Please select a star rating from 1 to 5.' };
      }
      if (!comment.trim() || comment.trim().length < 10) {
        return { ok: false, error: 'Please write at least 10 characters describing your experience.' };
      }

      const existing = state.reviews.find(
        (r) => r.toolId === toolId && r.userId === currentUser.id
      );

      if (existing) {
        setState((prev) => ({
          ...prev,
          reviews: prev.reviews.map((r) =>
            r.id === existing.id
              ? {
                  ...r,
                  rating,
                  title: title.trim() || 'Updated Review',
                  comment: comment.trim(),
                  createdAt: new Date().toISOString(),
                }
              : r
          ),
        }));
        showToast('Your review has been updated', 'success');
        return { ok: true };
      }

      const newReview: ToolReview = {
        id: `rev-${Date.now()}`,
        toolId,
        userId: currentUser.id,
        userName: currentUser.name,
        userRoleLabel: currentUser.jobTitle || 'Community Member',
        rating,
        title: title.trim() || `${rating}-star review`,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
        helpfulCount: 0,
      };

      setState((prev) => ({
        ...prev,
        reviews: [newReview, ...prev.reviews],
      }));
      showToast('Review published', 'success');
      return { ok: true };
    },
    [currentUser, state.reviews, openAuthModal, showToast]
  );

  const deleteReview = useCallback(
    (reviewId: string) => {
      setState((prev) => ({
        ...prev,
        reviews: prev.reviews.filter((r) => r.id !== reviewId),
      }));
      showToast('Review removed');
    },
    [showToast]
  );

  const toggleReviewHelpful = useCallback(
    (reviewId: string) => {
      const alreadyClicked = Boolean(helpfulClickedIds[reviewId]);
      setHelpfulClickedIds((prev) => ({ ...prev, [reviewId]: !alreadyClicked }));
      setState((prev) => ({
        ...prev,
        reviews: prev.reviews.map((r) =>
          r.id === reviewId
            ? { ...r, helpfulCount: Math.max(0, r.helpfulCount + (alreadyClicked ? -1 : 1)) }
            : r
        ),
      }));
    },
    [helpfulClickedIds]
  );

  const addTool = useCallback(
    (input: ToolFormInput): AITool => {
      const now = new Date().toISOString();
      const newTool: AITool = {
        id: `tool-${Date.now()}`,
        slug: slugify(input.name) || `tool-${Date.now()}`,
        name: input.name.trim(),
        tagline: input.tagline.trim(),
        description: input.description.trim(),
        categoryId: input.categoryId,
        pricing: input.pricing,
        toolKind: input.toolKind,
        websiteUrl: input.websiteUrl.trim() || 'https://example.com',
        features: input.features.filter(Boolean),
        instructions: input.instructions.filter(Boolean),
        featured: input.featured,
        upvotes: 1,
        launchCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        tools: [newTool, ...prev.tools],
      }));
      showToast(`Added "${newTool.name}" to the directory`, 'success');
      return newTool;
    },
    [showToast]
  );

  const updateTool = useCallback(
    (toolId: string, updates: Partial<ToolFormInput>) => {
      setState((prev) => ({
        ...prev,
        tools: prev.tools.map((t) =>
          t.id === toolId
            ? {
                ...t,
                ...updates,
                slug: updates.name ? slugify(updates.name) : t.slug,
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
      }));
      showToast('Tool details updated', 'success');
    },
    [showToast]
  );

  const deleteTool = useCallback(
    (toolId: string) => {
      setState((prev) => ({
        ...prev,
        tools: prev.tools.filter((t) => t.id !== toolId),
        reviews: prev.reviews.filter((r) => r.toolId !== toolId),
      }));
      if (selectedToolId === toolId) {
        setSelectedToolId(null);
        setPage('directory');
      }
      showToast('Tool removed from directory');
    },
    [selectedToolId, showToast]
  );

  const toggleToolFeatured = useCallback((toolId: string) => {
    setState((prev) => ({
      ...prev,
      tools: prev.tools.map((t) =>
        t.id === toolId ? { ...t, featured: !t.featured, updatedAt: new Date().toISOString() } : t
      ),
    }));
  }, []);

  const addCategory = useCallback(
    (input: { name: string; description: string; iconName: string }) => {
      const newCategory: Category = {
        id: `cat-${Date.now()}`,
        name: input.name.trim(),
        slug: slugify(input.name),
        description: input.description.trim(),
        iconName: input.iconName || 'Layers',
      };
      setState((prev) => ({
        ...prev,
        categories: [...prev.categories, newCategory],
      }));
      showToast(`Category "${newCategory.name}" added`, 'success');
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (categoryId: string, updates: Partial<Pick<Category, 'name' | 'description' | 'iconName'>>) => {
      setState((prev) => ({
        ...prev,
        categories: prev.categories.map((c) =>
          c.id === categoryId
            ? {
                ...c,
                ...updates,
                slug: updates.name ? slugify(updates.name) : c.slug,
              }
            : c
        ),
      }));
      showToast('Category updated', 'success');
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (categoryId: string): { ok: boolean; error?: string } => {
      const assignedCount = state.tools.filter((t) => t.categoryId === categoryId).length;
      if (assignedCount > 0) {
        return {
          ok: false,
          error: `Reassign or remove the ${assignedCount} tool(s) in this category first.`,
        };
      }
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
      }));
      showToast('Category deleted');
      return { ok: true };
    },
    [state.tools, showToast]
  );

  const updateUserRole = useCallback(
    (userId: string, role: UserRole) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
      }));
      showToast(`Updated role to ${role}`, 'success');
    },
    [showToast]
  );

  const updateUserStatus = useCallback(
    (userId: string, status: UserStatus) => {
      if (currentUser?.id === userId && status === UserStatus.SUSPENDED) {
        showToast('You cannot suspend your own active admin session.', 'error');
        return;
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, status } : u)),
      }));
      showToast(`User status changed to ${status}`);
    },
    [currentUser, showToast]
  );

  const resetDemoCatalog = useCallback(() => {
    const fresh = resetHubState();
    setState(fresh);
    showToast('Catalog reset to initial sample dataset');
  }, [showToast]);

  const value: HubContextValue = {
    theme,
    toggleTheme,
    page,
    selectedToolId,
    navigateTo,
    filters,
    setFilters,
    tools: state.tools,
    categories: state.categories,
    reviews: state.reviews,
    users: state.users,
    currentUser,
    favorites,
    upvotedToolIds,
    recentlyUsed,
    authModalOpen,
    authModalReason,
    openAuthModal,
    closeAuthModal,
    toast,
    dismissToast,
    showToast,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    quickSignInDemo,
    signOut,
    updateCurrentProfile,
    toggleFavorite,
    toggleUpvote,
    recordToolLaunch,
    clearRecentlyUsed,
    submitReview,
    deleteReview,
    toggleReviewHelpful,
    addTool,
    updateTool,
    deleteTool,
    toggleToolFeatured,
    addCategory,
    updateCategory,
    deleteCategory,
    updateUserRole,
    updateUserStatus,
    resetDemoCatalog,
  };

  return <HubContext.Provider value={value}>{children}</HubContext.Provider>;
};

export function useHub(): HubContextValue {
  const ctx = useContext(HubContext);
  if (!ctx) {
    throw new Error('useHub must be used within HubProvider');
  }
  return ctx;
}
