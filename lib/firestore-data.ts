import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_CMS_PAGES,
  DEFAULT_FAQS,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_PRODUCTS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  OFFICIAL_CONSULTATION_HOURS,
  OFFICIAL_EMAIL,
  OFFICIAL_FACEBOOK_URL,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_TIKTOK_URL,
  OFFICIAL_WHATSAPP_NUMBER,
  OFFICIAL_WHATSAPP_URL,
  PRIMARY_CURRENCY,
  normalizeStitchUrl,
} from './seed-data';
import { normalizeBudgetScope, normalizePrimaryCurrency } from './schemas';
import type {
  ActivityLog,
  AdminRegistryEntry,
  BlogPost,
  CmsPageDocument,
  CmsPageId,
  EnquiryAttachment,
  EnquiryNote,
  EnquiryPriority,
  EnquiryRecord,
  EnquiryStatus,
  FaqItem,
  MediaAsset,
  PortfolioProject,
  ProprietaryProduct,
  SandboxRequest,
  ServiceOffering,
  SiteSettings,
  UserProfile,
} from './types';

export function makeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export async function recordActivityLog(params: {
  actorUid: string;
  actorName: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  targetLabel: string;
  details: string;
}): Promise<void> {
  const id = makeId('log');
  const path = `activity_logs/${id}`;
  try {
    await setDoc(doc(db, 'activity_logs', id), {
      id,
      actorUid: params.actorUid,
      actorName: params.actorName.slice(0, 120) || 'Admin',
      actorEmail: params.actorEmail.slice(0, 254),
      action: params.action.slice(0, 120),
      targetType: params.targetType.slice(0, 60),
      targetId: params.targetId.slice(0, 128),
      targetLabel: params.targetLabel.slice(0, 200),
      details: params.details.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function isLegacyWhatsappValue(value: unknown): boolean {
  if (typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return (
    trimmed.includes('94770000000') ||
    trimmed.includes('77 000 0000') ||
    trimmed.includes('10000000000') ||
    trimmed.includes('15550192834') ||
    trimmed.includes('555')
  );
}

function isLegacyEmailValue(value: unknown): boolean {
  if (typeof value !== 'string') return true;
  const lower = value.trim().toLowerCase();
  if (!lower) return true;
  return lower === 'contact@laknexus.com' || lower === 'solutions@laknexus.com';
}

function isLegacyConsultationHours(value: unknown): boolean {
  if (typeof value !== 'string') return true;
  const lower = value.trim().toLowerCase();
  if (!lower) return true;
  return (
    lower.includes('mon – fri') ||
    lower.includes('mon - fri') ||
    lower.includes('9:00 am') ||
    lower.includes('6:00 pm')
  );
}

export function normalizeSiteSettings(raw: unknown): SiteSettings {
  const rec = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const rawWhatsappNumber = typeof rec.whatsappNumber === 'string' ? rec.whatsappNumber.trim() : '';
  const rawWhatsappUrl = typeof rec.whatsappUrl === 'string' ? rec.whatsappUrl.trim() : '';
  const rawContactEmail = typeof rec.contactEmail === 'string' ? rec.contactEmail.trim() : '';
  const rawSolutionsEmail = typeof rec.solutionsEmail === 'string' ? rec.solutionsEmail.trim() : '';
  const rawConsultationHours = typeof rec.consultationHours === 'string' ? rec.consultationHours.trim() : '';

  return {
    id: typeof rec.id === 'string' && rec.id ? rec.id : 'public',
    brandName: typeof rec.brandName === 'string' && rec.brandName ? rec.brandName : DEFAULT_SITE_SETTINGS.brandName,
    tagline: typeof rec.tagline === 'string' ? rec.tagline : DEFAULT_SITE_SETTINGS.tagline,
    contactEmail: isLegacyEmailValue(rawContactEmail) ? OFFICIAL_EMAIL : rawContactEmail,
    solutionsEmail: isLegacyEmailValue(rawSolutionsEmail) ? OFFICIAL_EMAIL : rawSolutionsEmail,
    whatsappNumber: isLegacyWhatsappValue(rawWhatsappNumber) ? OFFICIAL_WHATSAPP_NUMBER : rawWhatsappNumber,
    whatsappUrl: isLegacyWhatsappValue(rawWhatsappUrl) ? OFFICIAL_WHATSAPP_URL : rawWhatsappUrl,
    consultationHours: isLegacyConsultationHours(rawConsultationHours)
      ? OFFICIAL_CONSULTATION_HOURS
      : rawConsultationHours,
    primaryCurrency: normalizePrimaryCurrency(rec.primaryCurrency),
    facebookUrl:
      typeof rec.facebookUrl === 'string' && rec.facebookUrl.trim()
        ? rec.facebookUrl.trim()
        : OFFICIAL_FACEBOOK_URL,
    instagramUrl:
      typeof rec.instagramUrl === 'string' && rec.instagramUrl.trim()
        ? rec.instagramUrl.trim()
        : OFFICIAL_INSTAGRAM_URL,
    tiktokUrl:
      typeof rec.tiktokUrl === 'string' && rec.tiktokUrl.trim()
        ? rec.tiktokUrl.trim()
        : OFFICIAL_TIKTOK_URL,
    headerLinks: Array.isArray(rec.headerLinks) ? (rec.headerLinks as SiteSettings['headerLinks']) : DEFAULT_SITE_SETTINGS.headerLinks,
    footerServices: Array.isArray(rec.footerServices) ? (rec.footerServices as SiteSettings['footerServices']) : DEFAULT_SITE_SETTINGS.footerServices,
    footerSolutions: Array.isArray(rec.footerSolutions) ? (rec.footerSolutions as SiteSettings['footerSolutions']) : DEFAULT_SITE_SETTINGS.footerSolutions,
    seoDefaults:
      rec.seoDefaults && typeof rec.seoDefaults === 'object'
        ? (rec.seoDefaults as SiteSettings['seoDefaults'])
        : DEFAULT_SITE_SETTINGS.seoDefaults,
    updatedBy: typeof rec.updatedBy === 'string' && rec.updatedBy ? rec.updatedBy : 'system',
    updatedAt: rec.updatedAt,
  };
}

export async function getPublishedSiteSettings(): Promise<SiteSettings> {
  const path = 'site_settings/public';
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'public'));
    if (snap.exists()) {
      return normalizeSiteSettings(snap.data());
    }
    return DEFAULT_SITE_SETTINGS;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSiteSettings(
  settings: Omit<SiteSettings, 'id' | 'updatedBy' | 'updatedAt'>,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = 'site_settings/public';
  try {
    const payload = {
      id: 'public',
      brandName: settings.brandName,
      tagline: settings.tagline,
      contactEmail: settings.contactEmail.trim() || OFFICIAL_EMAIL,
      solutionsEmail: settings.solutionsEmail.trim() || OFFICIAL_EMAIL,
      whatsappNumber: settings.whatsappNumber.trim() || OFFICIAL_WHATSAPP_NUMBER,
      whatsappUrl: settings.whatsappUrl.trim() || OFFICIAL_WHATSAPP_URL,
      consultationHours: settings.consultationHours.trim() || OFFICIAL_CONSULTATION_HOURS,
      primaryCurrency: PRIMARY_CURRENCY,
      facebookUrl: settings.facebookUrl.trim() || OFFICIAL_FACEBOOK_URL,
      instagramUrl: settings.instagramUrl.trim() || OFFICIAL_INSTAGRAM_URL,
      tiktokUrl: settings.tiktokUrl.trim() || OFFICIAL_TIKTOK_URL,
      headerLinks: settings.headerLinks,
      footerServices: settings.footerServices,
      footerSolutions: settings.footerSolutions,
      seoDefaults: settings.seoDefaults,
      updatedBy: actor.uid,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'site_settings', 'public'), payload);
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Updated site configuration',
      targetType: 'site_settings',
      targetId: 'public',
      targetLabel: settings.brandName,
      details: 'Updated global navigation, contact, branding, or SEO settings.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function sanitizePageDoc(page: CmsPageDocument): CmsPageDocument {
  return {
    ...page,
    seo: {
      ...page.seo,
      ogImage: normalizeStitchUrl(page.seo?.ogImage || ''),
    },
    sections: (page.sections || []).map((sec) => ({
      ...sec,
      imageUrl: sec.imageUrl ? normalizeStitchUrl(sec.imageUrl) : sec.imageUrl,
    })),
  };
}

export async function getPublishedCmsPage(pageId: CmsPageId): Promise<CmsPageDocument> {
  const path = `cms_pages/${pageId}`;
  try {
    const snap = await getDoc(doc(db, 'cms_pages', pageId));
    if (snap.exists()) {
      return sanitizePageDoc(snap.data() as CmsPageDocument);
    }
    return DEFAULT_CMS_PAGES[pageId];
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getDraftCmsPage(pageId: CmsPageId): Promise<CmsPageDocument> {
  const path = `cms_drafts/${pageId}`;
  try {
    const snap = await getDoc(doc(db, 'cms_drafts', pageId));
    if (snap.exists()) {
      return sanitizePageDoc(snap.data() as CmsPageDocument);
    }
    const liveSnap = await getDoc(doc(db, 'cms_pages', pageId));
    if (liveSnap.exists()) {
      return sanitizePageDoc({ ...(liveSnap.data() as CmsPageDocument), status: 'draft' });
    }
    return { ...DEFAULT_CMS_PAGES[pageId], status: 'draft' };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listAllCmsPagesAndDrafts(): Promise<{
  live: Record<string, CmsPageDocument>;
  drafts: Record<string, CmsPageDocument>;
}> {
  try {
    const [liveSnap, draftSnap] = await Promise.all([
      getDocs(query(collection(db, 'cms_pages'), where('status', '==', 'published'))),
      getDocs(collection(db, 'cms_drafts')),
    ]);
    const live: Record<string, CmsPageDocument> = { ...DEFAULT_CMS_PAGES };
    const drafts: Record<string, CmsPageDocument> = {};
    liveSnap.forEach((d) => {
      live[d.id] = sanitizePageDoc(d.data() as CmsPageDocument);
    });
    draftSnap.forEach((d) => {
      drafts[d.id] = sanitizePageDoc(d.data() as CmsPageDocument);
    });
    return { live, drafts };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'cms_pages');
  }
}

export async function saveCmsDraft(
  page: CmsPageDocument,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `cms_drafts/${page.pageId}`;
  try {
    const ref = doc(db, 'cms_drafts', page.pageId);
    const snap = await getDoc(ref);
    const payload = {
      pageId: page.pageId,
      title: page.title.slice(0, 120),
      slug: page.slug.slice(0, 120),
      status: 'draft' as const,
      version: Math.max(1, Number(page.version) || 1),
      sections: page.sections.slice(0, 30),
      seo: page.seo,
      updatedBy: actor.uid,
      updatedByName: actor.name.slice(0, 120),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Saved CMS draft',
      targetType: 'cms_drafts',
      targetId: page.pageId,
      targetLabel: page.title,
      details: `Saved draft revision v${payload.version} with ${payload.sections.length} sections.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishCmsPage(
  page: CmsPageDocument,
  actor: { uid: string; name: string; email: string }
): Promise<number> {
  const nextVersion = Math.max(1, (Number(page.version) || 1) + 1);
  const liveRef = doc(db, 'cms_pages', page.pageId);
  const draftRef = doc(db, 'cms_drafts', page.pageId);
  const path = `cms_pages/${page.pageId}`;
  try {
    const [liveSnap, draftSnap] = await Promise.all([getDoc(liveRef), getDoc(draftRef)]);
    const batch = writeBatch(db);
    const livePayload = {
      pageId: page.pageId,
      title: page.title.slice(0, 120),
      slug: page.slug.slice(0, 120),
      status: 'published' as const,
      version: nextVersion,
      sections: page.sections.slice(0, 30),
      seo: page.seo,
      updatedBy: actor.uid,
      updatedByName: actor.name.slice(0, 120),
      publishedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (liveSnap.exists()) {
      batch.update(liveRef, livePayload);
    } else {
      batch.set(liveRef, livePayload);
    }
    if (draftSnap.exists()) {
      batch.update(draftRef, livePayload);
    } else {
      batch.set(draftRef, livePayload);
    }
    await batch.commit();
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Published page to production',
      targetType: 'cms_pages',
      targetId: page.pageId,
      targetLabel: page.title,
      details: `Published v${nextVersion} to /${page.pageId === 'home' ? '' : page.pageId}.`,
    });
    return nextVersion;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listPublishedProjects(): Promise<PortfolioProject[]> {
  const path = 'projects';
  try {
    const snap = await getDocs(query(collection(db, 'projects'), where('status', '==', 'published')));
    if (snap.empty) return DEFAULT_PROJECTS;
    const items = snap.docs.map((d) => {
      const p = d.data() as PortfolioProject;
      return { ...p, imageUrl: normalizeStitchUrl(p.imageUrl || '') };
    });
    return items.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllProjectsAdmin(): Promise<PortfolioProject[]> {
  const path = 'projects';
  try {
    const snap = await getDocs(collection(db, 'projects'));
    if (snap.empty) return [];
    const items = snap.docs.map((d) => {
      const p = d.data() as PortfolioProject;
      return { ...p, imageUrl: normalizeStitchUrl(p.imageUrl || '') };
    });
    return items.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertProject(
  project: Omit<PortfolioProject, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
  actor: { uid: string; name: string; email: string }
): Promise<string> {
  const id = project.id || makeId('prj');
  const path = `projects/${id}`;
  try {
    const ref = doc(db, 'projects', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        title: project.title,
        slug: project.slug,
        client: project.client,
        category: project.category,
        summary: project.summary,
        description: project.description,
        challenge: project.challenge,
        architecture: project.architecture,
        techStack: project.techStack,
        metrics: project.metrics,
        imageUrl: project.imageUrl,
        liveUrl: project.liveUrl,
        repoUrl: project.repoUrl,
        version: project.version,
        status: project.status,
        featured: project.featured,
        isSample: project.isSample,
        viewsCount: project.viewsCount,
        sortOrder: project.sortOrder,
        updatedAt: serverTimestamp(),
      });
      await recordActivityLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorEmail: actor.email,
        action: 'Updated portfolio project',
        targetType: 'projects',
        targetId: id,
        targetLabel: project.title,
        details: `Updated status to ${project.status}.`,
      });
    } else {
      await setDoc(ref, {
        ...project,
        id,
        viewsCount: project.viewsCount ?? 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await recordActivityLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorEmail: actor.email,
        action: 'Created portfolio project',
        targetType: 'projects',
        targetId: id,
        targetLabel: project.title,
        details: `Created in ${project.status} status (${project.category}).`,
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeProject(
  projectId: string,
  title: string,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Deleted portfolio project',
      targetType: 'projects',
      targetId: projectId,
      targetLabel: title,
      details: 'Removed record from portfolio repository.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listActiveServices(): Promise<ServiceOffering[]> {
  const path = 'services';
  try {
    const snap = await getDocs(query(collection(db, 'services'), where('isActive', '==', true)));
    if (snap.empty) return DEFAULT_SERVICES;
    return snap.docs
      .map((d) => {
        const s = d.data() as ServiceOffering;
        return { ...s, imageUrl: normalizeStitchUrl(s.imageUrl || '') };
      })
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllServicesAdmin(): Promise<ServiceOffering[]> {
  const path = 'services';
  try {
    const snap = await getDocs(collection(db, 'services'));
    if (snap.empty) return [];
    return snap.docs
      .map((d) => {
        const s = d.data() as ServiceOffering;
        return { ...s, imageUrl: normalizeStitchUrl(s.imageUrl || '') };
      })
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertService(
  service: Omit<ServiceOffering, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
  actor: { uid: string; name: string; email: string }
): Promise<string> {
  const id = service.id || makeId('srv');
  const path = `services/${id}`;
  try {
    const ref = doc(db, 'services', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        code: service.code,
        categoryGroup: service.categoryGroup,
        title: service.title,
        badge: service.badge,
        description: service.description,
        techChips: service.techChips,
        highlights: service.highlights,
        imageUrl: service.imageUrl,
        previewType: service.previewType,
        ctaLabel: service.ctaLabel,
        ctaHref: service.ctaHref,
        footerMeta: service.footerMeta,
        isActive: service.isActive,
        sortOrder: service.sortOrder,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...service,
        id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: snap.exists() ? 'Updated service core' : 'Created service core',
      targetType: 'services',
      targetId: id,
      targetLabel: service.title,
      details: `Service active: ${service.isActive}`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeService(
  serviceId: string,
  title: string,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'services', serviceId));
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Deleted service core',
      targetType: 'services',
      targetId: serviceId,
      targetLabel: title,
      details: 'Removed service offering.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listVisibleProducts(): Promise<ProprietaryProduct[]> {
  const path = 'products';
  try {
    const snap = await getDocs(query(collection(db, 'products'), where('isVisible', '==', true)));
    if (snap.empty) return DEFAULT_PRODUCTS;
    return snap.docs
      .map((d) => {
        const p = d.data() as ProprietaryProduct;
        return { ...p, imageUrl: normalizeStitchUrl(p.imageUrl || '') };
      })
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllProductsAdmin(): Promise<ProprietaryProduct[]> {
  const path = 'products';
  try {
    const snap = await getDocs(collection(db, 'products'));
    if (snap.empty) return [];
    return snap.docs
      .map((d) => {
        const p = d.data() as ProprietaryProduct;
        return { ...p, imageUrl: normalizeStitchUrl(p.imageUrl || '') };
      })
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertProduct(
  product: Omit<ProprietaryProduct, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
  actor: { uid: string; name: string; email: string }
): Promise<string> {
  const id = product.id || makeId('prod');
  const path = `products/${id}`;
  try {
    const ref = doc(db, 'products', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        name: product.name,
        tagline: product.tagline,
        badge: product.badge,
        statusCategory: product.statusCategory,
        version: product.version,
        summary: product.summary,
        description: product.description,
        features: product.features,
        techSpecs: product.techSpecs,
        imageUrl: product.imageUrl,
        ctaLabel: product.ctaLabel,
        ctaHref: product.ctaHref,
        previewKind: product.previewKind,
        isVisible: product.isVisible,
        sortOrder: product.sortOrder,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...product,
        id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: snap.exists() ? 'Updated proprietary product' : 'Created proprietary product',
      targetType: 'products',
      targetId: id,
      targetLabel: product.name,
      details: `Stage: ${product.statusCategory} (${product.version})`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeProduct(
  productId: string,
  name: string,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Deleted proprietary product',
      targetType: 'products',
      targetId: productId,
      targetLabel: name,
      details: 'Removed product from Solutions registry.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listVisibleFaqs(): Promise<FaqItem[]> {
  const path = 'faqs';
  try {
    const snap = await getDocs(query(collection(db, 'faqs'), where('isVisible', '==', true)));
    if (snap.empty) return DEFAULT_FAQS;
    return snap.docs
      .map((d) => d.data() as FaqItem)
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitPublicEnquiry(params: {
  enquiry: Omit<
    EnquiryRecord,
    'id' | 'status' | 'priority' | 'attachmentId' | 'attachmentName' | 'attachmentSize' | 'createdAt' | 'updatedAt'
  >;
  attachment?: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    dataUrl: string;
  } | null;
}): Promise<string> {
  const enquiryId = makeId('enq');
  const attachmentId = params.attachment ? makeId('att') : '';
  const path = `enquiries/${enquiryId}`;
  try {
    const batch = writeBatch(db);
    const enqRef = doc(db, 'enquiries', enquiryId);
    const priority: EnquiryPriority =
      params.enquiry.budgetScope === 'LKR 7.5M+' || params.enquiry.timeline === 'Immediately'
        ? 'high'
        : 'medium';

    batch.set(enqRef, {
      id: enquiryId,
      fullName: params.enquiry.fullName,
      workEmail: params.enquiry.workEmail,
      phoneWhatsapp: params.enquiry.phoneWhatsapp,
      company: params.enquiry.company,
      serviceRequired: params.enquiry.serviceRequired,
      budgetScope: params.enquiry.budgetScope,
      timeline: params.enquiry.timeline,
      projectScope: params.enquiry.projectScope,
      attachmentId,
      attachmentName: params.attachment ? params.attachment.fileName.slice(0, 200) : '',
      attachmentSize: params.attachment ? params.attachment.sizeBytes : 0,
      consentAccepted: true,
      status: 'new',
      priority,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (params.attachment && attachmentId) {
      batch.set(doc(db, 'enquiry_attachments', attachmentId), {
        id: attachmentId,
        enquiryId,
        fileName: params.attachment.fileName.slice(0, 200),
        mimeType: params.attachment.mimeType,
        sizeBytes: params.attachment.sizeBytes,
        dataUrl: params.attachment.dataUrl,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return enquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitSandboxRequest(params: {
  fullName: string;
  workEmail: string;
  company: string;
  targetProduct: 'LakNexus SmartOMS' | 'NexiPDF Engine' | 'NexiInvoice';
  useCase: string;
}): Promise<string> {
  const id = makeId('sbx');
  const path = `sandbox_requests/${id}`;
  try {
    await setDoc(doc(db, 'sandbox_requests', id), {
      id,
      fullName: params.fullName,
      workEmail: params.workEmail,
      company: params.company,
      targetProduct: params.targetProduct,
      useCase: params.useCase,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listEnquiriesAdmin(): Promise<EnquiryRecord[]> {
  const path = 'enquiries';
  try {
    const snap = await getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc')));
    return snap.docs.map((d) => {
      const data = d.data() as EnquiryRecord;
      return {
        ...data,
        budgetScope: normalizeBudgetScope(data.budgetScope),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryAdmin(
  enquiryId: string,
  updates: { status: EnquiryStatus; priority: EnquiryPriority },
  label: string,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status: updates.status,
      priority: updates.priority,
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Updated enquiry pipeline state',
      targetType: 'enquiries',
      targetId: enquiryId,
      targetLabel: label,
      details: `Status: ${updates.status} • Priority: ${updates.priority}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiryAdmin(
  enquiry: EnquiryRecord,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `enquiries/${enquiry.id}`;
  try {
    if (enquiry.attachmentId) {
      await deleteDoc(doc(db, 'enquiry_attachments', enquiry.attachmentId));
    }
    const notesSnap = await getDocs(
      query(collection(db, 'enquiry_notes'), where('enquiryId', '==', enquiry.id))
    );
    await Promise.all(notesSnap.docs.map((n) => deleteDoc(doc(db, 'enquiry_notes', n.id))));
    await deleteDoc(doc(db, 'enquiries', enquiry.id));
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Deleted enquiry',
      targetType: 'enquiries',
      targetId: enquiry.id,
      targetLabel: enquiry.fullName,
      details: `Deleted intake brief from ${enquiry.workEmail}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getEnquiryAttachmentAdmin(attachmentId: string): Promise<EnquiryAttachment | null> {
  if (!attachmentId) return null;
  const path = `enquiry_attachments/${attachmentId}`;
  try {
    const snap = await getDoc(doc(db, 'enquiry_attachments', attachmentId));
    return snap.exists() ? (snap.data() as EnquiryAttachment) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listEnquiryNotesAdmin(enquiryId: string): Promise<EnquiryNote[]> {
  const path = 'enquiry_notes';
  try {
    const snap = await getDocs(
      query(collection(db, 'enquiry_notes'), where('enquiryId', '==', enquiryId))
    );
    return snap.docs.map((d) => d.data() as EnquiryNote);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addEnquiryNoteAdmin(
  enquiryId: string,
  content: string,
  actor: { uid: string; name: string; email: string }
): Promise<string> {
  const id = makeId('note');
  const path = `enquiry_notes/${id}`;
  try {
    await setDoc(doc(db, 'enquiry_notes', id), {
      id,
      enquiryId,
      authorUid: actor.uid,
      authorName: actor.name.slice(0, 120),
      content: content.slice(0, 3000),
      createdAt: serverTimestamp(),
    });
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Added enquiry note',
      targetType: 'enquiries',
      targetId: enquiryId,
      targetLabel: enquiryId,
      details: 'Logged confidential engineering triage note.',
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listActivityLogsAdmin(maxCount = 50): Promise<ActivityLog[]> {
  const path = 'activity_logs';
  try {
    const snap = await getDocs(
      query(collection(db, 'activity_logs'), orderBy('createdAt', 'desc'), limit(maxCount))
    );
    return snap.docs.map((d) => d.data() as ActivityLog);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listSandboxRequestsAdmin(): Promise<SandboxRequest[]> {
  const path = 'sandbox_requests';
  try {
    const snap = await getDocs(query(collection(db, 'sandbox_requests'), orderBy('createdAt', 'desc')));
    return snap.docs.map((d) => d.data() as SandboxRequest);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateSandboxRequestStatus(
  id: string,
  status: 'pending' | 'approved' | 'rejected',
  label: string,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `sandbox_requests/${id}`;
  try {
    await updateDoc(doc(db, 'sandbox_requests', id), {
      status,
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: `Sandbox request ${status}`,
      targetType: 'sandbox_requests',
      targetId: id,
      targetLabel: label,
      details: `Marked developer sandbox ticket as ${status}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listMediaAssetsAdmin(): Promise<MediaAsset[]> {
  const path = 'media_assets';
  try {
    const snap = await getDocs(collection(db, 'media_assets'));
    return snap.docs.map((d) => {
      const m = d.data() as MediaAsset;
      return { ...m, url: normalizeStitchUrl(m.url || '') };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addMediaAssetAdmin(
  asset: Omit<MediaAsset, 'id' | 'uploadedBy' | 'createdAt'>,
  actor: { uid: string; name: string; email: string }
): Promise<string> {
  const id = makeId('med');
  const path = `media_assets/${id}`;
  try {
    await setDoc(doc(db, 'media_assets', id), {
      id,
      ...asset,
      uploadedBy: actor.uid,
      createdAt: serverTimestamp(),
    });
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Added media asset',
      targetType: 'media_assets',
      targetId: id,
      targetLabel: asset.name,
      details: `Uploaded asset (${asset.category})`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteMediaAssetAdmin(
  id: string,
  name: string,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `media_assets/${id}`;
  try {
    await deleteDoc(doc(db, 'media_assets', id));
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Deleted media asset',
      targetType: 'media_assets',
      targetId: id,
      targetLabel: name,
      details: 'Removed asset from media library.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listBlogPostsAdmin(): Promise<BlogPost[]> {
  const path = 'blog_posts';
  try {
    const snap = await getDocs(collection(db, 'blog_posts'));
    return snap.docs.map((d) => {
      const p = d.data() as BlogPost;
      return { ...p, coverImage: normalizeStitchUrl(p.coverImage || '') };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertBlogPostAdmin(
  post: Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt' | 'publishedAt'> & { id?: string },
  actor: { uid: string; name: string; email: string }
): Promise<string> {
  const id = post.id || makeId('post');
  const path = `blog_posts/${id}`;
  try {
    const ref = doc(db, 'blog_posts', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        category: post.category,
        coverImage: post.coverImage,
        authorName: post.authorName,
        status: post.status,
        ...(post.status === 'published' ? { publishedAt: serverTimestamp() } : {}),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...post,
        id,
        ...(post.status === 'published' ? { publishedAt: serverTimestamp() } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: snap.exists() ? 'Updated article' : 'Created article',
      targetType: 'blog_posts',
      targetId: id,
      targetLabel: post.title,
      details: `Status: ${post.status}`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listAdminsAndUsers(): Promise<{
  admins: AdminRegistryEntry[];
  users: UserProfile[];
}> {
  try {
    const [adminsSnap, usersSnap] = await Promise.all([
      getDocs(collection(db, 'admins')),
      getDocs(collection(db, 'users')),
    ]);
    return {
      admins: adminsSnap.docs.map((d) => d.data() as AdminRegistryEntry),
      users: usersSnap.docs.map((d) => d.data() as UserProfile),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function listAllFaqsAdmin(): Promise<FaqItem[]> {
  const path = 'faqs';
  try {
    const snap = await getDocs(collection(db, 'faqs'));
    if (snap.empty) return [];
    return snap.docs
      .map((d) => d.data() as FaqItem)
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertFaqAdmin(
  faq: Omit<FaqItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
  actor: { uid: string; name: string; email: string }
): Promise<string> {
  const id = faq.id || makeId('faq');
  const path = `faqs/${id}`;
  try {
    const ref = doc(db, 'faqs', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        numberLabel: faq.numberLabel,
        question: faq.question,
        answer: faq.answer,
        category: faq.category,
        isVisible: faq.isVisible,
        sortOrder: faq.sortOrder,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...faq,
        id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: snap.exists() ? 'Updated protocol FAQ' : 'Created protocol FAQ',
      targetType: 'faqs',
      targetId: id,
      targetLabel: faq.question.slice(0, 100),
      details: `Visible: ${faq.isVisible}`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeFaqAdmin(
  faqId: string,
  label: string,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `faqs/${faqId}`;
  try {
    await deleteDoc(doc(db, 'faqs', faqId));
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Deleted protocol FAQ',
      targetType: 'faqs',
      targetId: faqId,
      targetLabel: label.slice(0, 100),
      details: 'Removed FAQ item from contact protocol directory.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteBlogPostAdmin(
  postId: string,
  title: string,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `blog_posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'blog_posts', postId));
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Deleted article',
      targetType: 'blog_posts',
      targetId: postId,
      targetLabel: title,
      details: 'Removed technical article from repository.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteSandboxRequestAdmin(
  id: string,
  label: string,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `sandbox_requests/${id}`;
  try {
    await deleteDoc(doc(db, 'sandbox_requests', id));
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Deleted sandbox request',
      targetType: 'sandbox_requests',
      targetId: id,
      targetLabel: label,
      details: 'Removed sandbox access request.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertAdminRegistryEntry(
  entry: {
    uid: string;
    email: string;
    displayName: string;
    role: 'super_admin' | 'admin' | 'editor';
  },
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `admins/${entry.uid}`;
  try {
    const ref = doc(db, 'admins', entry.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        email: entry.email,
        displayName: entry.displayName,
        role: entry.role,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: entry.uid,
        email: entry.email,
        displayName: entry.displayName,
        role: entry.role,
        addedBy: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: snap.exists() ? 'Updated admin role' : 'Registered admin operator',
      targetType: 'admins',
      targetId: entry.uid,
      targetLabel: entry.email,
      details: `Assigned RBAC role: ${entry.role}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeAdminRegistryEntry(
  uid: string,
  email: string,
  actor: { uid: string; name: string; email: string }
): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
    await recordActivityLog({
      actorUid: actor.uid,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'Revoked admin operator',
      targetType: 'admins',
      targetId: uid,
      targetLabel: email,
      details: 'Removed operator from /admins registry.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

let seedStarted = false;

export async function ensureInitialCmsSeed(actor: {
  uid: string;
  name: string;
  email: string;
}): Promise<void> {
  if (seedStarted) return;
  seedStarted = true;
  try {
    const [homeSnap, settingsSnap, projectsSnap, servicesSnap, productsSnap, faqsSnap] =
      await Promise.all([
        getDoc(doc(db, 'cms_pages', 'home')),
        getDoc(doc(db, 'site_settings', 'public')),
        getDocs(query(collection(db, 'projects'), limit(1))),
        getDocs(query(collection(db, 'services'), limit(1))),
        getDocs(query(collection(db, 'products'), limit(1))),
        getDocs(query(collection(db, 'faqs'), limit(1))),
      ]);

    const batch = writeBatch(db);
    let mutations = 0;

    if (!settingsSnap.exists()) {
      batch.set(doc(db, 'site_settings', 'public'), {
        ...DEFAULT_SITE_SETTINGS,
        updatedBy: actor.uid,
        updatedAt: serverTimestamp(),
      });
      mutations++;
    } else {
      const existingData = settingsSnap.data() as Record<string, unknown>;
      const hasLegacyFields =
        'githubUrl' in existingData ||
        'linkedinUrl' in existingData ||
        'twitterUrl' in existingData ||
        'discordUrl' in existingData ||
        isLegacyWhatsappValue(existingData.whatsappNumber) ||
        isLegacyWhatsappValue(existingData.whatsappUrl) ||
        isLegacyEmailValue(existingData.contactEmail) ||
        isLegacyEmailValue(existingData.solutionsEmail) ||
        isLegacyConsultationHours(existingData.consultationHours) ||
        !(typeof existingData.facebookUrl === 'string' && existingData.facebookUrl.trim()) ||
        !(typeof existingData.instagramUrl === 'string' && existingData.instagramUrl.trim()) ||
        !(typeof existingData.tiktokUrl === 'string' && existingData.tiktokUrl.trim()) ||
        existingData.primaryCurrency !== PRIMARY_CURRENCY;
      if (hasLegacyFields) {
        const normalized = normalizeSiteSettings(existingData);
        batch.set(doc(db, 'site_settings', 'public'), {
          ...normalized,
          updatedBy: actor.uid,
          updatedAt: serverTimestamp(),
        });
        mutations++;
      }
    }

    if (!homeSnap.exists()) {
      for (const page of Object.values(DEFAULT_CMS_PAGES)) {
        const payload = {
          pageId: page.pageId,
          title: page.title,
          slug: page.slug,
          status: 'published' as const,
          version: page.version,
          sections: page.sections,
          seo: page.seo,
          updatedBy: actor.uid,
          updatedByName: actor.name,
          publishedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        batch.set(doc(db, 'cms_pages', page.pageId), payload);
        batch.set(doc(db, 'cms_drafts', page.pageId), payload);
        mutations++;
      }
    }

    if (projectsSnap.empty) {
      for (const project of DEFAULT_PROJECTS) {
        batch.set(doc(db, 'projects', project.id), {
          ...project,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        mutations++;
      }
    }

    if (servicesSnap.empty) {
      for (const srv of DEFAULT_SERVICES) {
        batch.set(doc(db, 'services', srv.id), {
          ...srv,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        mutations++;
      }
    }

    if (productsSnap.empty) {
      for (const prod of DEFAULT_PRODUCTS) {
        batch.set(doc(db, 'products', prod.id), {
          ...prod,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        mutations++;
      }
    }

    if (faqsSnap.empty) {
      for (const faq of DEFAULT_FAQS) {
        batch.set(doc(db, 'faqs', faq.id), {
          ...faq,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        mutations++;
      }
      for (const asset of DEFAULT_MEDIA_ASSETS) {
        batch.set(doc(db, 'media_assets', asset.id), {
          ...asset,
          uploadedBy: actor.uid,
          createdAt: serverTimestamp(),
        });
        mutations++;
      }
      for (const post of DEFAULT_BLOG_POSTS) {
        batch.set(doc(db, 'blog_posts', post.id), {
          ...post,
          publishedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        mutations++;
      }
    }

    if (mutations > 0) {
      await batch.commit();
      await recordActivityLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorEmail: actor.email,
        action: 'Initialized CMS repository',
        targetType: 'system',
        targetId: 'bootstrap',
        targetLabel: 'LakNexus Default Seed',
        details: `Seeded ${mutations} baseline CMS documents into Firestore.`,
      });
    }
  } catch (error) {
    seedStarted = false;
    handleFirestoreError(error, OperationType.WRITE, 'cms_bootstrap');
  }
}
