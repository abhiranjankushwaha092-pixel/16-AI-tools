export enum PricingTier {
  FREE = 'Free',
  FREEMIUM = 'Freemium',
  PAID = 'Paid',
}

export enum ToolKind {
  DIRECTORY_LISTING = 'Directory Listing',
  WORKING_UTILITY = 'Working Utility',
}

export enum UserRole {
  USER = 'User',
  ADMIN = 'Admin',
}

export enum UserStatus {
  ACTIVE = 'Active',
  SUSPENDED = 'Suspended',
}

export type SortOption = 'popular' | 'rating' | 'newest' | 'name';

export type AppPage = 'home' | 'directory' | 'playground' | 'tool-detail' | 'dashboard' | 'admin';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
}

export interface AITool {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  categoryId: string;
  pricing: PricingTier;
  toolKind: ToolKind;
  utilityKey?: 'prompt-workbench' | 'token-estimator' | 'readability-analyzer';
  websiteUrl: string;
  features: string[];
  instructions: string[];
  featured: boolean;
  upvotes: number;
  launchCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ToolReview {
  id: string;
  toolId: string;
  userId: string;
  userName: string;
  userRoleLabel: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  helpfulCount: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string;
  jobTitle: string;
  preferredCategoryId: string;
  authProvider: 'email' | 'google';
  createdAt: string;
}

export interface RecentToolEntry {
  toolId: string;
  usedAt: string;
}

export interface HubStateSnapshot {
  tools: AITool[];
  categories: Category[];
  reviews: ToolReview[];
  users: UserProfile[];
  currentUserId: string | null;
  favoritesByUser: Record<string, string[]>;
  upvotesByUser: Record<string, string[]>;
  recentByUser: Record<string, RecentToolEntry[]>;
}
