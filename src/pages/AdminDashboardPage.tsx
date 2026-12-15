import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  FolderKanban,
  LayoutGrid,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { ToolFormInput, useHub } from '../context/HubContext';
import {
  AITool,
  Category,
  PricingTier,
  ToolKind,
  UserRole,
  UserStatus,
} from '../types';

type AdminTab = 'tools' | 'featured' | 'categories' | 'users';

const ICON_OPTIONS = [
  'PenLine',
  'Image',
  'Film',
  'Code2',
  'Layers',
  'GraduationCap',
  'Briefcase',
  'Compass',
];

export const AdminDashboardPage: React.FC = () => {
  const {
    currentUser,
    tools,
    categories,
    users,
    reviews,
    quickSignInDemo,
    openAuthModal,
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
    showToast,
  } = useHub();

  const [activeTab, setActiveTab] = useState<AdminTab>('tools');
  const [toolQuery, setToolQuery] = useState('');

  // Tool Add / Edit Modal State
  const [toolModalOpen, setToolModalOpen] = useState(false);
  const [editingToolId, setEditingToolId] = useState<string | null>(null);
  const [toolForm, setToolForm] = useState<ToolFormInput>({
    name: '',
    tagline: '',
    description: '',
    categoryId: categories[0]?.id ?? 'cat-productivity',
    pricing: PricingTier.FREEMIUM,
    toolKind: ToolKind.DIRECTORY_LISTING,
    websiteUrl: '',
    features: [],
    instructions: [],
    featured: false,
  });
  const [featuresText, setFeaturesText] = useState('');
  const [instructionsText, setInstructionsText] = useState('');

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('Layers');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catError, setCatError] = useState<string | null>(null);

  const featuredCount = useMemo(() => tools.filter((t) => t.featured).length, [tools]);
  const totalLaunches = useMemo(
    () => tools.reduce((sum, t) => sum + t.launchCount, 0),
    [tools]
  );

  const filteredAdminTools = useMemo(() => {
    const q = toolQuery.trim().toLowerCase();
    if (!q) return tools;
    return tools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.pricing.toLowerCase().includes(q)
    );
  }, [tools, toolQuery]);

  if (!currentUser || currentUser.role !== UserRole.ADMIN) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-slate-50 py-16 dark:bg-slate-950">
        <div className="mx-auto max-w-lg px-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-blue-600 dark:border-slate-800 dark:bg-slate-950 dark:text-blue-400">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Admin Console Access Required
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {currentUser
                ? `You are currently signed in as ${currentUser.name} (${currentUser.role}). Switch to an Administrator account to manage tools, categories, featured slots, and users.`
                : 'Sign in with an Administrator account to manage the AI Tools Hub catalog, categories, featured listings, and users.'}
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => quickSignInDemo(UserRole.ADMIN)}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Sign In as Demo Admin
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('Sign in with an Admin account.')}
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Open Sign In
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const openCreateToolModal = () => {
    setEditingToolId(null);
    setToolForm({
      name: '',
      tagline: '',
      description: '',
      categoryId: categories[0]?.id ?? 'cat-productivity',
      pricing: PricingTier.FREEMIUM,
      toolKind: ToolKind.DIRECTORY_LISTING,
      websiteUrl: 'https://',
      features: [],
      instructions: [],
      featured: false,
    });
    setFeaturesText('Fast workflow setup\nExportable outputs');
    setInstructionsText('Create an account\nConfigure your workspace template');
    setToolModalOpen(true);
  };

  const openEditToolModal = (tool: AITool) => {
    setEditingToolId(tool.id);
    setToolForm({
      name: tool.name,
      tagline: tool.tagline,
      description: tool.description,
      categoryId: tool.categoryId,
      pricing: tool.pricing,
      toolKind: tool.toolKind,
      websiteUrl: tool.websiteUrl,
      features: tool.features,
      instructions: tool.instructions,
      featured: tool.featured,
    });
    setFeaturesText(tool.features.join('\n'));
    setInstructionsText(tool.instructions.join('\n'));
    setToolModalOpen(true);
  };

  const handleSaveTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolForm.name.trim() || !toolForm.tagline.trim()) {
      showToast('Tool name and tagline are required', 'error');
      return;
    }

    const payload: ToolFormInput = {
      ...toolForm,
      features: featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      instructions: instructionsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    };

    if (editingToolId) {
      updateTool(editingToolId, payload);
    } else {
      addTool(payload);
    }
    setToolModalOpen(false);
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCatError(null);
    if (!catName.trim()) {
      setCatError('Category name is required.');
      return;
    }

    if (editingCategoryId) {
      updateCategory(editingCategoryId, {
        name: catName.trim(),
        description: catDesc.trim(),
        iconName: catIcon,
      });
      setEditingCategoryId(null);
    } else {
      addCategory({
        name: catName.trim(),
        description: catDesc.trim() || 'Curated AI software tools.',
        iconName: catIcon,
      });
    }
    setCatName('');
    setCatDesc('');
    setCatIcon('Layers');
  };

  const startEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.name);
    setCatDesc(cat.description);
    setCatIcon(cat.iconName);
    setCatError(null);
  };

  const handleDeleteCategory = (categoryId: string) => {
    setCatError(null);
    const res = deleteCategory(categoryId);
    if (!res.ok) {
      setCatError(res.error ?? 'Cannot delete category.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Admin Top Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Platform Administration · {currentUser.name}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={resetDemoCatalog}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Sample Data
            </button>
            <button
              type="button"
              onClick={openCreateToolModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add AI Tool
            </button>
          </div>
        </div>

        {/* Statistics Grid (Tabular Numerals) */}
        <div className="mt-6 grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
          <div className="px-5 py-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total AI Tools</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {tools.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Featured Tools</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {featuredCount}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Categories</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {categories.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Registered Users</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {users.length}
            </p>
          </div>
          <div className="col-span-2 px-5 py-4 lg:col-span-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">Launches / Reviews</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {totalLaunches.toLocaleString()}{' '}
              <span className="text-xs font-normal text-slate-400">/ {reviews.length}</span>
            </p>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="mt-7 flex flex-wrap items-center gap-1 border-b border-slate-200 pb-3 dark:border-slate-800">
          {(
            [
              { id: 'tools', label: 'Manage Tools', icon: LayoutGrid },
              { id: 'featured', label: 'Featured Tools', icon: Star },
              { id: 'categories', label: 'Categories', icon: FolderKanban },
              { id: 'users', label: 'Manage Users', icon: Users },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-blue-500'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: MANAGE TOOLS */}
        {activeTab === 'tools' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="relative max-w-sm flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={toolQuery}
                  onChange={(e) => setToolQuery(e.target.value)}
                  placeholder="Filter tools table..."
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                Showing {filteredAdminTools.length} tools
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Tool Name</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Pricing</th>
                    <th className="px-4 py-3 font-semibold">Listing Type</th>
                    <th className="px-4 py-3 text-right font-semibold">Upvotes</th>
                    <th className="px-4 py-3 text-center font-semibold">Featured</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredAdminTools.map((tool) => {
                    const cat = categories.find((c) => c.id === tool.categoryId);
                    return (
                      <tr
                        key={tool.id}
                        className="h-11 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                          {tool.name}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">
                          {cat?.name ?? 'Unassigned'}
                        </td>
                        <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                          {tool.pricing}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">
                          {tool.toolKind}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-700 tabular-nums dark:text-slate-300">
                          {tool.upvotes}
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => toggleToolFeatured(tool.id)}
                            aria-label={`Toggle featured for ${tool.name}`}
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                              tool.featured
                                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-300'
                                : 'border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Star
                              className={`h-3 w-3 ${tool.featured ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                            {tool.featured ? 'Featured' : 'Standard'}
                          </button>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditToolModal(tool)}
                              aria-label={`Edit ${tool.name}`}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteTool(tool.id)}
                              aria-label={`Delete ${tool.name}`}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: FEATURED TOOLS */}
        {activeTab === 'featured' && (
          <div className="mt-6">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Select which tools appear in the Homepage Featured AI Tools section ({featuredCount}{' '}
              currently active).
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool) => {
                const cat = categories.find((c) => c.id === tool.categoryId);
                return (
                  <div
                    key={tool.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {tool.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {cat?.name} · {tool.pricing}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleToolFeatured(tool.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        tool.featured
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                      }`}
                    >
                      {tool.featured && <Check className="h-3.5 w-3.5" />}
                      {tool.featured ? 'Featured' : 'Feature'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: MANAGE CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCategorySubmit}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-4"
            >
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {editingCategoryId ? 'Edit Category' : 'Add Category'}
              </h2>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. AI Audio"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short description of tools in this category..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Icon Preset
                </label>
                <select
                  value={catIcon}
                  onChange={(e) => setCatIcon(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  {ICON_OPTIONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </div>
              {catError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{catError}</p>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  {editingCategoryId ? 'Save Category' : 'Add Category'}
                </button>
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategoryId(null);
                      setCatName('');
                      setCatDesc('');
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {categories.map((cat) => {
                  const count = tools.filter((t) => t.categoryId === cat.id).length;
                  return (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-4 px-5 py-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                            {cat.name}
                          </h3>
                          <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                            · {count} {count === 1 ? 'tool' : 'tools'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                          {cat.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditCategory(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          aria-label={`Delete ${cat.name}`}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MANAGE USERS */}
        {activeTab === 'users' && (
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Provider</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((user) => (
                  <tr key={user.id} className="h-12">
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {user.jobTitle}
                      </p>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{user.email}</td>
                    <td className="px-4 py-2.5 capitalize text-slate-600 dark:text-slate-400">
                      {user.authProvider}
                    </td>
                    <td className="px-4 py-2.5">
                      <select
                        aria-label={`Change role for ${user.name}`}
                        value={user.role}
                        onChange={(e) => updateUserRole(user.id, e.target.value as UserRole)}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                      >
                        <option value={UserRole.USER}>User</option>
                        <option value={UserRole.ADMIN}>Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateUserStatus(
                            user.id,
                            user.status === UserStatus.ACTIVE
                              ? UserStatus.SUSPENDED
                              : UserStatus.ACTIVE
                          )
                        }
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                          user.status === UserStatus.ACTIVE
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                        }`}
                      >
                        {user.status}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-500 tabular-nums dark:text-slate-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Tool Modal */}
      {toolModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tool-modal-title"
        >
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setToolModalOpen(false)}
              aria-label="Close tool editor"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="tool-modal-title"
              className="font-display text-xl font-bold text-slate-900 dark:text-white"
            >
              {editingToolId ? 'Edit AI Tool' : 'Add New AI Tool'}
            </h2>

            <form onSubmit={handleSaveTool} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Tool Name
                  </label>
                  <input
                    type="text"
                    required
                    value={toolForm.name}
                    onChange={(e) => setToolForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Category
                  </label>
                  <select
                    value={toolForm.categoryId}
                    onChange={(e) =>
                      setToolForm((prev) => ({ ...prev, categoryId: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  One-line Tagline
                </label>
                <input
                  type="text"
                  required
                  value={toolForm.tagline}
                  onChange={(e) => setToolForm((prev) => ({ ...prev, tagline: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={toolForm.description}
                  onChange={(e) =>
                    setToolForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Pricing Tier
                  </label>
                  <select
                    value={toolForm.pricing}
                    onChange={(e) =>
                      setToolForm((prev) => ({ ...prev, pricing: e.target.value as PricingTier }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value={PricingTier.FREE}>Free</option>
                    <option value={PricingTier.FREEMIUM}>Freemium</option>
                    <option value={PricingTier.PAID}>Paid</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Listing Type
                  </label>
                  <select
                    value={toolForm.toolKind}
                    onChange={(e) =>
                      setToolForm((prev) => ({ ...prev, toolKind: e.target.value as ToolKind }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value={ToolKind.DIRECTORY_LISTING}>Directory Listing</option>
                    <option value={ToolKind.WORKING_UTILITY}>Working Utility</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Website URL
                  </label>
                  <input
                    type="url"
                    value={toolForm.websiteUrl}
                    onChange={(e) =>
                      setToolForm((prev) => ({ ...prev, websiteUrl: e.target.value }))
                    }
                    placeholder="https://example.com"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Key Features (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Instructions (one step per line)
                  </label>
                  <textarea
                    rows={3}
                    value={instructionsText}
                    onChange={(e) => setInstructionsText(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={toolForm.featured}
                  onChange={(e) =>
                    setToolForm((prev) => ({ ...prev, featured: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Feature this tool on the Homepage
              </label>

              <div className="flex justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setToolModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  {editingToolId ? 'Save Changes' : 'Create Tool'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
