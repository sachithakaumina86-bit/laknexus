'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  CheckCircle2,
  Clock,
  Facebook,
  FileCheck2,
  Globe,
  Instagram,
  Lock,
  MessageCircle,
  MessageSquare,
  Music2,
  Paperclip,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import {
  getDraftCmsPage,
  getPublishedCmsPage,
  listVisibleFaqs,
  submitPublicEnquiry,
} from '@/lib/firestore-data';
import { MAX_ATTACHMENT_BYTES } from '@/lib/firebase';
import {
  ALLOWED_ATTACHMENT_MIMES,
  BUDGET_SCOPES,
  enquiryInputSchema,
  inferCanonicalMimeType,
  TIMELINE_HORIZONS,
} from '@/lib/schemas';
import {
  DEFAULT_CMS_PAGES,
  DEFAULT_FAQS,
  OFFICIAL_CONSULTATION_HOURS,
  OFFICIAL_EMAIL,
  OFFICIAL_FACEBOOK_URL,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_TIKTOK_URL,
  OFFICIAL_WHATSAPP_NUMBER,
  OFFICIAL_WHATSAPP_URL,
} from '@/lib/seed-data';
import type { BudgetScope, CmsPageDocument, FaqItem, TimelineHorizon } from '@/lib/types';

const SERVICE_OPTIONS = [
  'Web Architecture & Front-End Systems',
  'Custom Mission-Critical Software',
  'High-Scale Enterprise Web Applications',
  'Cross-Platform Mobile Applications',
  'Business Management Systems (ERP/OMS)',
  'Applied AI & LLM Pipeline Integration',
];

