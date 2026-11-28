import { z } from 'zod';

export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const SLUG_REGEX = /^[a-z0-9-]+$/;

export const ALLOWED_ATTACHMENT_MIMES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const PRIMARY_CURRENCY = 'LKR' as const;
export const BUDGET_SCOPES = [
  'LKR 900k – 1.5M',
  'LKR 1.5M – 3M',
  'LKR 3M – 7.5M',
  'LKR 7.5M+',
] as const;
export const TIMELINE_HORIZONS = ['Immediately', '1–2 Months', '3–6 Months', 'Flexible'] as const;

export const LEGACY_USD_TO_LKR_BUDGET_MAP: Record<string, (typeof BUDGET_SCOPES)[number]> = {
  '$3k – $5k': 'LKR 900k – 1.5M',
  '$5k – $10k': 'LKR 1.5M – 3M',
  '$10k – $25k': 'LKR 3M – 7.5M',
  '$25k+': 'LKR 7.5M+',
};

export function normalizePrimaryCurrency(value: unknown): typeof PRIMARY_CURRENCY {
  if (typeof value === 'string' && value.trim().toUpperCase() === 'LKR') {
    return PRIMARY_CURRENCY;
  }
  return PRIMARY_CURRENCY;
}

export function normalizeBudgetScope(value: unknown): (typeof BUDGET_SCOPES)[number] {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if ((BUDGET_SCOPES as readonly string[]).includes(trimmed)) {
      return trimmed as (typeof BUDGET_SCOPES)[number];
    }
    if (trimmed in LEGACY_USD_TO_LKR_BUDGET_MAP) {
      return LEGACY_USD_TO_LKR_BUDGET_MAP[trimmed];
    }
  }
  return 'LKR 1.5M – 3M';
}

export const PROJECT_CATEGORIES = [
  'Web Applications',
  'Enterprise Software',
  'Mobile',
  'AI & Automation',
  'Enterprise SaaS',
  'Logistics',
  'Fintech',
] as const;

export const enquiryInputSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  workEmail: z.string().trim().email('Valid work email is required').max(254),
  phoneWhatsapp: z.string().trim().max(40).default(''),
  company: z.string().trim().max(160).default(''),
  serviceRequired: z.string().trim().min(2, 'Please select a service specialization').max(120),
  budgetScope: z.enum(BUDGET_SCOPES),
  timeline: z.enum(TIMELINE_HORIZONS),
  projectScope: z
    .string()
    .trim()
    .min(10, 'Please describe your technical objectives (at least 10 characters)')
    .max(6000),
  consentAccepted: z.literal(true, {
    error: 'Privacy & NDA safeguard acceptance is required',
  }),
});

export const sandboxRequestInputSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  workEmail: z.string().trim().email('Valid work email is required').max(254),
  company: z.string().trim().max(160).default(''),
  targetProduct: z.enum(['LakNexus SmartOMS', 'NexiPDF Engine', 'NexiInvoice']),
  useCase: z.string().trim().min(10, 'Describe your sandbox integration use case').max(2000),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(SLUG_REGEX, 'Slug must use lowercase letters, numbers, and hyphens'),
  client: z.string().trim().min(1, 'Client or label is required').max(120),
  category: z.enum(PROJECT_CATEGORIES),
  summary: z.string().trim().min(1, 'Summary is required').max(500),
  description: z.string().trim().max(8000).default(''),
  challenge: z.string().trim().max(3000).default(''),
  architecture: z.string().trim().max(3000).default(''),
  techStack: z.array(z.string().trim().min(1).max(48)).max(12).default([]),
  metrics: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(60),
      })
    )
    .max(6)
    .default([]),
  imageUrl: z.string().trim().max(900000).default(''),
  liveUrl: z.string().trim().max(500).default(''),
  repoUrl: z.string().trim().max(500).default(''),
  version: z.string().trim().max(40).default('v1.0.0'),
  status: z.enum(['published', 'draft', 'archived']),
  featured: z.boolean().default(false),
  isSample: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(1),
});

export const serviceInputSchema = z.object({
  code: z.string().trim().min(1).max(80),
  categoryGroup: z.enum(['Web Engineering', 'Enterprise Software', 'Mobile', 'Cloud & AI']),
  title: z.string().trim().min(2).max(140),
  badge: z.string().trim().max(80).default(''),
  description: z.string().trim().min(1).max(1200),
  techChips: z.array(z.string().trim().min(1).max(50)).max(10).default([]),
  highlights: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        detail: z.string().trim().min(1).max(200),
      })
    )
    .max(6)
    .default([]),
  imageUrl: z.string().trim().max(900000).default(''),
  previewType: z.enum(['image', 'telemetry_bar', 'erp_panel']).default('image'),
  ctaLabel: z.string().trim().max(80).default('Explore Capability'),
  ctaHref: z.string().trim().max(300).default('/contact'),
  footerMeta: z.string().trim().max(120).default(''),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(1),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(180).default(''),
  badge: z.string().trim().max(60).default(''),
  statusCategory: z.enum(['Live Platforms', 'Beta Release', 'In Development', 'Concepts']),
  version: z.string().trim().max(40).default('v1.0'),
  summary: z.string().trim().min(1).max(500),
  description: z.string().trim().max(2500).default(''),
  features: z.array(z.string().trim().min(1).max(140)).max(10).default([]),
  techSpecs: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(100),
      })
    )
    .max(8)
    .default([]),
  imageUrl: z.string().trim().max(900000).default(''),
  ctaLabel: z.string().trim().max(80).default('Request Sandbox Access'),
  ctaHref: z.string().trim().max(300).default('#sandbox'),
  previewKind: z.enum(['smartoms', 'nexipdf', 'nexiinvoice', 'custom']).default('custom'),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(1),
});

export const faqInputSchema = z.object({
  numberLabel: z.string().trim().min(1).max(16),
  question: z.string().trim().min(4).max(240),
  answer: z.string().trim().min(4).max(1200),
  category: z.string().trim().max(80).default('Protocol'),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(1),
});

export function inferCanonicalMimeType(file: File): string {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.docx'))
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (lower.endsWith('.zip')) return 'application/zip';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return file.type || '';
}

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 150);
  return cleaned.length >= 2 ? cleaned : `item-${Date.now()}`;
}
