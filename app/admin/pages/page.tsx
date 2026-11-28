'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Eye,
  EyeOff,
  Globe,
  Laptop,
  Layers,
  Plus,
  Rocket,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { CmsSectionRenderer } from '@/components/public/CmsSectionRenderer';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import {
  getDraftCmsPage,
  listAllProjectsAdmin,
  listAllProductsAdmin,
  listMediaAssetsAdmin,
  makeId,
  publishCmsPage,
  saveCmsDraft,
} from '@/lib/firestore-data';
import { optimizeImageFile } from '@/lib/image-utils';
import { DEFAULT_CMS_PAGES, DEFAULT_PRODUCTS, DEFAULT_PROJECTS, STITCH_IMAGES } from '@/lib/seed-data';
import type {
  CmsPageDocument,
  CmsPageId,
  CmsSection,
  CmsSectionType,
  MediaAsset,
  PortfolioProject,
  ProprietaryProduct,
} from '@/lib/types';

const PAGE_OPTIONS: { id: CmsPageId; label: string; route: string }[] = [
  { id: 'home', label: 'Home Hub (Landing)', route: '/' },
  { id: 'about', label: 'About LakNexus', route: '/about' },
  { id: 'services', label: 'Services Directory', route: '/services' },
  { id: 'solutions', label: 'Solutions Matrix', route: '/solutions' },
  { id: 'projects', label: 'Projects & Portfolio', route: '/projects' },
  { id: 'contact', label: 'Contact & Inquiry', route: '/contact' },
];

const SECTION_TEMPLATES: {
  type: CmsSectionType;
  label: string;
  desc: string;
  create: () => CmsSection;
}[] = [
  {
    type: 'rich_text',
    label: 'Rich Content Block',
    desc: 'Semantic announcement, methodology, or technical narrative section.',
    create: () => ({
      id: makeId('sec'),
      type: 'rich_text',
      label: 'Custom Content Block',
      anchorId: 'custom-block',
      visible: true,
      paddingSize: 'standard',
      eyebrow: 'Engineering Dispatch',
      headline: 'Scalable Architecture Standards',
      subheadline: 'Precision modular software tailored to enterprise operational demands.',
      bodyText:
        'Add detailed architecture notes, security standards, or product highlights directly from the LakNexus Page Builder.',
      primaryCtaLabel: 'Contact Architecture Team',
      primaryCtaUrl: '/contact',
    }),
  },
  {
    type: 'hero',
    label: 'Hero Split Canvas',
    desc: 'Primary headline banner with gradient highlight, CTAs, and 3D LN shader.',
    create: () => ({
      id: makeId('sec'),
      type: 'hero',
      label: 'Hero Canvas',
      anchorId: 'hero-canvas',
      visible: true,
      paddingSize: 'spacious',
      eyebrow: 'Next-Gen Systems',
      badgeText: 'v2.5',
      headline: 'ENGINEERED FOR',
      highlightText: 'GLOBAL SCALE.',
      subheadline: 'Resilient software architecture designed for ambitious teams.',
      primaryCtaLabel: 'Start Your Project',
      primaryCtaUrl: '/contact',
      secondaryCtaLabel: 'Explore Work',
      secondaryCtaUrl: '/projects',
      meshPreset: 'faceted_crystal',
      glowIntensity: 78,
      particlesEnabled: true,
      parallaxEnabled: true,
    }),
  },
  {
    type: 'advantages_grid',
    label: 'Feature Matrix (Cards)',
    desc: 'Multi-column numbered value proposition or capability cards.',
    create: () => ({
      id: makeId('sec'),
      type: 'advantages_grid',
      label: 'Feature Matrix',
      anchorId: 'feature-matrix',
      visible: true,
      paddingSize: 'spacious',
      eyebrow: 'Capabilities',
      headline: 'Built for Operational Leverage.',
      subheadline: 'Modular capabilities engineered around real business bottlenecks.',
      items: [
        { id: makeId('item'), code: '01', title: 'Modular Architecture', description: 'Independent deployable boundaries.' },
        { id: makeId('item'), code: '02', title: 'Type-Safe Contracts', description: 'End-to-end validation across boundaries.' },
        { id: makeId('item'), code: '03', title: 'Zero-Trust Access', description: 'Verified RBAC enforcement.' },
      ],
    }),
  },
  {
    type: 'cta_banner',
    label: 'Conversion CTA Banner',
    desc: 'High-contrast closing callout with primary and secondary actions.',
    create: () => ({
      id: makeId('sec'),
      type: 'cta_banner',
      label: 'Conversion Banner',
      anchorId: 'cta-banner',
      visible: true,
      paddingSize: 'spacious',
      eyebrow: 'Project Scoping Open',
      headline: 'Ready to architect your',
      highlightText: 'next platform?',
      subheadline: 'Connect directly with our principal engineering team to review technical requirements.',
      primaryCtaLabel: 'Start a Project',
      primaryCtaUrl: '/contact',
      secondaryCtaLabel: 'View Projects',
      secondaryCtaUrl: '/projects',
    }),
  },
];