export default function ContactPage() {
  const { authReady, isAdmin, siteSettings, showToast } = useFirebase();
  const [pageDoc, setPageDoc] = useState<CmsPageDocument>(DEFAULT_CMS_PAGES.contact);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);

  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [company, setCompany] = useState('');
  const [serviceRequired, setServiceRequired] = useState(SERVICE_OPTIONS[0]);
  const [budgetScope, setBudgetScope] = useState<BudgetScope>('LKR 1.5M – 3M');
  const [timeline, setTimeline] = useState<TimelineHorizon>('1–2 Months');
  const [projectScope, setProjectScope] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [attachment, setAttachment] = useState<{
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    dataUrl: string;
  } | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedEnquiryId, setSubmittedEnquiryId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const preService = sp.get('service');
    if (!preService) return;
    const match = SERVICE_OPTIONS.find((opt) =>
      opt.toLowerCase().includes(preService.toLowerCase())
    );
    if (!match) return;
    const timer = window.setTimeout(() => {
      setServiceRequired(match);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const wantsDraft =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('preview') === 'draft';
    let active = true;
    (async () => {
      try {
        const [cms, faqList] = await Promise.all([
          wantsDraft && authReady && isAdmin
            ? getDraftCmsPage('contact')
            : getPublishedCmsPage('contact'),
          listVisibleFaqs(),
        ]);
        if (active) {
          setPageDoc(cms);
          setFaqs(faqList);
        }
      } catch {
        // Keep defaults
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  const hero =
    pageDoc.sections.find((s) => s.id === 'cnt-hero') || DEFAULT_CMS_PAGES.contact.sections[0];

  function handleFileSelection(file: File | null | undefined) {
    if (!file) return;
    setFormError(null);
    const mime = inferCanonicalMimeType(file);
    if (!ALLOWED_ATTACHMENT_MIMES.includes(mime as (typeof ALLOWED_ATTACHMENT_MIMES)[number])) {
      setFormError('Unsupported file format. Please upload PDF, DOCX, ZIP, PNG, JPG, or WEBP.');
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setFormError(
        `Attachment exceeds the 650 KB portal upload cap (${Math.round(file.size / 1024)} KB selected). Compress the brief or share a summary in the scope field.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result || result.length > 940000) {
        setFormError('Encoded file payload exceeds safe storage size. Please upload a smaller brief.');
        return;
      }
      setAttachment({
        fileName: file.name,
        mimeType: mime,
        sizeBytes: file.size,
        dataUrl: result,
      });
    };
    reader.onerror = () => {
      setFormError('Failed to read selected file.');
    };
    reader.readAsDataURL(file);
  }

  function handleStepOneNext() {
    setFormError(null);
    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    setStep(2);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = enquiryInputSchema.safeParse({
      fullName,
      workEmail,
      phoneWhatsapp,
      company,
      serviceRequired,
      budgetScope,
      timeline,
      projectScope,
      consentAccepted,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Please complete all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitPublicEnquiry({
        enquiry: {
          fullName: parsed.data.fullName,
          workEmail: parsed.data.workEmail,
          phoneWhatsapp: parsed.data.phoneWhatsapp,
          company: parsed.data.company,
          serviceRequired: parsed.data.serviceRequired,
          budgetScope: parsed.data.budgetScope,
          timeline: parsed.data.timeline,
          projectScope: parsed.data.projectScope,
          consentAccepted: true,
        },
        attachment,
      });

      setSubmittedEnquiryId(id);
      setFullName('');
      setWorkEmail('');
      setPhoneWhatsapp('');
      setCompany('');
      setProjectScope('');
      setAttachment(null);
      setConsentAccepted(false);
      setStep(1);
      showToast('Project enquiry dispatched to LakNexus Solutions Team.', 'success');
    } catch {
      setFormError('Unable to submit your enquiry right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <PublicHeader />

      <main className="flex-1 pt-20">
        {/* Hero Header */}
        <section className="relative pt-16 pb-10 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 left-1/3 w-[440px] h-[440px] rounded-full blur-[130px] bg-primary-container/25"
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 relative z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant/30 font-code text-xs text-primary">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              {hero.eyebrow || 'Direct Engineering Channel'}
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.08] tracking-tight">
              {hero.headline}{' '}
              <span className="bg-gradient-to-r from-primary via-tertiary to-secondary bg-clip-text text-transparent">
                {hero.highlightText}
              </span>
            </h1>
            <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl leading-relaxed">
              {hero.subheadline}
            </p>
          </div>
        </section>

        {/* Main 2-Column Discovery Grid */}
        <section id="discovery-form" className="pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Engineering Comm-Hub */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-code text-[11px] uppercase tracking-wider text-primary">
                    LakNexus HQ Comm-Hub
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container font-code text-[10px] text-on-surface-variant border border-outline-variant/25">
                    DIRECT CHANNEL
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-on-surface">
                  High-velocity architecture for ambitious engineering leaders.
                </h2>
              </div>

              <a
                href={`mailto:${siteSettings.contactEmail || OFFICIAL_EMAIL}`}
                className="block rounded-2xl bg-surface-container-low hover:border-primary/50 border border-outline-variant/25 p-5 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-primary shrink-0">
                    <AtSign className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-code text-[11px] uppercase tracking-wider text-outline">
                      Official Inquiry Email
                    </p>
                    <p className="font-bold text-base text-on-surface mt-0.5">
                      {siteSettings.contactEmail || OFFICIAL_EMAIL}
                    </p>
                    <p className="text-xs text-on-surface-variant mt-1">
                      Verified Solutions Router • Direct engineering review
                    </p>
                  </div>
                </div>
              </a>

              <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-container/25 flex items-center justify-center text-primary shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-sm text-on-surface">
                      Fast-Track Engineering Desk
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Direct peer-to-peer consultation •{' '}
                      <span className="font-code text-primary">
                        {siteSettings.whatsappNumber || OFFICIAL_WHATSAPP_NUMBER}
                      </span>
                    </p>
                  </div>
                </div>
                <a
                  href={siteSettings.whatsappUrl || OFFICIAL_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm hover:opacity-95 transition-opacity"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>
                    Chat on WhatsApp ({siteSettings.whatsappNumber || OFFICIAL_WHATSAPP_NUMBER})
                  </span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 space-y-1">
                  <p className="font-code text-[11px] uppercase text-primary flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Consultation
                  </p>
                  <p className="font-bold text-sm text-on-surface">Monday – Sunday</p>
                  <p className="text-xs text-on-surface-variant">
                    {siteSettings.consultationHours || OFFICIAL_CONSULTATION_HOURS}
                  </p>
                </div>
                <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 space-y-1">
                  <p className="font-code text-[11px] uppercase text-primary flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" />
                    Cloud-First
                  </p>
                  <p className="font-bold text-sm text-on-surface">Global Scope</p>
                  <p className="text-xs text-on-surface-variant">Remote distributed delivery</p>
                </div>
              </div>

              <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-code text-[11px] uppercase tracking-wider text-outline">
                    Official Social Channels
                  </span>
                  <span className="font-code text-[11px] text-primary">CHANNELS</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    {
                      label: 'Facebook',
                      sub: 'Official page',
                      href: siteSettings.facebookUrl || OFFICIAL_FACEBOOK_URL,
                      icon: <Facebook className="w-4 h-4 text-primary shrink-0" />,
                    },
                    {
                      label: 'Instagram',
                      sub: 'Studio updates',
                      href: siteSettings.instagramUrl || OFFICIAL_INSTAGRAM_URL,
                      icon: <Instagram className="w-4 h-4 text-primary shrink-0" />,
                    },
                    {
                      label: 'TikTok',
                      sub: 'Engineering reels',
                      href: siteSettings.tiktokUrl || OFFICIAL_TIKTOK_URL,
                      icon: <Music2 className="w-4 h-4 text-primary shrink-0" />,
                    },
                  ].map((ch) => {
                    const isConfigured = Boolean(ch.href && /^https?:\/\//i.test(ch.href.trim()));
                    return isConfigured ? (
                      <a
                        key={ch.label}
                        href={ch.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/20 p-3 flex items-start gap-2.5 transition-colors"
                      >
                        {ch.icon}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-on-surface">{ch.label}</p>
                          <p className="text-[11px] text-outline truncate">{ch.sub}</p>
                        </div>
                      </a>
                    ) : (
                      <div
                        key={ch.label}
                        aria-label={`${ch.label} pending configuration`}
                        className="rounded-xl bg-surface-container/60 border border-outline-variant/20 p-3 flex items-start gap-2.5"
                      >
                        {ch.icon}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-on-surface">{ch.label}</p>
                          <p className="text-[11px] text-outline truncate">Pending setup</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-primary-container/25 text-primary flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-sm text-on-surface">
                    Strict NDA Safeguards
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                    All project specifications, architecture schemas, and inquiries are treated as
                    strictly confidential.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 space-y-3">
                <p className="font-code text-[11px] uppercase tracking-wider text-outline">
                  LakNexus Cloud Pipeline
                </p>
                <svg viewBox="0 0 360 70" className="w-full h-16">
                  <path
                    d="M 20 50 Q 100 15, 180 35 T 340 25"
                    fill="none"
                    stroke="#762bee"
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />
                  <circle cx="20" cy="50" r="5" fill="#d2bbff" />
                  <circle cx="180" cy="35" r="5" fill="#8504e3" />
                  <circle cx="340" cy="25" r="5" fill="#f1afff" />
                  <text x="12" y="66" fill="#958da1" fontSize="10">Ingest</text>
                  <text x="155" y="54" fill="#958da1" fontSize="10">Synthesize</text>
                  <text x="310" y="45" fill="#958da1" fontSize="10">Deliver</text>
                </svg>
              </div>
            </div>

            {/* Right Interactive 2-Step Project Discovery Intake */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-surface-container-low border border-outline-variant/30 p-6 sm:p-8 space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-outline-variant/20 pb-5">
                  <div>
                    <p className="font-code text-xs uppercase tracking-wider text-primary">
                      Project Discovery Intake
                    </p>
                    <h2 className="font-display text-2xl font-bold text-on-surface mt-1">
                      Tell us about your technical roadmap
                    </h2>
                    <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                      Complete this interactive brief so we can pair you with the appropriate
                      enterprise solutions architect.
                    </p>
                  </div>
                  <span className="font-code text-xs text-primary shrink-0 px-3 py-1 rounded-full bg-surface-container border border-outline-variant/25">
                    Step 0{step} of 02
                  </span>
                </div>

                {submittedEnquiryId && (
                  <div className="rounded-2xl bg-primary-container/20 border border-primary/40 p-5 flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-display font-bold text-base text-on-surface">
                        Project Enquiry Dispatched
                      </p>
                      <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                        Brief ID <span className="font-code text-primary">{submittedEnquiryId}</span>{' '}
                        has been securely recorded. Our solutions engineering team will review your
                        technical specifications and follow up promptly.
                      </p>
                    </div>
                  </div>
                )}

                {formError && (
                  <div className="rounded-xl bg-error-container/40 border border-error/40 px-4 py-3 text-xs text-error">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  {step === 1 ? (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="space-y-1.5 text-xs">
                          <span className="font-medium text-on-surface-variant">
                            Full Name <span className="text-primary">*</span>
                          </span>
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Alex Henderson"
                            className="w-full rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                          />
                        </label>
                        <label className="space-y-1.5 text-xs">
                          <span className="font-medium text-on-surface-variant">
                            Work Email <span className="text-primary">*</span>
                          </span>
                          <input
                            type="email"
                            required
                            value={workEmail}
                            onChange={(e) => setWorkEmail(e.target.value)}
                            placeholder="alex@enterprise.com"
                            className="w-full rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="space-y-1.5 text-xs">
                          <span className="font-medium text-on-surface-variant">
                            Phone Number / WhatsApp
                          </span>
                          <input
                            type="text"
                            value={phoneWhatsapp}
                            onChange={(e) => setPhoneWhatsapp(e.target.value)}
                            placeholder={OFFICIAL_WHATSAPP_NUMBER}
                            className="w-full rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                          />
                        </label>
                        <label className="space-y-1.5 text-xs">
                          <span className="font-medium text-on-surface-variant">
                            Company / Organization
                          </span>
                          <input
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="Acme Systems Corp"
                            className="w-full rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1.5 text-xs">
                        <span className="font-medium text-on-surface-variant">
                          Primary Service Required <span className="text-primary">*</span>
                        </span>
                        <select
                          value={serviceRequired}
                          onChange={(e) => setServiceRequired(e.target.value)}
                          className="w-full rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                        >
                          {SERVICE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-on-surface-variant">
                            Project Budget Scope ({siteSettings.primaryCurrency || 'LKR'})
                          </span>
                          <span className="text-outline">Select target tier</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {BUDGET_SCOPES.map((tier) => (
                            <button
                              key={tier}
                              type="button"
                              onClick={() => setBudgetScope(tier)}
                              className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                                budgetScope === tier
                                  ? 'bg-primary-container text-on-primary-container border-primary'
                                  : 'bg-surface-container text-on-surface-variant border-outline-variant/25 hover:border-outline-variant/60'
                              }`}
                            >
                              {tier}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-on-surface-variant">
                            Target Deployment Horizon
                          </span>
                          <span className="text-outline">Expected delivery timeframe</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {TIMELINE_HORIZONS.map((horizon) => (
                            <button
                              key={horizon}
                              type="button"
                              onClick={() => setTimeline(horizon)}
                              className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                                timeline === horizon
                                  ? 'bg-primary-container text-on-primary-container border-primary'
                                  : 'bg-surface-container text-on-surface-variant border-outline-variant/25 hover:border-outline-variant/60'
                              }`}
                            >
                              {horizon}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="button"
                          onClick={handleStepOneNext}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm"
                        >
                          <span>Continue to Technical Brief</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <label className="block space-y-1.5 text-xs">
                        <span className="font-medium text-on-surface-variant">
                          Detailed Project Scope &amp; Technical Objectives{' '}
                          <span className="text-primary">*</span>
                        </span>
                        <textarea
                          required
                          rows={5}
                          value={projectScope}
                          onChange={(e) => setProjectScope(e.target.value)}
                          placeholder="Describe your objectives, current architecture bottlenecks, desired outcomes, tech stack preferences, and integration touchpoints..."
                          className="w-full rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                        />
                      </label>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-on-surface-variant">
                            Specification Documents &amp; Briefs
                          </span>
                          <span className="text-outline">Optional • Max 650 KB</span>
                        </div>

                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragActive(true);
                          }}
                          onDragLeave={() => setDragActive(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setDragActive(false);
                            handleFileSelection(e.dataTransfer.files?.[0]);
                          }}
                          className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                            dragActive
                              ? 'border-primary bg-primary-container/15'
                              : 'border-outline-variant/40 bg-surface-container/60 hover:border-primary/50'
                          }`}
                        >
                          {attachment ? (
                            <div className="flex items-center justify-between gap-4 text-left">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-primary-container/25 text-primary flex items-center justify-center shrink-0">
                                  <FileCheck2 className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-on-surface truncate">
                                    {attachment.fileName}
                                  </p>
                                  <p className="font-code text-xs text-outline">
                                    {Math.round(attachment.sizeBytes / 1024)} KB • Ready for secure
                                    attachment
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setAttachment(null)}
                                className="p-2 rounded-lg text-error hover:bg-error-container/30"
                                aria-label="Remove attachment"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <label className="cursor-pointer block space-y-2">
                              <UploadCloud className="w-8 h-8 text-primary mx-auto" />
                              <p className="text-sm font-medium text-on-surface">
                                Click to upload or drag &amp; drop
                              </p>
                              <p className="text-xs text-outline">
                                PDF, DOCX, ZIP, PNG, JPG, or WEBP up to 650 KB
                              </p>
                              <input
                                type="file"
                                accept=".pdf,.docx,.zip,.png,.jpg,.jpeg,.webp"
                                className="sr-only"
                                onChange={(e) => handleFileSelection(e.target.files?.[0])}
                              />
                            </label>
                          )}
                        </div>
                      </div>

                      <label className="flex items-start gap-3 text-xs text-on-surface-variant cursor-pointer">
                        <input
                          type="checkbox"
                          checked={consentAccepted}
                          onChange={(e) => setConsentAccepted(e.target.checked)}
                          className="mt-0.5 rounded border-outline-variant bg-surface-container text-primary focus:ring-primary"
                        />
                        <span>
                          I agree to the processing of this data in accordance with the LakNexus{' '}
                          <Link href="/privacy-policy" className="text-primary underline">
                            Privacy Policy
                          </Link>{' '}
                          and acknowledge mutual confidentiality safeguards.
                        </span>
                      </label>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-outline-variant/20">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-container text-xs font-medium text-on-surface hover:bg-surface-container-high"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>Back to Step 01</span>
                        </button>

                        <div className="flex items-center gap-4">
                          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-outline">
                            <Lock className="w-3.5 h-3.5 text-primary" />
                            Protected Intake
                          </span>
                          <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm shadow-[0_0_24px_rgba(118,43,238,0.4)] disabled:opacity-60"
                          >
                            {attachment && <Paperclip className="w-4 h-4" />}
                            <span>
                              {submitting ? 'Dispatching Enquiry...' : 'Submit Project Enquiry →'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Protocol & Engagement FAQs */}
        <section className="py-16 bg-surface-container-low/35 border-t border-outline-variant/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="space-y-2">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                Protocol &amp; Engagement
              </p>
              <h2 className="font-display text-3xl font-bold">Frequently Asked Questions</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-surface-container border border-outline-variant/25 p-6 space-y-3"
                >
                  <span className="font-code text-xs text-primary font-semibold">
                    {faq.numberLabel}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-on-surface">
                    {faq.question}
                  </h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
