'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Check,
  Columns3,
  Copy,
  Edit3,
  FileText,
  Globe,
  HelpCircle,
  ImageIcon,
  Menu,
  Palette,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { SmartImage } from '@/components/ui/SmartImage';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import { optimizeImageFile } from '@/lib/image-utils';
import {
  addMediaAssetAdmin,
  deleteBlogPostAdmin,
  deleteMediaAssetAdmin,
  listAdminsAndUsers,
  listAllFaqsAdmin,
  listBlogPostsAdmin,
  listMediaAssetsAdmin,
  removeAdminRegistryEntry,
  removeFaqAdmin,
  saveSiteSettings,
  upsertAdminRegistryEntry,
  upsertBlogPostAdmin,
  upsertFaqAdmin,
} from '@/lib/firestore-data';
import { faqInputSchema, ID_REGEX, slugify } from '@/lib/schemas';
import {
  OFFICIAL_CONSULTATION_HOURS,
  OFFICIAL_EMAIL,
  OFFICIAL_FACEBOOK_URL,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_TIKTOK_URL,
  OFFICIAL_WHATSAPP_NUMBER,
  OFFICIAL_WHATSAPP_URL,
  PRIMARY_CURRENCY,
  STITCH_IMAGES,
} from '@/lib/seed-data';
import type {
  AdminRegistryEntry,
  BlogPost,
  FaqItem,
  MediaAsset,
  NavLinkItem,
  SiteSettings,
  UserProfile,
} from '@/lib/types';

type SettingsTab =
  | 'navigation'
  | 'appearance'
  | 'header-footer'
  | 'seo'
  | 'users'
  | 'system'
  | 'blog'
  | 'media'
  | 'faqs';

const VALID_TABS: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'navigation', label: 'Navigation Menus', icon: Menu },
  { id: 'appearance', label: 'Appearance & Branding', icon: Palette },
  { id: 'header-footer', label: 'Header & Footer', icon: Columns3 },
  { id: 'seo', label: 'SEO Management', icon: Globe },
  { id: 'users', label: 'Admin Users & Roles', icon: ShieldCheck },
  { id: 'system', label: 'System Settings', icon: Settings },
  { id: 'blog', label: 'Blog / Articles', icon: FileText },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'faqs', label: 'Protocol FAQs', icon: HelpCircle },
];

function SettingsWorkspaceInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, authReady, isAdmin, adminRole, siteSettings, refreshSiteSettings, showToast } =
    useFirebase();

  const rawTab = (searchParams.get('tab') || 'system') as SettingsTab;
  const activeTab: SettingsTab = VALID_TABS.some((t) => t.id === rawTab) ? rawTab : 'system';

  // Local editable copy of site_settings/public
  const [settingsOverride, setSettingsOverride] = useState<SiteSettings | null>(null);
  const settingsDraft = settingsOverride ?? siteSettings;
  const setSettingsDraft = (
    updater: SiteSettings | ((prev: SiteSettings) => SiteSettings)
  ) => {
    setSettingsOverride((prev) => {
      const current = prev ?? siteSettings;
      return typeof updater === 'function' ? updater(current) : updater;
    });
  };
  const [savingSettings, setSavingSettings] = useState(false);

  // Admins & Users state
  const [adminsList, setAdminsList] = useState<AdminRegistryEntry[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'admin' | 'editor' | 'super_admin'>('admin');
  const [adminSaving, setAdminSaving] = useState(false);

  // Blog posts state
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | undefined>(undefined);
  const [postTitle, setPostTitle] = useState('');
  const [postSlug, setPostSlug] = useState('');
  const [postCategory, setPostCategory] = useState('Engineering');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCover, setPostCover] = useState(STITCH_IMAGES.homeEngineeringHub);
  const [postStatus, setPostStatus] = useState<'published' | 'draft'>('draft');
  const [postSaving, setPostSaving] = useState(false);

  // Media assets state
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [assetName, setAssetName] = useState('');
  const [assetCategory, setAssetCategory] = useState('Brand');
  const [assetUrl, setAssetUrl] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploadingAsset, setUploadingAsset] = useState(false);

  // FAQs state
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | undefined>(undefined);
  const [faqNumber, setFaqNumber] = useState('04');
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [faqCategory, setFaqCategory] = useState('Protocol');
  const [faqSortOrder, setFaqSortOrder] = useState(4);
  const [faqVisible, setFaqVisible] = useState(true);
  const [faqSaving, setFaqSaving] = useState(false);

  async function refreshAllModules() {
    const [accessData, blogList, mediaList, faqList] = await Promise.all([
      listAdminsAndUsers(),
      listBlogPostsAdmin(),
      listMediaAssetsAdmin(),
      listAllFaqsAdmin(),
    ]);
    setAdminsList(accessData.admins);
    setUsersList(accessData.users);
    setPosts(blogList);
    setAssets(mediaList);
    setFaqs(faqList);
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;
    Promise.all([
      listAdminsAndUsers(),
      listBlogPostsAdmin(),
      listMediaAssetsAdmin(),
      listAllFaqsAdmin(),
    ]).then(([accessData, blogList, mediaList, faqList]) => {
      if (!active) return;
      setAdminsList(accessData.admins);
      setUsersList(accessData.users);
      setPosts(blogList);
      setAssets(mediaList);
      setFaqs(faqList);
    });
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  function selectTab(tab: SettingsTab) {
    router.push(`/admin/settings?tab=${tab}`);
  }

  async function handleSaveSiteSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingSettings(true);
    try {
      await saveSiteSettings(
        {
          brandName: settingsDraft.brandName.trim() || 'LakNexus',
          tagline: settingsDraft.tagline.trim(),
          contactEmail: settingsDraft.contactEmail.trim() || OFFICIAL_EMAIL,
          solutionsEmail: settingsDraft.solutionsEmail.trim() || OFFICIAL_EMAIL,
          whatsappNumber: settingsDraft.whatsappNumber.trim() || OFFICIAL_WHATSAPP_NUMBER,
          whatsappUrl: settingsDraft.whatsappUrl.trim() || OFFICIAL_WHATSAPP_URL,
          consultationHours: settingsDraft.consultationHours.trim() || OFFICIAL_CONSULTATION_HOURS,
          primaryCurrency: PRIMARY_CURRENCY,
          facebookUrl: settingsDraft.facebookUrl.trim() || OFFICIAL_FACEBOOK_URL,
          instagramUrl: settingsDraft.instagramUrl.trim() || OFFICIAL_INSTAGRAM_URL,
          tiktokUrl: settingsDraft.tiktokUrl.trim() || OFFICIAL_TIKTOK_URL,
          headerLinks: settingsDraft.headerLinks,
          footerServices: settingsDraft.footerServices,
          footerSolutions: settingsDraft.footerSolutions,
          seoDefaults: settingsDraft.seoDefaults,
        },
        {
          uid: user.uid,
          name: user.displayName || user.email || 'Admin',
          email: user.email || '',
        }
      );
      await refreshSiteSettings();
      showToast('Site configuration saved to Firestore.', 'success');
    } finally {
      setSavingSettings(false);
    }
  }

  function updateLinkList(
    key: 'headerLinks' | 'footerServices' | 'footerSolutions',
    index: number,
    field: keyof NavLinkItem,
    value: string
  ) {
    setSettingsDraft((prev) => {
      const next = [...prev[key]];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, [key]: next };
    });
  }

  function addLinkItem(key: 'headerLinks' | 'footerServices' | 'footerSolutions') {
    setSettingsDraft((prev) => {
      if (prev[key].length >= 10) return prev;
      return { ...prev, [key]: [...prev[key], { label: 'New Link', href: '/' }] };
    });
  }

  function removeLinkItem(key: 'headerLinks' | 'footerServices' | 'footerSolutions', index: number) {
    setSettingsDraft((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, idx) => idx !== index),
    }));
  }

  async function handleRegisterAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const cleanUid = newAdminUid.trim();
    if (!ID_REGEX.test(cleanUid)) {
      showToast('Firebase UID must contain only letters, numbers, underscores, or hyphens.', 'error');
      return;
    }
    setAdminSaving(true);
    try {
      await upsertAdminRegistryEntry(
        {
          uid: cleanUid,
          email: newAdminEmail.trim(),
          displayName: newAdminName.trim(),
          role: newAdminRole,
        },
        {
          uid: user.uid,
          name: user.displayName || user.email || 'Admin',
          email: user.email || '',
        }
      );
      showToast(`Registered admin ${newAdminEmail.trim()}.`, 'success');
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      await refreshAllModules();
    } finally {
      setAdminSaving(false);
    }
  }

  async function handleRevokeAdmin(entry: AdminRegistryEntry) {
    if (!user || entry.uid === user.uid) return;
    await removeAdminRegistryEntry(entry.uid, entry.email, {
      uid: user.uid,
      name: user.displayName || user.email || 'Admin',
      email: user.email || '',
    });
    showToast(`Revoked admin role for ${entry.email}.`, 'info');
    await refreshAllModules();
  }

  function openNewPostModal() {
    setEditingPostId(undefined);
    setPostTitle('');
    setPostSlug('');
    setPostCategory('Engineering');
    setPostExcerpt('');
    setPostContent('');
    setPostCover(STITCH_IMAGES.homeEngineeringHub);
    setPostStatus('draft');
    setPostModalOpen(true);
  }

  function openEditPostModal(post: BlogPost) {
    setEditingPostId(post.id);
    setPostTitle(post.title);
    setPostSlug(post.slug);
    setPostCategory(post.category);
    setPostExcerpt(post.excerpt);
    setPostContent(post.content);
    setPostCover(post.coverImage);
    setPostStatus(post.status);
    setPostModalOpen(true);
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (postTitle.trim().length < 2) {
      showToast('Article title must be at least 2 characters.', 'error');
      return;
    }
    setPostSaving(true);
    try {
      await upsertBlogPostAdmin(
        {
          id: editingPostId,
          title: postTitle.trim(),
          slug: slugify(postSlug || postTitle),
          excerpt: postExcerpt.trim(),
          content: postContent.trim(),
          category: postCategory.trim() || 'Engineering',
          coverImage: postCover.trim(),
          authorName: user.displayName || user.email || 'LakNexus Engineering',
          status: postStatus,
        },
        {
          uid: user.uid,
          name: user.displayName || user.email || 'Admin',
          email: user.email || '',
        }
      );
      showToast(editingPostId ? 'Article updated.' : 'Article saved.', 'success');
      setPostModalOpen(false);
      await refreshAllModules();
    } finally {
      setPostSaving(false);
    }
  }

  async function handleDeletePost(post: BlogPost) {
    if (!user) return;
    await deleteBlogPostAdmin(post.id, post.title, {
      uid: user.uid,
      name: user.displayName || user.email || 'Admin',
      email: user.email || '',
    });
    showToast(`Deleted "${post.title}".`, 'info');
    await refreshAllModules();
  }

  async function handleAddMediaUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!user || assetUrl.trim().length < 5 || !assetName.trim()) {
      showToast('Provide both an asset name and a valid URL.', 'error');
      return;
    }
    setUploadingAsset(true);
    try {
      await addMediaAssetAdmin(
        {
          name: assetName.trim(),
          url: assetUrl.trim(),
          category: assetCategory.trim() || 'General',
          mimeType: 'image/png',
          sizeBytes: 0,
        },
        {
          uid: user.uid,
          name: user.displayName || user.email || 'Admin',
          email: user.email || '',
        }
      );
      setAssetName('');
      setAssetUrl('');
      showToast('Media asset registered.', 'success');
      await refreshAllModules();
    } finally {
      setUploadingAsset(false);
    }
  }

  async function handleUploadMediaFile(file: File | null) {
    if (!file || !user) return;
    setUploadingAsset(true);
    try {
      const optimized = await optimizeImageFile(file);
      await addMediaAssetAdmin(
        {
          name: file.name.slice(0, 160),
          url: optimized.dataUrl,
          category: assetCategory || 'Upload',
          mimeType: optimized.mimeType,
          sizeBytes: optimized.sizeBytes,
        },
        {
          uid: user.uid,
          name: user.displayName || user.email || 'Admin',
          email: user.email || '',
        }
      );
      showToast(
        `Optimized & uploaded ${file.name} (${Math.round(optimized.sizeBytes / 1024)} KB).`,
        'success'
      );
      await refreshAllModules();
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Media upload must fit under 580 KB after WebP optimization.',
        'error'
      );
    } finally {
      setUploadingAsset(false);
    }
  }

  async function handleDeleteMedia(asset: MediaAsset) {
    if (!user) return;
    await deleteMediaAssetAdmin(asset.id, asset.name, {
      uid: user.uid,
      name: user.displayName || user.email || 'Admin',
      email: user.email || '',
    });
    showToast(`Deleted asset "${asset.name}".`, 'info');
    await refreshAllModules();
  }

  function openNewFaqModal() {
    setEditingFaqId(undefined);
    setFaqNumber(String(faqs.length + 1).padStart(2, '0'));
    setFaqQuestion('');
    setFaqAnswer('');
    setFaqCategory('Protocol');
    setFaqSortOrder(faqs.length + 1);
    setFaqVisible(true);
    setFaqModalOpen(true);
  }

  function openEditFaqModal(faq: FaqItem) {
    setEditingFaqId(faq.id);
    setFaqNumber(faq.numberLabel);
    setFaqQuestion(faq.question);
    setFaqAnswer(faq.answer);
    setFaqCategory(faq.category);
    setFaqSortOrder(faq.sortOrder);
    setFaqVisible(faq.isVisible);
    setFaqModalOpen(true);
  }

  async function handleSaveFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const parsed = faqInputSchema.safeParse({
      numberLabel: faqNumber,
      question: faqQuestion,
      answer: faqAnswer,
      category: faqCategory,
      isVisible: faqVisible,
      sortOrder: Number(faqSortOrder) || 1,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Check FAQ fields.', 'error');
      return;
    }
    setFaqSaving(true);
    try {
      await upsertFaqAdmin(
        {
          id: editingFaqId,
          ...parsed.data,
        },
        {
          uid: user.uid,
          name: user.displayName || user.email || 'Admin',
          email: user.email || '',
        }
      );
      showToast(editingFaqId ? 'FAQ updated.' : 'FAQ added.', 'success');
      setFaqModalOpen(false);
      await refreshAllModules();
    } finally {
      setFaqSaving(false);
    }
  }

  async function handleDeleteFaq(faq: FaqItem) {
    if (!user) return;
    await removeFaqAdmin(faq.id, faq.question, {
      uid: user.uid,
      name: user.displayName || user.email || 'Admin',
      email: user.email || '',
    });
    showToast('FAQ removed.', 'info');
    await refreshAllModules();
  }

  function copyUrl(id: string, url: string) {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    showToast('Copied URL to clipboard.', 'success');
    setTimeout(() => setCopiedId(null), 1800);
  }

  const activeLabel = VALID_TABS.find((t) => t.id === activeTab)?.label || 'Settings';

  return (
    <AdminShell breadcrumb={activeLabel} activeNav={`tab:${activeTab}`}>
      <div className="p-5 sm:p-8 max-w-[1440px] mx-auto space-y-6">
        <div>
          <p className="font-code text-xs text-primary uppercase tracking-widest mb-1">
            PLATFORM CONFIGURATION &amp; CONTENT REPOSITORY
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight">{activeLabel}</h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Centralized administration for site navigation, global branding, SEO defaults, RBAC operators, media assets, articles, and FAQs.
          </p>
        </div>

        {/* Horizontal Tab Bar */}
        <div className="flex flex-wrap gap-2 pb-2 border-b border-outline-variant/20">
          {VALID_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB CONTENT: SITE SETTINGS (navigation, appearance, header-footer, seo, system) */}
        {['navigation', 'appearance', 'header-footer', 'seo', 'system'].includes(activeTab) && (
          <form
            onSubmit={handleSaveSiteSettings}
            className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-6"
          >
            {activeTab === 'appearance' && (
              <div className="space-y-4">
                <h2 className="font-display text-lg font-bold">Brand Identity &amp; Channels</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">Brand Name *</span>
                    <input
                      type="text"
                      required
                      value={settingsDraft.brandName}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, brandName: e.target.value })
                      }
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">Brand Tagline</span>
                    <input
                      type="text"
                      value={settingsDraft.tagline}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                      }
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                    />
                  </label>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Approved Deep Tech Glass typography (`Sora` headings + `Inter` body text) and obsidian/violet color tokens are locked to the LakNexus design specification.
                </p>
              </div>
            )}

            {(activeTab === 'navigation' || activeTab === 'header-footer') && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display text-lg font-bold">Header Navigation Links</h2>
                    <button
                      type="button"
                      onClick={() => addLinkItem('headerLinks')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container text-xs hover:bg-surface-container-high"
                    >
                      <Plus className="w-3.5 h-3.5 text-primary" /> Add Link
                    </button>
                  </div>
                  <div className="space-y-2">
                    {settingsDraft.headerLinks.map((link, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={link.label}
                          onChange={(e) => updateLinkList('headerLinks', idx, 'label', e.target.value)}
                          placeholder="Label"
                          className="sm:col-span-5 rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                        />
                        <input
                          type="text"
                          value={link.href}
                          onChange={(e) => updateLinkList('headerLinks', idx, 'href', e.target.value)}
                          placeholder="/route"
                          className="sm:col-span-6 rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                        />
                        <button
                          type="button"
                          onClick={() => removeLinkItem('headerLinks', idx)}
                          className="sm:col-span-1 p-2 rounded-lg bg-surface-container hover:bg-error-container/30 text-outline hover:text-error flex justify-center"
                          aria-label="Remove header link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {activeTab === 'header-footer' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-outline-variant/15">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-display text-base font-bold">Footer Services Column</h3>
                        <button
                          type="button"
                          onClick={() => addLinkItem('footerServices')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container text-xs"
                        >
                          <Plus className="w-3.5 h-3.5 text-primary" /> Add
                        </button>
                      </div>
                      <div className="space-y-2">
                        {settingsDraft.footerServices.map((link, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={link.label}
                              onChange={(e) =>
                                updateLinkList('footerServices', idx, 'label', e.target.value)
                              }
                              className="flex-1 rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                            />
                            <input
                              type="text"
                              value={link.href}
                              onChange={(e) =>
                                updateLinkList('footerServices', idx, 'href', e.target.value)
                              }
                              className="flex-1 rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                            />
                            <button
                              type="button"
                              onClick={() => removeLinkItem('footerServices', idx)}
                              className="p-2 rounded-lg bg-surface-container text-outline hover:text-error"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-display text-base font-bold">Footer Solutions Column</h3>
                        <button
                          type="button"
                          onClick={() => addLinkItem('footerSolutions')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container text-xs"
                        >
                          <Plus className="w-3.5 h-3.5 text-primary" /> Add
                        </button>
                      </div>
                      <div className="space-y-2">
                        {settingsDraft.footerSolutions.map((link, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={link.label}
                              onChange={(e) =>
                                updateLinkList('footerSolutions', idx, 'label', e.target.value)
                              }
                              className="flex-1 rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                            />
                            <input
                              type="text"
                              value={link.href}
                              onChange={(e) =>
                                updateLinkList('footerSolutions', idx, 'href', e.target.value)
                              }
                              className="flex-1 rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                            />
                            <button
                              type="button"
                              onClick={() => removeLinkItem('footerSolutions', idx)}
                              className="p-2 rounded-lg bg-surface-container text-outline hover:text-error"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'seo' && (
              <div className="space-y-4 text-xs">
                <h2 className="font-display text-lg font-bold">Global SEO &amp; OpenGraph Defaults</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">Default Meta Title</span>
                    <input
                      type="text"
                      value={settingsDraft.seoDefaults.metaTitle}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          seoDefaults: { ...settingsDraft.seoDefaults, metaTitle: e.target.value },
                        })
                      }
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">Canonical Base URL</span>
                    <input
                      type="text"
                      value={settingsDraft.seoDefaults.canonicalUrl}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          seoDefaults: {
                            ...settingsDraft.seoDefaults,
                            canonicalUrl: e.target.value,
                          },
                        })
                      }
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                    />
                  </label>
                </div>
                <label className="block space-y-1">
                  <span className="text-on-surface-variant">Default Meta Description</span>
                  <textarea
                    rows={3}
                    value={settingsDraft.seoDefaults.metaDescription}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        seoDefaults: {
                          ...settingsDraft.seoDefaults,
                          metaDescription: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-on-surface-variant">Default OpenGraph Image URL</span>
                  <input
                    type="text"
                    value={settingsDraft.seoDefaults.ogImage}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        seoDefaults: { ...settingsDraft.seoDefaults, ogImage: e.target.value },
                      })
                    }
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                  />
                </label>
              </div>
            )}

            {activeTab === 'system' && (
              <div className="space-y-5 text-xs">
                <h2 className="font-display text-lg font-bold">
                  Verified Contact Endpoints &amp; Social Channels
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">Primary Inquiry Email *</span>
                    <input
                      type="email"
                      required
                      value={settingsDraft.contactEmail}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })
                      }
                      placeholder={OFFICIAL_EMAIL}
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">Solutions Email *</span>
                    <input
                      type="email"
                      required
                      value={settingsDraft.solutionsEmail}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, solutionsEmail: e.target.value })
                      }
                      placeholder={OFFICIAL_EMAIL}
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">WhatsApp Display Number</span>
                    <input
                      type="text"
                      value={settingsDraft.whatsappNumber}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                      }
                      placeholder={OFFICIAL_WHATSAPP_NUMBER}
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">WhatsApp Direct Link (wa.me)</span>
                    <input
                      type="text"
                      value={settingsDraft.whatsappUrl}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, whatsappUrl: e.target.value })
                      }
                      placeholder={OFFICIAL_WHATSAPP_URL}
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">Consultation Hours</span>
                    <input
                      type="text"
                      value={settingsDraft.consultationHours}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, consultationHours: e.target.value })
                      }
                      placeholder={OFFICIAL_CONSULTATION_HOURS}
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">Primary Currency</span>
                    <input
                      type="text"
                      readOnly
                      value={`${settingsDraft.primaryCurrency || PRIMARY_CURRENCY} — Sri Lankan Rupee (Auto-Enforced)`}
                      className="w-full rounded-lg bg-surface-container/70 border border-outline-variant/25 px-3 py-2 text-sm font-code text-primary cursor-default"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">Facebook URL</span>
                    <input
                      type="text"
                      value={settingsDraft.facebookUrl}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, facebookUrl: e.target.value })
                      }
                      placeholder={OFFICIAL_FACEBOOK_URL}
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface placeholder:text-outline"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">Instagram URL</span>
                    <input
                      type="text"
                      value={settingsDraft.instagramUrl}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, instagramUrl: e.target.value })
                      }
                      placeholder={OFFICIAL_INSTAGRAM_URL}
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface placeholder:text-outline"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-on-surface-variant">TikTok URL</span>
                    <input
                      type="text"
                      value={settingsDraft.tiktokUrl}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, tiktokUrl: e.target.value })
                      }
                      placeholder={OFFICIAL_TIKTOK_URL}
                      className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm font-code text-on-surface placeholder:text-outline"
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-outline-variant/20 flex justify-end">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-on-primary-container hover:bg-secondary-container text-xs font-semibold disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? 'Saving Configuration...' : 'Save Site Configuration'}</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB CONTENT: ADMIN USERS & RBAC */}
        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">
                Authorized Admin Registry ({adminsList.length})
              </h2>
              <div className="divide-y divide-outline-variant/15">
                {adminsList.map((entry) => (
                  <div
                    key={entry.uid}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-on-surface">{entry.displayName}</p>
                      <p className="font-code text-xs text-primary">{entry.email}</p>
                      <p className="font-code text-[10px] text-outline">UID: {entry.uid}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-primary-container/25 border border-primary/30 font-code text-[11px] text-primary uppercase">
                        {entry.role}
                      </span>
                      {user && entry.uid !== user.uid && adminRole === 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => void handleRevokeAdmin(entry)}
                          className="p-2 rounded-lg bg-surface-container hover:bg-error-container/30 text-outline hover:text-error"
                          title="Revoke admin privilege"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {usersList.length > 0 && (
                <div className="pt-4 border-t border-outline-variant/20 space-y-2">
                  <h3 className="font-code text-xs uppercase text-outline">
                    Synced Operator Sessions ({usersList.length})
                  </h3>
                  <div className="space-y-1.5">
                    {usersList.map((u) => (
                      <div
                        key={u.uid}
                        className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-surface-container/60"
                      >
                        <span className="text-on-surface">
                          {u.displayName} ({u.email})
                        </span>
                        <span className="font-code text-[11px] text-on-surface-variant">
                          {u.role} • {u.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={handleRegisterAdmin}
              className="lg:col-span-5 rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-4 h-fit text-xs"
            >
              <h2 className="font-display text-lg font-bold">Authorize Admin Operator</h2>
              <p className="text-on-surface-variant leading-relaxed">
                Register an authenticated Google user&apos;s Firebase Auth UID in <code className="font-code text-primary">/admins</code>. Public self-registration is disabled in Firestore rules.
              </p>
              <label className="block space-y-1">
                <span className="text-on-surface-variant">Firebase Auth UID *</span>
                <input
                  type="text"
                  required
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  placeholder="Firebase Auth UID"
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-code text-on-surface"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-on-surface-variant">Google Account Email *</span>
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder={OFFICIAL_EMAIL}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-on-surface-variant">Display Name *</span>
                <input
                  type="text"
                  required
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="Lead Architect"
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-on-surface-variant">RBAC Role *</span>
                <select
                  value={newAdminRole}
                  onChange={(e) =>
                    setNewAdminRole(e.target.value as 'admin' | 'editor' | 'super_admin')
                  }
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs text-on-surface"
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </label>
              <button
                type="submit"
                disabled={adminSaving || adminRole !== 'super_admin'}
                className="w-full py-2.5 rounded-lg bg-primary-container text-on-primary-container hover:bg-secondary-container font-semibold disabled:opacity-50"
              >
                {adminRole !== 'super_admin'
                  ? 'Super Admin Required'
                  : adminSaving
                  ? 'Authorizing...'
                  : 'Register Operator'}
              </button>
            </form>
          </div>
        )}

        {/* TAB CONTENT: BLOG / ARTICLES */}
        {activeTab === 'blog' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-xs text-on-surface-variant">
                Manage technical engineering articles stored in Firestore <code className="font-code text-primary">/blog_posts</code>.
              </p>
              <button
                type="button"
                onClick={openNewPostModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold"
              >
                <Plus className="w-4 h-4" /> New Article
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-code text-[11px] text-primary uppercase">
                        {post.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] ${
                          post.status === 'published'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-surface-container text-outline'
                        }`}
                      >
                        {post.status}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold">{post.title}</h3>
                    <p className="text-xs text-on-surface-variant line-clamp-3">
                      {post.excerpt || post.content}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-outline-variant/15 flex items-center justify-between text-xs">
                    <span className="font-code text-[11px] text-outline">/{post.slug}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditPostModal(post)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-primary" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeletePost(post)}
                        className="p-2 rounded-lg bg-surface-container hover:bg-error-container/30 text-outline hover:text-error"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB CONTENT: MEDIA LIBRARY */}
        {activeTab === 'media' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={handleAddMediaUrl}
                className="lg:col-span-8 rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-xs"
              >
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Asset Name *</span>
                  <input
                    type="text"
                    required
                    value={assetName}
                    onChange={(e) => setAssetName(e.target.value)}
                    placeholder="Hero Banner"
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Category</span>
                  <input
                    type="text"
                    value={assetCategory}
                    onChange={(e) => setAssetCategory(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">External HTTPS URL *</span>
                  <input
                    type="text"
                    required
                    value={assetUrl}
                    onChange={(e) => setAssetUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 font-code text-on-surface"
                  />
                </label>
                <button
                  type="submit"
                  disabled={uploadingAsset}
                  className="py-2 px-4 rounded-lg bg-primary-container text-on-primary-container font-semibold"
                >
                  Register URL
                </button>
              </form>

              <label className="lg:col-span-4 rounded-2xl bg-surface-container-low border border-dashed border-primary/40 p-5 flex items-center justify-center gap-3 cursor-pointer hover:bg-surface-container/60 text-xs">
                <Upload className="w-5 h-5 text-primary shrink-0" />
                <div>
                  <p className="font-semibold text-on-surface">Upload Image Asset</p>
                  <p className="text-on-surface-variant">PNG, JPG, WEBP up to 650 KB</p>
                </div>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleUploadMediaFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative h-36 bg-surface-container">
                    <SmartImage
                      src={asset.url}
                      alt={asset.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      fallbackLabel={asset.name}
                      className="object-cover"
                    />
                  </div>
                  <div className="p-3.5 space-y-2 text-xs">
                    <div>
                      <p className="font-semibold text-on-surface truncate">{asset.name}</p>
                      <p className="font-code text-[10px] text-primary uppercase">{asset.category}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/15">
                      <button
                        type="button"
                        onClick={() => copyUrl(asset.id, asset.url)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-[11px]"
                      >
                        {copiedId === asset.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-primary" /> Copy URL
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteMedia(asset)}
                        className="p-1.5 rounded bg-surface-container hover:bg-error-container/30 text-outline hover:text-error"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB CONTENT: PROTOCOL FAQS */}
        {activeTab === 'faqs' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-xs text-on-surface-variant">
                Manage Protocol &amp; Engagement FAQs rendered on the public /contact intake screen.
              </p>
              <button
                type="button"
                onClick={openNewFaqModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold"
              >
                <Plus className="w-4 h-4" /> Add FAQ
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-code text-xs text-primary">{faq.numberLabel}</span>
                      <span className="text-[11px] text-on-surface-variant">
                        {faq.isVisible ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold">{faq.question}</h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{faq.answer}</p>
                  </div>
                  <div className="pt-3 border-t border-outline-variant/15 flex items-center justify-end gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => openEditFaqModal(faq)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-primary" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteFaq(faq)}
                      className="p-2 rounded-lg bg-surface-container hover:bg-error-container/30 text-outline hover:text-error"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Blog Post Modal */}
      {postModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingPostId ? 'Edit Article' : 'Compose Article'}
              </h2>
              <button type="button" onClick={() => setPostModalOpen(false)}>
                <X className="w-5 h-5 text-outline hover:text-on-surface" />
              </button>
            </div>
            <form onSubmit={handleSavePost} className="p-6 space-y-4 overflow-y-auto text-xs">
              <label className="block space-y-1">
                <span className="text-on-surface-variant">Headline *</span>
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => {
                    setPostTitle(e.target.value);
                    if (!editingPostId) setPostSlug(slugify(e.target.value));
                  }}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Slug *</span>
                  <input
                    type="text"
                    required
                    value={postSlug}
                    onChange={(e) => setPostSlug(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 font-code text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Category</span>
                  <input
                    type="text"
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-on-surface"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-on-surface-variant">Excerpt</span>
                <textarea
                  rows={2}
                  value={postExcerpt}
                  onChange={(e) => setPostExcerpt(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-on-surface"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-on-surface-variant">Body (Markdown supported)</span>
                <textarea
                  rows={6}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 font-code text-on-surface"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Cover Image URL</span>
                  <input
                    type="text"
                    value={postCover}
                    onChange={(e) => setPostCover(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 font-code text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Publication Status</span>
                  <select
                    value={postStatus}
                    onChange={(e) => setPostStatus(e.target.value as 'published' | 'draft')}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-on-surface"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>
              </div>
              <div className="pt-3 border-t border-outline-variant/20 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPostModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postSaving}
                  className="px-5 py-2 rounded-lg bg-primary-container text-on-primary-container font-semibold"
                >
                  {postSaving ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FAQ Modal */}
      {faqModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingFaqId ? 'Edit FAQ Item' : 'Add Protocol FAQ'}
              </h2>
              <button type="button" onClick={() => setFaqModalOpen(false)}>
                <X className="w-5 h-5 text-outline hover:text-on-surface" />
              </button>
            </div>
            <form onSubmit={handleSaveFaq} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Index Label</span>
                  <input
                    type="text"
                    required
                    value={faqNumber}
                    onChange={(e) => setFaqNumber(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 font-code text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Category</span>
                  <input
                    type="text"
                    value={faqCategory}
                    onChange={(e) => setFaqCategory(e.target.value)}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-on-surface"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-on-surface-variant">Sort Order</span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={faqSortOrder}
                    onChange={(e) => setFaqSortOrder(Number(e.target.value))}
                    className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 font-code text-on-surface"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-on-surface-variant">Question *</span>
                <input
                  type="text"
                  required
                  value={faqQuestion}
                  onChange={(e) => setFaqQuestion(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-on-surface-variant">Answer *</span>
                <textarea
                  rows={4}
                  required
                  value={faqAnswer}
                  onChange={(e) => setFaqAnswer(e.target.value)}
                  className="w-full rounded-lg bg-surface-container border border-outline-variant/35 px-3 py-2 text-sm text-on-surface"
                />
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={faqVisible}
                  onChange={(e) => setFaqVisible(e.target.checked)}
                  className="rounded border-outline-variant accent-primary-container"
                />
                <span className="text-on-surface">Visible on /contact page</span>
              </label>
              <div className="pt-3 border-t border-outline-variant/20 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFaqModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={faqSaving}
                  className="px-5 py-2 rounded-lg bg-primary-container text-on-primary-container font-semibold"
                >
                  {faqSaving ? 'Saving...' : 'Save FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <AdminShell breadcrumb="Configuration" activeNav="tab:system">
          <div className="p-8 text-sm text-on-surface-variant">Loading configuration...</div>
        </AdminShell>
      }
    >
      <SettingsWorkspaceInner />
    </Suspense>
  );
}
