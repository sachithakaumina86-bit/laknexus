'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Edit3,
  EyeOff,
  Layers,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import { MAX_ATTACHMENT_BYTES } from '@/lib/firebase';
import {
  listAllServicesAdmin,
  removeService,
  upsertService,
} from '@/lib/firestore-data';
import { serviceInputSchema } from '@/lib/schemas';
import { STITCH_IMAGES } from '@/lib/seed-data';
import type { ServiceOffering } from '@/lib/types';

const SERVICE_GROUPS: ServiceOffering['categoryGroup'][] = [
  'Web Engineering',
  'Enterprise Software',
  'Mobile',
  'Cloud & AI',
];

const PREVIEW_TYPES: { value: ServiceOffering['previewType']; label: string }[] = [
  { value: 'image', label: 'Visual Image Card' },
  { value: 'telemetry_bar', label: 'Throughput Chart Card' },
  { value: 'erp_panel', label: 'SmartOMS Architecture Panel' },
];

export default function AdminServicesPage() {
  const { user, authReady, isAdmin, showToast } = useFirebase();
  const [services, setServices] = useState<ServiceOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('All');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [code, setCode] = useState('CORE_01 // WEB');
  const [categoryGroup, setCategoryGroup] =
    useState<ServiceOffering['categoryGroup']>('Web Engineering');
  const [title, setTitle] = useState('');
  const [badge, setBadge] = useState('Production Grade');
  const [description, setDescription] = useState('');
  const [techChipsText, setTechChipsText] = useState('Next.js 15, TypeScript, Tailwind CSS');
  const [highlightsText, setHighlightsText] = useState(
    'Edge SSR & ISR | Instant cold-boot and global edge distribution.\nStrict Type Safety | Shared schema validation across client and API.'
  );
  const [imageUrl, setImageUrl] = useState(STITCH_IMAGES.serviceWeb);
  const [previewType, setPreviewType] = useState<ServiceOffering['previewType']>('image');
  const [ctaLabel, setCtaLabel] = useState('Explore Capability');
  const [ctaHref, setCtaHref] = useState('/contact');
  const [footerMeta, setFooterMeta] = useState('ARCHITECTURE // PRODUCTION-READY');
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState(1);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceOffering | null>(null);

  async function refreshServices() {
    setLoading(true);
    try {
      const list = await listAllServicesAdmin();
      setServices(list);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;
    listAllServicesAdmin()
      .then((list) => {
        if (active) setServices(list);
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
      setModalOpen(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function openCreateModal() {
    setEditingId(undefined);
    setCode(`CORE_0${services.length + 1} // ENGINEERING`);
    setCategoryGroup('Web Engineering');
    setTitle('');
    setBadge('Enterprise Grade');
    setDescription('');
    setTechChipsText('Next.js 15, TypeScript, Cloud Run');
    setHighlightsText(
      'Deterministic Delivery | End-to-end automated regression coverage.\nZero Lock-in | Clean documented architecture handoff.'
    );
    setImageUrl(STITCH_IMAGES.serviceWeb);
    setPreviewType('image');
    setCtaLabel('Initiate Architecture Review');
    setCtaHref('/contact');
    setFooterMeta('DELIVERY // AGILE SPRINTS');
    setIsActive(true);
    setSortOrder(services.length + 1);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(srv: ServiceOffering) {
    setEditingId(srv.id);
    setCode(srv.code);
    setCategoryGroup(srv.categoryGroup);
    setTitle(srv.title);
    setBadge(srv.badge);
    setDescription(srv.description);
    setTechChipsText(srv.techChips.join(', '));
    setHighlightsText(srv.highlights.map((h) => `${h.title} | ${h.detail}`).join('\n'));
    setImageUrl(srv.imageUrl);
    setPreviewType(srv.previewType);
    setCtaLabel(srv.ctaLabel);
    setCtaHref(srv.ctaHref);
    setFooterMeta(srv.footerMeta);
    setIsActive(srv.isActive);
    setSortOrder(srv.sortOrder);
    setFormError(null);
    setModalOpen(true);
  }

  function handleImageUpload(file: File | null) {
    if (!file) return;
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setFormError('Uploaded image must be under 650 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setFormError(null);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setFormError(null);

    const techChips = techChipsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const highlights = highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [hTitle, ...rest] = line.split('|');
        return {
          title: (hTitle || '').trim(),
          detail: (rest.join('|') || hTitle || '').trim(),
        };
      })
      .filter((h) => h.title.length > 0 && h.detail.length > 0);

    const parsed = serviceInputSchema.safeParse({
      code,
      categoryGroup,
      title,
      badge,
      description,
      techChips,
      highlights,
      imageUrl,
      previewType,
      ctaLabel,
      ctaHref,
      footerMeta,
      isActive,
      sortOrder: Number(sortOrder) || 1,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Validation failed.');
      return;
    }

    setSaving(true);
    try {
      await upsertService(
        {
          id: editingId,
          ...parsed.data,
        },
        {
          uid: user.uid,
          name: user.displayName || user.email || 'Admin',
          email: user.email || '',
        }
      );
      showToast(editingId ? 'Service core updated.' : 'Service core created.', 'success');
      setModalOpen(false);
      await refreshServices();
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(srv: ServiceOffering) {
    if (!user) return;
    await upsertService(
      {
        ...srv,
        isActive: !srv.isActive,
      },
      {
        uid: user.uid,
        name: user.displayName || user.email || 'Admin',
        email: user.email || '',
      }
    );
    showToast(`${srv.title} ${srv.isActive ? 'hidden' : 'activated'}.`, 'info');
    await refreshServices();
  }

  async function confirmDelete() {
    if (!deleteTarget || !user) return;
    await removeService(deleteTarget.id, deleteTarget.title, {
      uid: user.uid,
      name: user.displayName || user.email || 'Admin',
      email: user.email || '',
    });
    showToast(`Deleted "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
    await refreshServices();
  }

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((s) => {
      const matchGroup = groupFilter === 'All' || s.categoryGroup === groupFilter;
      const matchQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q);
      return matchGroup && matchQuery;
    });
  }, [services, groupFilter, searchQuery]);

  return (
    <AdminShell breadcrumb="Services Manager" activeNav="/admin/services">
      <div className="p-5 sm:p-8 max-w-[1440px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-code text-xs text-primary uppercase tracking-widest mb-1">
              SERVICE ARCHITECTURE REGISTRY // FIRESTORE
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Services Manager
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Manage the engineering service cores, highlight cards, technology stacks, and public visibility rendered on /services.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary-container text-on-primary-container hover:bg-secondary-container text-xs font-semibold shadow-[0_0_16px_rgba(118,43,238,0.35)]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service Core</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl bg-surface-container-low border border-outline-variant/20 p-4">
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...SERVICE_GROUPS].map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setGroupFilter(group)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  groupFilter === group
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {group}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search service cores..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-container border border-outline-variant/30 text-xs text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/20 p-10 text-center text-sm text-on-surface-variant">
            Loading service offerings from Firestore...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/20 p-10 text-center space-y-3">
            <Layers className="w-8 h-8 text-primary mx-auto" />
            <p className="text-sm text-on-surface-variant">No service offerings match the current filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filtered.map((srv) => (
              <div
                key={srv.id}
                className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-surface-container border border-outline-variant/25 shrink-0">
                        {srv.imageUrl ? (
                          srv.imageUrl.startsWith('data:') ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={srv.imageUrl} alt={srv.title} className="w-full h-full object-cover" />
                          ) : (
                            <Image
                              src={srv.imageUrl}
                              alt={srv.title}
                              fill
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                          )
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Layers className="w-5 h-5 text-primary" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-code text-[11px] text-primary uppercase truncate">
                          {srv.code}
                        </p>
                        <h2 className="font-display text-lg font-bold text-on-surface truncate">
                          {srv.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-[11px] px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">
                            {srv.categoryGroup}
                          </span>
                          <span className="font-code text-[11px] text-outline">
                            Order #{srv.sortOrder}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleToggleActive(srv)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 ${
                        srv.isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-surface-container text-outline border border-outline-variant/30'
                      }`}
                    >
                      {srv.isActive ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" /> Hidden
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-3">
                    {srv.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {srv.techChips.slice(0, 6).map((chip) => (
                      <span
                        key={chip}
                        className="px-2 py-0.5 rounded bg-surface-container border border-outline-variant/20 font-code text-[11px] text-on-surface-variant"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-variant/15 flex items-center justify-between gap-2 text-xs">
                  <span className="font-code text-[11px] text-outline truncate">
                    {srv.footerMeta || srv.previewType}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(srv)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-primary" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(srv)}
                      className="p-2 rounded-lg bg-surface-container hover:bg-error-container/30 text-outline hover:text-error"
                      aria-label={`Delete ${srv.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Service Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" />
                <span>{editingId ? 'Edit Service Core' : 'Add Service Core'}</span>
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-outline hover:text-on-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="p-6 space-y-4 overflow-y-auto text-xs">
              {formError && (
                <div className="rounded-xl bg-error-container/40 border border-error/40 px-4 py-2.5 text-error">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Service Title *</span>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Web Design & Custom Web Development"
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Protocol Code *</span>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="CORE_01 // WEB ARCHITECTURE"
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Category Group *</span>
                  <select
                    value={categoryGroup}
                    onChange={(e) =>
                      setCategoryGroup(e.target.value as ServiceOffering['categoryGroup'])
                    }
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  >
                    {SERVICE_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Badge Label</span>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Preview Card Style</span>
                  <select
                    value={previewType}
                    onChange={(e) =>
                      setPreviewType(e.target.value as ServiceOffering['previewType'])
                    }
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  >
                    {PREVIEW_TYPES.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-on-surface-variant">Description *</span>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-on-surface-variant">Tech Stack Chips (comma separated)</span>
                <input
                  type="text"
                  value={techChipsText}
                  onChange={(e) => setTechChipsText(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-on-surface-variant">
                  4 Capability Highlights (one per line: Title | Detail)
                </span>
                <textarea
                  rows={4}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">CTA Label</span>
                  <input
                    type="text"
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">CTA Link</span>
                  <input
                    type="text"
                    value={ctaHref}
                    onChange={(e) => setCtaHref(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Sort Order</span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Footer Metadata Tag</span>
                  <input
                    type="text"
                    value={footerMeta}
                    onChange={(e) => setFooterMeta(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                  />
                </label>
                <label className="flex items-center gap-2 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded border-outline-variant accent-primary-container"
                  />
                  <span className="text-on-surface">Published on /services</span>
                </label>
              </div>

              <div className="space-y-1.5">
                <span className="text-on-surface-variant block">Visual Asset URL or Upload (&lt;650 KB)</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="flex-1 rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-primary" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant/20 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-primary-container text-on-primary-container hover:bg-secondary-container font-semibold disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Service Core'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-surface-container-low border border-error/40 p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-on-surface">
              Delete Service Core?
            </h3>
            <p className="text-sm text-on-surface-variant">
              This will permanently remove <strong className="text-on-surface">{deleteTarget.title}</strong> from Firestore.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg bg-surface-container text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                className="px-4 py-2 rounded-lg bg-error text-on-error text-xs font-semibold"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
