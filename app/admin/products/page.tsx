'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Boxes,
  CheckCircle2,
  Clock,
  Edit3,
  EyeOff,
  KeyRound,
  Plus,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import { MAX_ATTACHMENT_BYTES } from '@/lib/firebase';
import {
  deleteSandboxRequestAdmin,
  listAllProductsAdmin,
  listSandboxRequestsAdmin,
  removeProduct,
  updateSandboxRequestStatus,
  upsertProduct,
} from '@/lib/firestore-data';
import { productInputSchema } from '@/lib/schemas';
import { STITCH_IMAGES } from '@/lib/seed-data';
import type {
  ProductStatusCategory,
  ProprietaryProduct,
  SandboxRequest,
} from '@/lib/types';

const STATUS_CATEGORIES: ProductStatusCategory[] = [
  'Live Platforms',
  'Beta Release',
  'In Development',
  'Concepts',
];

const PREVIEW_KINDS: ProprietaryProduct['previewKind'][] = [
  'smartoms',
  'nexipdf',
  'nexiinvoice',
  'custom',
];

export default function AdminProductsPage() {
  const { user, authReady, isAdmin, showToast } = useFirebase();
  const [activeTab, setActiveTab] = useState<'products' | 'sandbox'>('products');
  const [products, setProducts] = useState<ProprietaryProduct[]>([]);
  const [sandboxRequests, setSandboxRequests] = useState<SandboxRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Product modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [badge, setBadge] = useState('Proprietary Lab');
  const [statusCategory, setStatusCategory] = useState<ProductStatusCategory>('In Development');
  const [version, setVersion] = useState('v1.0.0');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState('Zero-latency execution\nRole-based access');
  const [techSpecsText, setTechSpecsText] = useState('Runtime | WebAssembly + Cloud\nLatency | <15ms');
  const [imageUrl, setImageUrl] = useState(STITCH_IMAGES.pageBuilderMeshPreview);
  const [ctaLabel, setCtaLabel] = useState('Request Sandbox Access');
  const [ctaHref, setCtaHref] = useState('#sandbox');
  const [previewKind, setPreviewKind] = useState<ProprietaryProduct['previewKind']>('custom');
  const [isVisible, setIsVisible] = useState(true);
  const [sortOrder, setSortOrder] = useState(1);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProprietaryProduct | null>(null);

  async function refreshData() {
    setLoading(true);
    try {
      const [prodList, sbxList] = await Promise.all([
        listAllProductsAdmin(),
        listSandboxRequestsAdmin(),
      ]);
      setProducts(prodList);
      setSandboxRequests(sbxList);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;
    Promise.all([listAllProductsAdmin(), listSandboxRequestsAdmin()])
      .then(([prodList, sbxList]) => {
        if (!active) return;
        setProducts(prodList);
        setSandboxRequests(sbxList);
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
    setName('');
    setTagline('');
    setBadge('R&D Lab');
    setStatusCategory('In Development');
    setVersion('v1.0.0-alpha');
    setSummary('');
    setDescription('');
    setFeaturesText('Deterministic processing\nStrict tenant isolation');
    setTechSpecsText('Engine | TypeScript + Rust\nIsolation | Zero-trust sandbox');
    setImageUrl(STITCH_IMAGES.pageBuilderMeshPreview);
    setCtaLabel('Request Sandbox Access');
    setCtaHref('#sandbox');
    setPreviewKind('custom');
    setIsVisible(true);
    setSortOrder(products.length + 1);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(prod: ProprietaryProduct) {
    setEditingId(prod.id);
    setName(prod.name);
    setTagline(prod.tagline);
    setBadge(prod.badge);
    setStatusCategory(prod.statusCategory);
    setVersion(prod.version);
    setSummary(prod.summary);
    setDescription(prod.description);
    setFeaturesText(prod.features.join('\n'));
    setTechSpecsText(prod.techSpecs.map((s) => `${s.label} | ${s.value}`).join('\n'));
    setImageUrl(prod.imageUrl);
    setCtaLabel(prod.ctaLabel);
    setCtaHref(prod.ctaHref);
    setPreviewKind(prod.previewKind);
    setIsVisible(prod.isVisible);
    setSortOrder(prod.sortOrder);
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

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setFormError(null);

    const features = featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const techSpecs = techSpecsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, ...rest] = line.split('|');
        return {
          label: (label || '').trim(),
          value: (rest.join('|') || label || '').trim(),
        };
      })
      .filter((s) => s.label.length > 0 && s.value.length > 0);

    const parsed = productInputSchema.safeParse({
      name,
      tagline,
      badge,
      statusCategory,
      version,
      summary,
      description,
      features,
      techSpecs,
      imageUrl,
      ctaLabel,
      ctaHref,
      previewKind,
      isVisible,
      sortOrder: Number(sortOrder) || 1,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Validation failed.');
      return;
    }

    setSaving(true);
    try {
      await upsertProduct(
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
      showToast(editingId ? 'Product updated.' : 'Product created.', 'success');
      setModalOpen(false);
      await refreshData();
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleVisible(prod: ProprietaryProduct) {
    if (!user) return;
    await upsertProduct(
      {
        ...prod,
        isVisible: !prod.isVisible,
      },
      {
        uid: user.uid,
        name: user.displayName || user.email || 'Admin',
        email: user.email || '',
      }
    );
    showToast(`${prod.name} visibility updated.`, 'info');
    await refreshData();
  }

  async function confirmDeleteProduct() {
    if (!deleteTarget || !user) return;
    await removeProduct(deleteTarget.id, deleteTarget.name, {
      uid: user.uid,
      name: user.displayName || user.email || 'Admin',
      email: user.email || '',
    });
    showToast(`Removed "${deleteTarget.name}".`, 'info');
    setDeleteTarget(null);
    await refreshData();
  }

  async function handleSandboxStatus(
    req: SandboxRequest,
    status: 'pending' | 'approved' | 'rejected'
  ) {
    if (!user) return;
    await updateSandboxRequestStatus(
      req.id,
      status,
      `${req.fullName} (${req.targetProduct})`,
      {
        uid: user.uid,
        name: user.displayName || user.email || 'Admin',
        email: user.email || '',
      }
    );
    showToast(`Sandbox request marked as ${status}.`, 'success');
    await refreshData();
  }

  async function handleDeleteSandbox(req: SandboxRequest) {
    if (!user) return;
    await deleteSandboxRequestAdmin(req.id, `${req.fullName} (${req.targetProduct})`, {
      uid: user.uid,
      name: user.displayName || user.email || 'Admin',
      email: user.email || '',
    });
    showToast('Sandbox request deleted.', 'info');
    await refreshData();
  }

  const filteredProducts = useMemo(() => {
    return products.filter(
      (p) => categoryFilter === 'All' || p.statusCategory === categoryFilter
    );
  }, [products, categoryFilter]);

  const pendingSandboxCount = sandboxRequests.filter((s) => s.status === 'pending').length;

  return (
    <AdminShell breadcrumb="Products & Solutions" activeNav="/admin/products">
      <div className="p-5 sm:p-8 max-w-[1440px] mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-code text-xs text-primary uppercase tracking-widest mb-1">
              PROPRIETARY IP &amp; SANDBOX INTAKE // FIRESTORE
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Products &amp; Solutions Manager
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Manage SmartOMS, NexiPDF Engine, NexiInvoice, and review incoming developer sandbox requests from /solutions.
            </p>
          </div>
          {activeTab === 'products' && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary-container text-on-primary-container hover:bg-secondary-container text-xs font-semibold shadow-[0_0_16px_rgba(118,43,238,0.35)]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Proprietary Product</span>
            </button>
          )}
        </div>

        {/* Workspace Switcher */}
        <div className="flex items-center gap-2 border-b border-outline-variant/20 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'products'
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Boxes className="w-4 h-4" />
            <span>Product Catalog ({products.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sandbox')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'sandbox'
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Sandbox Access Queue ({sandboxRequests.length})</span>
            {pendingSandboxCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container text-[10px]">
                {pendingSandboxCount} pending
              </span>
            )}
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/20 p-10 text-center text-sm text-on-surface-variant">
            Loading proprietary IP records...
          </div>
        ) : activeTab === 'products' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {['All', ...STATUS_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    categoryFilter === cat
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container-low border border-outline-variant/25 text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {filteredProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-container border border-outline-variant/25 shrink-0">
                          {prod.imageUrl ? (
                            prod.imageUrl.startsWith('data:') ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={prod.imageUrl}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Image
                                src={prod.imageUrl}
                                alt={prod.name}
                                fill
                                referrerPolicy="no-referrer"
                                className="object-cover"
                              />
                            )
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Boxes className="w-5 h-5 text-primary" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h2 className="font-display text-lg font-bold truncate">{prod.name}</h2>
                          <p className="font-code text-[11px] text-primary">
                            {prod.version} • {prod.statusCategory}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleToggleVisible(prod)}
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0 ${
                          prod.isVisible
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-surface-container text-outline border border-outline-variant/30'
                        }`}
                      >
                        {prod.isVisible ? 'Visible' : 'Hidden'}
                      </button>
                    </div>

                    {prod.tagline && (
                      <p className="text-xs font-medium text-on-surface">{prod.tagline}</p>
                    )}
                    <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-3">
                      {prod.summary}
                    </p>

                    <ul className="space-y-1 text-[11px] text-on-surface-variant">
                      {prod.features.slice(0, 3).map((feat) => (
                        <li key={feat} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                          <span className="truncate">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-outline-variant/15 flex items-center justify-between gap-2 text-xs">
                    <span className="font-code text-[11px] text-outline">
                      Preview: {prod.previewKind}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(prod)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-primary" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(prod)}
                        className="p-2 rounded-lg bg-surface-container hover:bg-error-container/30 text-outline hover:text-error"
                        aria-label={`Delete ${prod.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 overflow-hidden">
            {sandboxRequests.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <KeyRound className="w-8 h-8 text-primary mx-auto" />
                <p className="text-sm text-on-surface-variant">
                  No developer sandbox access requests submitted yet.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-outline-variant/15">
                {sandboxRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-sm text-on-surface">
                          {req.fullName}
                        </span>
                        <span className="font-code text-xs text-primary">{req.workEmail}</span>
                        {req.company && (
                          <span className="text-xs text-on-surface-variant">• {req.company}</span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-surface-container border border-outline-variant/25 font-code text-[11px] text-on-surface">
                          {req.targetProduct}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium uppercase ${
                            req.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : req.status === 'rejected'
                              ? 'bg-error-container/40 text-error'
                              : 'bg-primary-container/30 text-primary'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        {req.useCase}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                      <button
                        type="button"
                        onClick={() => void handleSandboxStatus(req, 'approved')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSandboxStatus(req, 'pending')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
                      >
                        <Clock className="w-3.5 h-3.5" /> Pending
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSandboxStatus(req, 'rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-error-container/30 text-outline hover:text-error"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteSandbox(req)}
                        className="p-2 rounded-lg bg-surface-container hover:bg-error-container/30 text-outline hover:text-error"
                        title="Delete request"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Boxes className="w-5 h-5 text-primary" />
                <span>{editingId ? 'Edit Proprietary Product' : 'Add Proprietary Product'}</span>
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-outline hover:text-on-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4 overflow-y-auto text-xs">
              {formError && (
                <div className="rounded-xl bg-error-container/40 border border-error/40 px-4 py-2.5 text-error">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Product Name *</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Tagline</span>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Lifecycle Stage *</span>
                  <select
                    value={statusCategory}
                    onChange={(e) => setStatusCategory(e.target.value as ProductStatusCategory)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  >
                    {STATUS_CATEGORIES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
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
                  <span className="text-on-surface-variant">Preview Renderer</span>
                  <select
                    value={previewKind}
                    onChange={(e) =>
                      setPreviewKind(e.target.value as ProprietaryProduct['previewKind'])
                    }
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                  >
                    {PREVIEW_KINDS.map((pk) => (
                      <option key={pk} value={pk}>
                        {pk}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-on-surface-variant">Short Summary *</span>
                <textarea
                  rows={2}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-on-surface-variant">Full Description</span>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Features (one per line)</span>
                  <textarea
                    rows={4}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Tech Specs (Label | Value per line)</span>
                  <textarea
                    rows={4}
                    value={techSpecsText}
                    onChange={(e) => setTechSpecsText(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Badge Text</span>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  />
                </label>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">CTA Link</span>
                  <input
                    type="text"
                    value={ctaHref}
                    onChange={(e) => setCtaHref(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                  />
                </label>
                <label className="flex items-center gap-2 pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isVisible}
                    onChange={(e) => setIsVisible(e.target.checked)}
                    className="rounded border-outline-variant accent-primary-container"
                  />
                  <span className="text-on-surface">Visible on public /solutions page</span>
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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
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
              Delete Product?
            </h3>
            <p className="text-sm text-on-surface-variant">
              This will permanently remove <strong className="text-on-surface">{deleteTarget.name}</strong> from Firestore.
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
                onClick={() => void confirmDeleteProduct()}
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
