'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Archive,
  CheckSquare,
  Download,
  Edit3,
  FolderKanban,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import {
  listAllProjectsAdmin,
  removeProject,
  upsertProject,
} from '@/lib/firestore-data';
import { MAX_ATTACHMENT_BYTES } from '@/lib/firebase';
import { PROJECT_CATEGORIES, projectInputSchema, slugify } from '@/lib/schemas';
import { STITCH_IMAGES } from '@/lib/seed-data';
import type { PortfolioProject, ProjectCategory } from '@/lib/types';

export default function AdminProjectsPage() {
  const { user, authReady, isAdmin, showToast } = useFirebase();
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All Modules');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all');
  const [sortBy, setSortBy] = useState<'order' | 'alpha' | 'views'>('order');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [client, setClient] = useState('Case Study Sample');
  const [category, setCategory] = useState<ProjectCategory>('Enterprise SaaS');
  const [version, setVersion] = useState('v1.0.0');
  const [status, setStatus] = useState<'published' | 'draft' | 'archived'>('published');
  const [featured, setFeatured] = useState(false);
  const [isSample, setIsSample] = useState(true);
  const [sortOrder, setSortOrder] = useState(1);
  const [techStackText, setTechStackText] = useState('Next.js, TypeScript, PostgreSQL');
  const [imageUrl, setImageUrl] = useState(STITCH_IMAGES.projNovaCommerce);
  const [liveUrl, setLiveUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [challenge, setChallenge] = useState('');
  const [architecture, setArchitecture] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<PortfolioProject | null>(null);

  async function refreshProjects() {
    setLoading(true);
    try {
      const list = await listAllProjectsAdmin();
      setProjects(list);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;
    listAllProjectsAdmin()
      .then((list) => {
        if (active) setProjects(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (new URLSearchParams(window.location.search).get('create') !== '1') return;
    const timer = window.setTimeout(() => {
      setEditingId(undefined);
      setTitle('');
      setSlug('');
      setClient('Case Study Sample');
      setCategory('Enterprise SaaS');
      setVersion('v1.0.0');
      setStatus('published');
      setFeatured(false);
      setIsSample(true);
      setTechStackText('Next.js, TypeScript, Tailwind CSS');
      setImageUrl(STITCH_IMAGES.projNovaCommerce);
      setLiveUrl('');
      setRepoUrl('');
      setSummary('');
      setDescription('');
      setChallenge('');
      setArchitecture('');
      setFormError(null);
      setModalOpen(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function openCreateModal() {
    setEditingId(undefined);
    setTitle('');
    setSlug('');
    setClient('Case Study Sample');
    setCategory('Enterprise SaaS');
    setVersion('v1.0.0');
    setStatus('published');
    setFeatured(false);
    setIsSample(true);
    setSortOrder(projects.length + 1);
    setTechStackText('Next.js, TypeScript, Tailwind CSS');
    setImageUrl(STITCH_IMAGES.projNovaCommerce);
    setLiveUrl('');
    setRepoUrl('');
    setSummary('');
    setDescription('');
    setChallenge('');
    setArchitecture('');
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(proj: PortfolioProject) {
    setEditingId(proj.id);
    setTitle(proj.title);
    setSlug(proj.slug);
    setClient(proj.client);
    setCategory(proj.category);
    setVersion(proj.version || 'v1.0.0');
    setStatus(proj.status);
    setFeatured(proj.featured);
    setIsSample(proj.isSample);
    setSortOrder(proj.sortOrder ?? 1);
    setTechStackText(proj.techStack.join(', '));
    setImageUrl(proj.imageUrl || '');
    setLiveUrl(proj.liveUrl || '');
    setRepoUrl(proj.repoUrl || '');
    setSummary(proj.summary);
    setDescription(proj.description || '');
    setChallenge(proj.challenge || '');
    setArchitecture(proj.architecture || '');
    setFormError(null);
    setModalOpen(true);
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setFormError('Image exceeds 650 KB limit. Provide an HTTPS image URL or smaller image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveProject(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setFormError(null);

    const parsedTech = techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);

    const candidateSlug = slug.trim() ? slugify(slug) : slugify(title);

    const parsed = projectInputSchema.safeParse({
      title,
      slug: candidateSlug,
      client,
      category,
      summary,
      description,
      challenge,
      architecture,
      techStack: parsedTech,
      metrics: editingId
        ? projects.find((p) => p.id === editingId)?.metrics || []
        : [
            { label: 'Architecture', value: category },
            { label: 'Version', value: version },
          ],
      imageUrl,
      liveUrl,
      repoUrl,
      version,
      status,
      featured,
      isSample,
      sortOrder: Number(sortOrder) || 1,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Check project fields.');
      return;
    }

    setSaving(true);
    try {
      const existing = editingId ? projects.find((p) => p.id === editingId) : undefined;
      await upsertProject(
        {
          id: editingId,
          ...parsed.data,
          viewsCount: existing?.viewsCount ?? 0,
        },
        {
          uid: user.uid,
          name: user.displayName || user.email || 'Admin',
          email: user.email || '',
        }
      );
      setModalOpen(false);
      await refreshProjects();
      showToast(editingId ? 'Updated portfolio project.' : 'Created portfolio project.', 'success');
    } catch {
      setFormError('Failed to save project record.');
    } finally {
      setSaving(false);
    }
  }

  async function handleBulkStatus(nextStatus: 'published' | 'draft' | 'archived') {
    if (!user || selectedIds.length === 0) return;
    const actor = {
      uid: user.uid,
      name: user.displayName || user.email || 'Admin',
      email: user.email || '',
    };
    try {
      await Promise.all(
        selectedIds.map(async (id) => {
          const p = projects.find((x) => x.id === id);
          if (!p) return;
          await upsertProject({ ...p, status: nextStatus }, actor);
        })
      );
      setSelectedIds([]);
      await refreshProjects();
      showToast(`Updated ${selectedIds.length} projects to ${nextStatus}.`, 'success');
    } catch {
      showToast('Bulk update failed.', 'error');
    }
  }

  async function handleConfirmDelete() {
    if (!user || !deleteTarget) return;
    try {
      await removeProject(deleteTarget.id, deleteTarget.title, {
        uid: user.uid,
        name: user.displayName || user.email || 'Admin',
        email: user.email || '',
      });
      setDeleteTarget(null);
      await refreshProjects();
      showToast('Project deleted from repository.', 'info');
    } catch {
      showToast('Failed to delete project.', 'error');
    }
  }

  function handleExportCsv() {
    const header = ['ID', 'Title', 'Client', 'Category', 'Status', 'Version', 'Stack'];
    const rows = filteredProjects.map((p) => [
      p.id,
      `"${p.title.replace(/"/g, '""')}"`,
      `"${p.client.replace(/"/g, '""')}"`,
      p.category,
      p.status,
      p.version,
      `"${p.techStack.join(' | ')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laknexus-projects-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const qProj = searchQuery.trim().toLowerCase();
  const matchingProjects = projects.filter((p) => {
    if (categoryFilter !== 'All Modules' && p.category !== categoryFilter) return false;
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (!qProj) return true;
    return (
      p.title.toLowerCase().includes(qProj) ||
      p.client.toLowerCase().includes(qProj) ||
      p.techStack.some((t) => t.toLowerCase().includes(qProj))
    );
  });
  const filteredProjects =
    sortBy === 'alpha'
      ? [...matchingProjects].sort((a, b) => a.title.localeCompare(b.title))
      : sortBy === 'views'
        ? [...matchingProjects].sort((a, b) => (b.viewsCount ?? 0) - (a.viewsCount ?? 0))
        : [...matchingProjects].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  return (
    <AdminShell breadcrumb="Projects & Portfolio Manager" activeNav="/admin/projects">
      <div className="p-5 sm:p-8 max-w-[1440px] mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-code text-xs uppercase tracking-widest text-primary">
              Portfolio Repository
            </p>
            <h1 className="font-display text-3xl font-bold text-on-surface mt-1">
              Projects &amp; Case Studies
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-xs font-medium text-on-surface"
            >
              <Download className="w-3.5 h-3.5 text-primary" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container text-xs font-semibold shadow-[0_0_20px_rgba(118,43,238,0.35)]"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Project</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Projects', val: projects.length },
            { label: 'Published Live', val: projects.filter((p) => p.status === 'published').length },
            { label: 'Draft Staging', val: projects.filter((p) => p.status === 'draft').length },
            { label: 'Archived', val: projects.filter((p) => p.status === 'archived').length },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4"
            >
              <p className="font-code text-[11px] uppercase text-outline">{k.label}</p>
              <p className="font-display text-2xl font-bold text-primary mt-1">{k.val}</p>
            </div>
          ))}
        </div>

        {/* Filters & Search */}
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by title, client, or stack..."
                className="w-full rounded-xl bg-surface-container border border-outline-variant/35 pl-9 pr-4 py-2 text-xs text-on-surface"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | 'published' | 'draft' | 'archived')
                }
                className="rounded-xl bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'order' | 'alpha' | 'views')}
                className="rounded-xl bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
              >
                <option value="order">Sort: Display Order</option>
                <option value="alpha">Sort: A–Z</option>
                <option value="views">Sort: Views</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant/15">
            <div className="flex flex-wrap gap-1.5">
              {['All Modules', ...PROJECT_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                    categoryFilter === cat
                      ? 'bg-primary-container text-on-primary-container font-medium'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {selectedIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-code text-primary">{selectedIds.length} selected</span>
                <button
                  type="button"
                  onClick={() => handleBulkStatus('published')}
                  className="px-2.5 py-1 rounded bg-primary-container text-on-primary-container"
                >
                  Publish
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkStatus('draft')}
                  className="px-2.5 py-1 rounded bg-surface-container text-on-surface"
                >
                  Set Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkStatus('archived')}
                  className="px-2.5 py-1 rounded bg-surface-container text-outline"
                >
                  Archive
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Repository Table */}
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container/70 font-code uppercase text-[11px] text-outline border-b border-outline-variant/20">
                <tr>
                  <th className="px-4 py-3.5 w-10">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIds(
                          selectedIds.length === filteredProjects.length
                            ? []
                            : filteredProjects.map((p) => p.id)
                        )
                      }
                      aria-label="Select all projects"
                    >
                      <CheckSquare className="w-4 h-4 text-primary" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5">Project Details &amp; Path</th>
                  <th className="px-4 py-3.5">Domain &amp; Stack</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Version</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/15">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-outline">
                      Loading portfolio repository from Firestore...
                    </td>
                  </tr>
                ) : filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-outline">
                      No projects match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((proj) => {
                    const checked = selectedIds.includes(proj.id);
                    return (
                      <tr key={proj.id} className="hover:bg-surface-container/35">
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setSelectedIds((prev) =>
                                e.target.checked
                                  ? [...prev, proj.id]
                                  : prev.filter((id) => id !== proj.id)
                              )
                            }
                          />
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-10 rounded-lg overflow-hidden bg-surface-container shrink-0 border border-outline-variant/25">
                              {proj.imageUrl?.startsWith('data:') ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={proj.imageUrl}
                                  alt={proj.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Image
                                  src={proj.imageUrl || STITCH_IMAGES.projNovaCommerce}
                                  alt={proj.title}
                                  fill
                                  referrerPolicy="no-referrer"
                                  className="object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-on-surface flex items-center gap-1.5">
                                <span className="truncate">{proj.title}</span>
                                {proj.featured && (
                                  <Star className="w-3.5 h-3.5 text-primary fill-primary shrink-0" />
                                )}
                              </p>
                              <p className="font-code text-[11px] text-outline truncate">
                                {proj.client} • /projects/{proj.slug}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-primary font-medium mb-1">{proj.category}</p>
                          <div className="flex flex-wrap gap-1">
                            {proj.techStack.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                className="px-1.5 py-0.5 rounded bg-surface-container text-[10px] font-code text-on-surface-variant"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-code capitalize ${
                              proj.status === 'published'
                                ? 'bg-primary-container/25 text-primary'
                                : proj.status === 'draft'
                                  ? 'bg-surface-container text-secondary'
                                  : 'bg-surface-container-lowest text-outline'
                            }`}
                          >
                            {proj.status === 'published' ? 'Live' : proj.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 font-code text-on-surface-variant">
                          {proj.version}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(proj)}
                              className="p-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface"
                              title="Edit Project"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-primary" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(proj)}
                              className="p-2 rounded-lg bg-surface-container hover:bg-error-container/30 text-outline hover:text-error"
                              title="Delete Project"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create / Edit Project Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-primary" />
                <span>{editingId ? 'Edit Portfolio Project' : 'Create New Portfolio Project'}</span>
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-outline hover:text-on-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="p-6 space-y-4 overflow-y-auto text-xs">
              {formError && (
                <div className="rounded-xl bg-error-container/40 border border-error/40 px-4 py-2.5 text-error">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Project Title *</span>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (!editingId) setSlug(slugify(e.target.value));
                    }}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">URL Slug *</span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Client / Sample Label *</span>
                  <input
                    type="text"
                    required
                    value={client}
                    onChange={(e) => setClient(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Category *</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  >
                    {PROJECT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Status *</span>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as 'published' | 'draft' | 'archived')
                    }
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Version</span>
                  <input
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Sort Order</span>
                  <input
                    type="number"
                    min={0}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  />
                </label>
                <div className="flex flex-col gap-2 pt-4">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                    />
                    <span>Featured on Home</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSample}
                      onChange={(e) => setIsSample(e.target.checked)}
                    />
                    <span>Mark as Case Study Sample</span>
                  </label>
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-on-surface-variant">Tech Stack (comma separated)</span>
                <input
                  type="text"
                  value={techStackText}
                  onChange={(e) => setTechStackText(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                />
              </label>

              <div className="space-y-1">
                <span className="text-on-surface-variant block">Cover Image URL or Upload</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="flex-1 rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/35 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-primary" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={handleImageUpload}
                    />
                  </label>
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-on-surface-variant">Executive Summary *</span>
                <textarea
                  required
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-on-surface-variant">Detailed Engineering Case Study</span>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Challenge</span>
                  <textarea
                    rows={2}
                    value={challenge}
                    onChange={(e) => setChallenge(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Architecture</span>
                  <textarea
                    rows={2}
                    value={architecture}
                    onChange={(e) => setArchitecture(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-outline-variant/20">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container text-on-surface-variant"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-on-surface flex items-center gap-2">
              <Archive className="w-5 h-5 text-error" />
              Delete Project Record?
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Are you sure you want to permanently remove{' '}
              <strong className="text-on-surface">{deleteTarget.title}</strong> from the portfolio
              database?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg bg-surface-container text-xs text-on-surface"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-error-container text-on-error-container text-xs font-semibold"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
