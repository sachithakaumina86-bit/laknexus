export type AdminRole = 'super_admin' | 'admin' | 'editor' | 'viewer';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
  role: AdminRole;
  status: 'active' | 'suspended';
  createdAt?: unknown;
  updatedAt?: unknown;
  lastLoginAt?: unknown;
}

export interface AdminRegistryEntry {
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'admin' | 'editor';
  addedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type CmsSectionType =
  | 'hero'
  | 'marquee'
  | 'about_preview'
  | 'services_grid'
  | 'advantages_grid'
  | 'pipeline_steps'
  | 'featured_projects'
  | 'products_suite'
  | 'tech_stack'
  | 'cta_banner'
  | 'rich_text';

export interface CmsSectionItem {
  id: string;
  title?: string;
  subtitle?: string;
  description?: string;
  badge?: string;
  icon?: string;
  href?: string;
  linkLabel?: string;
  tagList?: string[];
  code?: string;
  meta?: string;
}

export interface CmsSection {
  id: string;
  type: CmsSectionType;
  label: string;
  anchorId: string;
  visible: boolean;
  paddingSize: 'compact' | 'standard' | 'spacious';
  eyebrow?: string;
  badgeText?: string;
  headline: string;
  highlightText?: string;
  subheadline: string;
  bodyText?: string;
  primaryCtaLabel?: string;
  primaryCtaUrl?: string;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
  imageUrl?: string;
  customClass?: string;
  meshPreset?: 'faceted_crystal' | 'orbital_cube' | 'neural_lattice';
  glowIntensity?: number;
  particlesEnabled?: boolean;
  parallaxEnabled?: boolean;
  stats?: { value: string; label: string; sublabel?: string }[];
  items?: CmsSectionItem[];
}

export interface CmsSeoMeta {
  metaTitle: string;
  metaDescription: string;
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
}

export type CmsPageId = 'home' | 'about' | 'services' | 'solutions' | 'projects' | 'contact';

export interface CmsPageDocument {
  pageId: CmsPageId;
  title: string;
  slug: string;
  status: 'draft' | 'published';
  version: number;
  sections: CmsSection[];
  seo: CmsSeoMeta;
  updatedBy: string;
  updatedByName: string;
  publishedAt?: unknown;
  updatedAt?: unknown;
}

export type ProjectCategory =
  | 'Web Applications'
  | 'Enterprise Software'
  | 'Mobile'
  | 'AI & Automation'
  | 'Enterprise SaaS'
  | 'Logistics'
  | 'Fintech';

export interface PortfolioProject {
  id: string;
  title: string;
  slug: string;
  client: string;
  category: ProjectCategory;
  summary: string;
  description: string;
  challenge: string;
  architecture: string;
  techStack: string[];
  metrics: { label: string; value: string }[];
  imageUrl: string;
  liveUrl: string;
  repoUrl: string;
  version: string;
  status: 'published' | 'draft' | 'archived';
  featured: boolean;
  isSample: boolean;
  viewsCount: number;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceOffering {
  id: string;
  code: string;
  categoryGroup: 'Web Engineering' | 'Enterprise Software' | 'Mobile' | 'Cloud & AI';
  title: string;
  badge: string;
  description: string;
  techChips: string[];
  highlights: { title: string; detail: string }[];
  imageUrl: string;
  previewType: 'image' | 'telemetry_bar' | 'erp_panel';
  ctaLabel: string;
  ctaHref: string;
  footerMeta: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ProductStatusCategory = 'Live Platforms' | 'Beta Release' | 'In Development' | 'Concepts';

export interface ProprietaryProduct {
  id: string;
  name: string;
  tagline: string;
  badge: string;
  statusCategory: ProductStatusCategory;
  version: string;
  summary: string;
  description: string;
  features: string[];
  techSpecs: { label: string; value: string }[];
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
  previewKind: 'smartoms' | 'nexipdf' | 'nexiinvoice' | 'custom';
  isVisible: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BudgetScope =
  | 'LKR 900k – 1.5M'
  | 'LKR 1.5M – 3M'
  | 'LKR 3M – 7.5M'
  | 'LKR 7.5M+';
export type TimelineHorizon = 'Immediately' | '1–2 Months' | '3–6 Months' | 'Flexible';
export type EnquiryStatus = 'new' | 'in_review' | 'converted' | 'archived';
export type EnquiryPriority = 'low' | 'medium' | 'high' | 'critical';

export interface EnquiryRecord {
  id: string;
  fullName: string;
  workEmail: string;
  phoneWhatsapp: string;
  company: string;
  serviceRequired: string;
  budgetScope: BudgetScope;
  timeline: TimelineHorizon;
  projectScope: string;
  attachmentId: string;
  attachmentName: string;
  attachmentSize: number;
  consentAccepted: boolean;
  status: EnquiryStatus;
  priority: EnquiryPriority;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnquiryAttachment {
  id: string;
  enquiryId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  createdAt?: unknown;
}

export interface EnquiryNote {
  id: string;
  enquiryId: string;
  authorUid: string;
  authorName: string;
  content: string;
  createdAt?: unknown;
}

export interface SandboxRequest {
  id: string;
  fullName: string;
  workEmail: string;
  company: string;
  targetProduct: 'LakNexus SmartOMS' | 'NexiPDF Engine' | 'NexiInvoice';
  useCase: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaqItem {
  id: string;
  numberLabel: string;
  question: string;
  answer: string;
  category: string;
  isVisible: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface SiteSettings {
  id: string;
  brandName: string;
  tagline: string;
  contactEmail: string;
  solutionsEmail: string;
  whatsappNumber: string;
  whatsappUrl: string;
  consultationHours: string;
  primaryCurrency: 'LKR';
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  headerLinks: NavLinkItem[];
  footerServices: NavLinkItem[];
  footerSolutions: NavLinkItem[];
  seoDefaults: CmsSeoMeta;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorName: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  targetLabel: string;
  details: string;
  createdAt?: unknown;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  category: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  createdAt?: unknown;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage: string;
  authorName: string;
  status: 'published' | 'draft';
  publishedAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}