export default function AdminPagesBuilderPage() {
  const { user, authReady, isAdmin, showToast } = useFirebase();
  const [selectedPageId, setSelectedPageId] = useState<CmsPageId>('home');
  const [pageDoc, setPageDoc] = useState<CmsPageDocument>(DEFAULT_CMS_PAGES.home);
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    DEFAULT_CMS_PAGES.home.sections[0].id
  );
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [loadingPage, setLoadingPage] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [projects, setProjects] = useState<PortfolioProject[]>(DEFAULT_PROJECTS);
  const [products, setProducts] = useState<ProprietaryProduct[]>(DEFAULT_PRODUCTS);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const qPage = sp.get('page') as CmsPageId | null;
    if (!qPage || !PAGE_OPTIONS.some((p) => p.id === qPage)) return;
    const timer = window.setTimeout(() => {
      setSelectedPageId(qPage);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;
    Promise.all([
      getDraftCmsPage(selectedPageId),
      listAllProjectsAdmin(),
      listAllProductsAdmin(),
      listMediaAssetsAdmin(),
    ])
      .then(([draft, projs, prods, assets]) => {
        if (!active) return;
        setPageDoc(draft);
        setSelectedSectionId(draft.sections[0]?.id || '');
        if (projs.length > 0) setProjects(projs);
        if (prods.length > 0) setProducts(prods);
        setMediaAssets(assets);
        setHasUnsavedChanges(false);
      })
      .finally(() => {
        if (active) setLoadingPage(false);
      });
    return () => {
      active = false;
    };
  }, [selectedPageId, authReady, isAdmin]);

  const activeSection =
    pageDoc.sections.find((s) => s.id === selectedSectionId) || pageDoc.sections[0];

  function updateSection(sectionId: string, patch: Partial<CmsSection>) {
    setPageDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === sectionId ? { ...s, ...patch } : s)),
    }));
    setHasUnsavedChanges(true);
  }

  function moveSection(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= pageDoc.sections.length) return;
    setPageDoc((prev) => {
      const next = [...prev.sections];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, sections: next };
    });
    setHasUnsavedChanges(true);
  }

  function duplicateSection(sec: CmsSection) {
    const clone: CmsSection = {
      ...JSON.parse(JSON.stringify(sec)),
      id: makeId('sec'),
      label: `${sec.label} (Copy)`,
      anchorId: `${sec.anchorId}-copy`,
    };
    setPageDoc((prev) => ({
      ...prev,
      sections: [...prev.sections, clone],
    }));
    setSelectedSectionId(clone.id);
    setHasUnsavedChanges(true);
    showToast('Duplicated section block.', 'info');
  }

  function deleteSection(secId: string) {
    if (pageDoc.sections.length <= 1) {
      showToast('A page must retain at least one section block.', 'error');
      return;
    }
    setPageDoc((prev) => {
      const remaining = prev.sections.filter((s) => s.id !== secId);
      if (selectedSectionId === secId) {
        setSelectedSectionId(remaining[0]?.id || '');
      }
      return { ...prev, sections: remaining };
    });
    setHasUnsavedChanges(true);
    showToast('Removed section block.', 'info');
  }

  function handleAddSection(templateIndex: number) {
    const tpl = SECTION_TEMPLATES[templateIndex];
    if (!tpl) return;
    const created = tpl.create();
    setPageDoc((prev) => ({
      ...prev,
      sections: [...prev.sections, created],
    }));
    setSelectedSectionId(created.id);
    setHasUnsavedChanges(true);
    setAddModalOpen(false);
    showToast(`Added "${created.label}" to page tree.`, 'success');
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !activeSection) return;
    try {
      const optimized = await optimizeImageFile(file);
      updateSection(activeSection.id, { imageUrl: optimized.dataUrl });
      showToast(
        `Optimized & applied WebP image (${Math.round(optimized.sizeBytes / 1024)} KB).`,
        'success'
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Unable to optimize uploaded image. Please choose a smaller asset.',
        'error'
      );
    }
  }

  async function handleSaveDraft() {
    if (!user) return;
    setSavingDraft(true);
    try {
      await saveCmsDraft(pageDoc, {
        uid: user.uid,
        name: user.displayName || user.email || 'Admin',
        email: user.email || '',
      });
      setHasUnsavedChanges(false);
      showToast(`Saved draft for ${pageDoc.title} safely.`, 'success');
    } catch {
      showToast('Failed to save CMS draft.', 'error');
    } finally {
      setSavingDraft(false);
    }
  }

  async function handlePublish() {
    if (!user) return;
    setPublishing(true);
    try {
      const nextVer = await publishCmsPage(pageDoc, {
        uid: user.uid,
        name: user.displayName || user.email || 'Admin',
        email: user.email || '',
      });
      setPageDoc((prev) => ({ ...prev, version: nextVer, status: 'published' }));
      setHasUnsavedChanges(false);
      showToast(`Published ${pageDoc.title} (v${nextVer}) to production!`, 'success');
    } catch {
      showToast('Failed to publish CMS page.', 'error');
    } finally {
      setPublishing(false);
    }
  }

  const currentRouteMeta =
    PAGE_OPTIONS.find((p) => p.id === selectedPageId) || PAGE_OPTIONS[0];
  const previewHref = `${currentRouteMeta.route}?preview=draft`;

  return (
    <AdminShell breadcrumb="Pages / Page Builder CMS" activeNav="/admin/pages">
      <div className="flex flex-col min-h-[calc(100vh-4rem)]">
        {/* Top Editor Control Toolbar */}
        <div className="sticky top-16 z-30 bg-surface-container-low/95 backdrop-blur-xl border-b border-outline-variant/25 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedPageId}
              onChange={(e) => {
                setLoadingPage(true);
                setSelectedPageId(e.target.value as CmsPageId);
              }}
              className="rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2 text-xs sm:text-sm font-medium text-on-surface focus:outline-none focus:border-primary"
              aria-label="Select CMS page"
            >
              {PAGE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} ({opt.route})
                </option>
              ))}
            </select>

            <span className="px-2.5 py-1 rounded-full bg-surface-container font-code text-[11px] text-primary border border-outline-variant/25">
              v{pageDoc.version} • {hasUnsavedChanges ? 'Unsaved Edits' : 'Draft Synced'}
            </span>

            <div className="hidden sm:flex items-center gap-1 bg-surface-container p-1 rounded-xl border border-outline-variant/20">
              {(
                [
                  { id: 'desktop', icon: <Laptop className="w-3.5 h-3.5" />, label: 'Desktop' },
                  { id: 'tablet', icon: <Tablet className="w-3.5 h-3.5" />, label: 'Tablet' },
                  { id: 'mobile', icon: <Smartphone className="w-3.5 h-3.5" />, label: 'Mobile' },
                ] as const
              ).map((vp) => (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setViewport(vp.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-colors ${
                    viewport === vp.id
                      ? 'bg-primary-container text-on-primary-container font-medium'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {vp.icon}
                  <span>{vp.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={previewHref}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-xs font-medium text-on-surface"
            >
              <Eye className="w-3.5 h-3.5 text-primary" />
              <span>Preview Draft</span>
            </Link>
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={savingDraft || loadingPage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/40 text-xs font-semibold text-on-surface disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5 text-primary" />
              <span>{savingDraft ? 'Saving...' : 'Save Draft'}</span>
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing || loadingPage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container text-xs font-semibold shadow-[0_0_20px_rgba(118,43,238,0.4)] disabled:opacity-50"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{publishing ? 'Publishing...' : 'Publish to Production'}</span>
            </button>
          </div>
        </div>

        {/* Workspace 3-Column Layout */}
        <div className="flex-1 grid grid-cols-1 xl:grid-cols-12">
          {/* Left Panel: Page Architecture Tree */}
          <aside className="xl:col-span-3 border-b xl:border-b-0 xl:border-r border-outline-variant/20 bg-surface-container-lowest/60 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-sm font-bold text-on-surface">
                  Page Architecture
                </h2>
                <p className="font-code text-[11px] text-outline">
                  {pageDoc.sections.length} Active Blocks
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary-container text-on-primary-container text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Section</span>
              </button>
            </div>

            <div className="space-y-2">
              {pageDoc.sections.map((sec, idx) => {
                const isSelected = activeSection?.id === sec.id;
                return (
                  <div
                    key={sec.id}
                    className={`rounded-xl border p-3 transition-all ${
                      isSelected
                        ? 'bg-primary-container/20 border-primary/60'
                        : 'bg-surface-container-low border-outline-variant/25 hover:border-outline-variant/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedSectionId(sec.id)}
                        className="flex-1 text-left min-w-0"
                      >
                        <p className="text-xs font-semibold text-on-surface truncate">
                          {idx + 1}. {sec.label}
                        </p>
                        <p className="font-code text-[10px] text-outline truncate">
                          #{sec.anchorId} • {sec.type}
                        </p>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          disabled={idx === 0}
                          title="Move Up"
                          className="p-1 rounded hover:bg-surface-container text-outline hover:text-on-surface disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          disabled={idx === pageDoc.sections.length - 1}
                          title="Move Down"
                          className="p-1 rounded hover:bg-surface-container text-outline hover:text-on-surface disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSection(sec.id, { visible: !sec.visible })}
                          title={sec.visible ? 'Hide Section' : 'Show Section'}
                          className={`p-1 rounded hover:bg-surface-container ${
                            sec.visible ? 'text-primary' : 'text-outline'
                          }`}
                        >
                          {sec.visible ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateSection(sec)}
                          title="Duplicate Section"
                          className="p-1 rounded hover:bg-surface-container text-outline hover:text-on-surface"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSection(sec.id)}
                          title="Delete Section"
                          className="p-1 rounded hover:bg-error-container/30 text-outline hover:text-error"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Center Inspector + SEO */}
          <section className="xl:col-span-5 border-b xl:border-b-0 xl:border-r border-outline-variant/20 p-5 sm:p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-8rem)]">
            {activeSection ? (
              <>
                <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
                  <div>
                    <p className="font-code text-[11px] uppercase text-primary">
                      Dynamic Section Inspector
                    </p>
                    <h2 className="font-display text-xl font-bold text-on-surface">
                      {activeSection.label}
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-surface-container font-code text-[11px] text-on-surface-variant">
                    {activeSection.type}
                  </span>
                </div>

                {/* 1. Block Structural Geometry */}
                <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4 space-y-3">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-primary">
                    1. Block Structural Geometry
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Section Label</span>
                      <input
                        type="text"
                        value={activeSection.label}
                        onChange={(e) => updateSection(activeSection.id, { label: e.target.value })}
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Anchor ID (#)</span>
                      <input
                        type="text"
                        value={activeSection.anchorId}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            anchorId: e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''),
                          })
                        }
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface focus:outline-none focus:border-primary"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Vertical Bleed</span>
                      <select
                        value={activeSection.paddingSize}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            paddingSize: e.target.value as CmsSection['paddingSize'],
                          })
                        }
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                      >
                        <option value="spacious">Ultra Bleed (py-20 / py-24)</option>
                        <option value="standard">Standard (py-14)</option>
                        <option value="compact">Compact (py-8)</option>
                      </select>
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Custom Class Wrapper</span>
                      <input
                        type="text"
                        value={activeSection.customClass || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, { customClass: e.target.value })
                        }
                        placeholder="e.g. border-t border-primary/20"
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                      />
                    </label>
                  </div>
                </div>

                {/* 2. Brand Typography & Statements */}
                <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4 space-y-3">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-primary">
                    2. Brand Typography &amp; Statements
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Eyebrow Label</span>
                      <input
                        type="text"
                        value={activeSection.eyebrow || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, { eyebrow: e.target.value })
                        }
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Version / Pill Tag</span>
                      <input
                        type="text"
                        value={activeSection.badgeText || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, { badgeText: e.target.value })
                        }
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Primary Headline</span>
                      <input
                        type="text"
                        value={activeSection.headline}
                        onChange={(e) =>
                          updateSection(activeSection.id, { headline: e.target.value })
                        }
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Gradient Highlight Text</span>
                      <input
                        type="text"
                        value={activeSection.highlightText || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, { highlightText: e.target.value })
                        }
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1 text-xs">
                    <span className="text-on-surface-variant">Sub-headline Paragraph Copy</span>
                    <textarea
                      rows={3}
                      value={activeSection.subheadline}
                      onChange={(e) =>
                        updateSection(activeSection.id, { subheadline: e.target.value })
                      }
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                    />
                  </label>

                  {(activeSection.bodyText !== undefined || activeSection.type === 'rich_text' || activeSection.type === 'hero') && (
                    <label className="block space-y-1 text-xs">
                      <span className="text-on-surface-variant">Extended Body Copy</span>
                      <textarea
                        rows={3}
                        value={activeSection.bodyText || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, { bodyText: e.target.value })
                        }
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                      />
                    </label>
                  )}
                </div>

                {/* 3. Conversion Triggers (CTAs) */}
                <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4 space-y-3">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-primary">
                    3. Conversion Triggers (CTA Actions)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Primary Button Label</span>
                      <input
                        type="text"
                        value={activeSection.primaryCtaLabel || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, { primaryCtaLabel: e.target.value })
                        }
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Primary Route / URL</span>
                      <input
                        type="text"
                        value={activeSection.primaryCtaUrl || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, { primaryCtaUrl: e.target.value })
                        }
                        placeholder="/contact"
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Secondary Button Label</span>
                      <input
                        type="text"
                        value={activeSection.secondaryCtaLabel || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, { secondaryCtaLabel: e.target.value })
                        }
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="text-on-surface-variant">Secondary Route / URL</span>
                      <input
                        type="text"
                        value={activeSection.secondaryCtaUrl || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, { secondaryCtaUrl: e.target.value })
                        }
                        placeholder="/projects"
                        className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                      />
                    </label>
                  </div>
                </div>

                {/* 4. Visual Layer / 3D Mesh / Media */}
                <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4 space-y-3">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-primary">
                    4. Visual Layer &amp; 3D Shader Controls
                  </h3>

                  {activeSection.type === 'hero' && (
                    <div className="space-y-3">
                      <label className="block space-y-1 text-xs">
                        <span className="text-on-surface-variant">3D Mesh Pipeline Preset</span>
                        <select
                          value={activeSection.meshPreset || 'faceted_crystal'}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              meshPreset: e.target.value as CmsSection['meshPreset'],
                            })
                          }
                          className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                        >
                          <option value="faceted_crystal">
                            LakNexus Faceted LN Monogram (Crystal PBR)
                          </option>
                          <option value="orbital_cube">Orbital Frame Geometry</option>
                          <option value="neural_lattice">Topological Radial Ring Grid</option>
                        </select>
                      </label>

                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-on-surface-variant">Ambient Violet Radiant Glow</span>
                          <span className="font-code text-primary">
                            {activeSection.glowIntensity ?? 78}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={100}
                          value={activeSection.glowIntensity ?? 78}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              glowIntensity: Number(e.target.value),
                            })
                          }
                          className="w-full accent-[#762bee]"
                        />
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs">
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={activeSection.particlesEnabled !== false}
                            onChange={(e) =>
                              updateSection(activeSection.id, {
                                particlesEnabled: e.target.checked,
                              })
                            }
                          />
                          <span>Floating Guide Frame</span>
                        </label>
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={activeSection.parallaxEnabled !== false}
                            onChange={(e) =>
                              updateSection(activeSection.id, {
                                parallaxEnabled: e.target.checked,
                              })
                            }
                          />
                          <span>Motion Transitions</span>
                        </label>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 text-xs">
                    <span className="text-on-surface-variant block">Section Image URL or Upload</span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={activeSection.imageUrl || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, { imageUrl: e.target.value })
                        }
                        placeholder="https://... or upload image (<650 KB)"
                        className="flex-1 rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/35 text-xs cursor-pointer shrink-0">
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
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(activeSection.id, {
                            imageUrl: STITCH_IMAGES.homeEngineeringHub,
                          })
                        }
                        className="px-2 py-1 rounded bg-surface-container text-[10px] font-code text-outline hover:text-primary"
                      >
                        Preset: Engineering Hub
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(activeSection.id, { imageUrl: STITCH_IMAGES.aboutCore })
                        }
                        className="px-2 py-1 rounded bg-surface-container text-[10px] font-code text-outline hover:text-primary"
                      >
                        Preset: System Core
                      </button>
                      {mediaAssets.slice(0, 6).map((asset) => (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() =>
                            updateSection(activeSection.id, { imageUrl: asset.url })
                          }
                          className="px-2 py-1 rounded bg-surface-container text-[10px] font-code text-outline hover:text-primary truncate max-w-[140px]"
                          title={`Apply from Media Library: ${asset.name}`}
                        >
                          Media: {asset.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Section Cards / Items Quick Editor */}
                {activeSection.items && activeSection.items.length > 0 && (
                  <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-xs font-bold uppercase tracking-wider text-primary">
                        5. Section Items &amp; Cards ({activeSection.items.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(activeSection.id, {
                            items: [
                              ...(activeSection.items || []),
                              {
                                id: makeId('item'),
                                title: 'New Item',
                                description: 'Describe capability or link detail.',
                              },
                            ],
                          })
                        }
                        className="text-[11px] font-code text-primary hover:underline"
                      >
                        + Add Card
                      </button>
                    </div>

                    <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                      {activeSection.items.map((item, idx) => (
                        <div
                          key={item.id}
                          className="rounded-xl bg-surface-container p-3 border border-outline-variant/20 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={item.title || item.code || ''}
                              onChange={(e) => {
                                const next = [...(activeSection.items || [])];
                                next[idx] = { ...next[idx], title: e.target.value };
                                updateSection(activeSection.id, { items: next });
                              }}
                              placeholder="Item title"
                              className="flex-1 rounded bg-surface-container-low border border-outline-variant/30 px-2.5 py-1 text-xs text-on-surface"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = (activeSection.items || []).filter(
                                  (_, i) => i !== idx
                                );
                                updateSection(activeSection.id, { items: next });
                              }}
                              className="text-outline hover:text-error p-1"
                              aria-label="Delete item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {item.description !== undefined && (
                            <input
                              type="text"
                              value={item.description}
                              onChange={(e) => {
                                const next = [...(activeSection.items || [])];
                                next[idx] = { ...next[idx], description: e.target.value };
                                updateSection(activeSection.id, { items: next });
                              }}
                              placeholder="Short description"
                              className="w-full rounded bg-surface-container-low border border-outline-variant/30 px-2.5 py-1 text-[11px] text-on-surface-variant"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SEO & SERP Preview Card */}
                <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4 space-y-3">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" />
                    Page SEO &amp; OpenGraph Snippet
                  </h3>
                  <label className="block space-y-1 text-xs">
                    <span className="text-on-surface-variant">Meta Title</span>
                    <input
                      type="text"
                      value={pageDoc.seo.metaTitle}
                      onChange={(e) => {
                        setPageDoc((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, metaTitle: e.target.value },
                        }));
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="text-on-surface-variant">Meta Description</span>
                    <textarea
                      rows={2}
                      value={pageDoc.seo.metaDescription}
                      onChange={(e) => {
                        setPageDoc((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, metaDescription: e.target.value },
                        }));
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                    />
                  </label>
                  <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/25 p-3.5 space-y-1">
                    <p className="font-code text-[11px] text-emerald-400 truncate">
                      {pageDoc.seo.canonicalUrl}
                    </p>
                    <p className="text-sm font-semibold text-primary truncate">
                      {pageDoc.seo.metaTitle}
                    </p>
                    <p className="text-xs text-on-surface-variant line-clamp-2">
                      {pageDoc.seo.metaDescription}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-outline">Select a section from the Page Architecture tree.</p>
            )}
          </section>

          {/* Right Panel: Synchronized Dynamic Viewport */}
          <section className="xl:col-span-4 bg-surface-container-lowest p-4 sm:p-5 space-y-3 overflow-y-auto max-h-[calc(100vh-8rem)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h2 className="font-display text-xs font-bold uppercase tracking-wider text-on-surface">
                  Synchronized Dynamic Viewport
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-surface-container font-code text-[10px] text-primary">
                LIVE SYNC • {viewport.toUpperCase()}
              </span>
            </div>

            <div className="flex justify-center">
              <div
                className={`w-full rounded-2xl border border-outline-variant/35 bg-surface-container-lowest overflow-hidden shadow-2xl transition-all ${
                  viewport === 'mobile'
                    ? 'max-w-[375px]'
                    : viewport === 'tablet'
                      ? 'max-w-[680px]'
                      : 'max-w-full'
                }`}
              >
                <div className="px-3 py-2 bg-surface-container border-b border-outline-variant/20 flex items-center justify-between text-[10px] font-code text-outline">
                  <span>{currentRouteMeta.route}</span>
                  <span>{pageDoc.sections.filter((s) => s.visible).length} visible blocks</span>
                </div>
                <div className="divide-y divide-outline-variant/10 max-h-[72vh] overflow-y-auto">
                  {pageDoc.sections.map((sec) => (
                    <div
                      key={sec.id}
                      onClick={() => setSelectedSectionId(sec.id)}
                      className={`cursor-pointer transition-all relative ${
                        selectedSectionId === sec.id ? 'ring-2 ring-inset ring-primary/70' : ''
                      } ${!sec.visible ? 'opacity-40 grayscale' : ''}`}
                    >
                      {!sec.visible && (
                        <span className="absolute top-2 right-2 z-20 px-2 py-0.5 rounded bg-surface-container text-[10px] font-code text-outline">
                          HIDDEN
                        </span>
                      )}
                      <CmsSectionRenderer
                        section={sec}
                        projects={projects}
                        products={products}
                        previewMode
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Add New Section Block Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-on-surface flex items-center gap-2">
                  <Layers className="w-5 h-5 text-primary" />
                  Append New Section Block
                </h3>
                <p className="text-xs text-on-surface-variant mt-1">
                  Select a pre-configured template block inheriting LakNexus brand tokens.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="text-outline hover:text-on-surface"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SECTION_TEMPLATES.map((tpl, idx) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => handleAddSection(idx)}
                  className="text-left rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 hover:border-primary/60 p-4 space-y-1.5 transition-all"
                >
                  <p className="font-display font-semibold text-sm text-on-surface flex items-center justify-between">
                    <span>{tpl.label}</span>
                    <Check className="w-3.5 h-3.5 text-primary opacity-70" />
                  </p>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{tpl.desc}</p>
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-xs text-on-surface-variant"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
