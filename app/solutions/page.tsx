'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Cpu,
  FileText,
  Lock,
  Receipt,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import {
  getDraftCmsPage,
  getPublishedCmsPage,
  listVisibleProducts,
  submitSandboxRequest,
} from '@/lib/firestore-data';
import { sandboxRequestInputSchema } from '@/lib/schemas';
import { DEFAULT_CMS_PAGES, DEFAULT_PRODUCTS } from '@/lib/seed-data';
import type { CmsPageDocument, ProprietaryProduct } from '@/lib/types';

const STATUS_TABS = [
  'All Products',
  'Live Platforms',
  'Beta Release',
  'In Development',
  'Concepts',
] as const;

export default function SolutionsPage() {
  const { authReady, isAdmin, showToast } = useFirebase();
  const [pageDoc, setPageDoc] = useState<CmsPageDocument>(DEFAULT_CMS_PAGES.solutions);
  const [products, setProducts] = useState<ProprietaryProduct[]>(DEFAULT_PRODUCTS);
  const [activeTab, setActiveTab] = useState<(typeof STATUS_TABS)[number]>('All Products');
  const [manifestOpen, setManifestOpen] = useState<Record<string, boolean>>({});
  const [nexiModalOpen, setNexiModalOpen] = useState(false);

  // Sandbox form state
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [company, setCompany] = useState('');
  const [targetProduct, setTargetProduct] = useState<
    'LakNexus SmartOMS' | 'NexiPDF Engine' | 'NexiInvoice'
  >('LakNexus SmartOMS');
  const [useCase, setUseCase] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const wantsDraft =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('preview') === 'draft';
    let active = true;
    (async () => {
      try {
        const [cms, prods] = await Promise.all([
          wantsDraft && authReady && isAdmin
            ? getDraftCmsPage('solutions')
            : getPublishedCmsPage('solutions'),
          listVisibleProducts(),
        ]);
        if (active) {
          setPageDoc(cms);
          setProducts(prods);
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
    pageDoc.sections.find((s) => s.id === 'sol-hero') || DEFAULT_CMS_PAGES.solutions.sections[0];

  const filteredProducts = products.filter((p) =>
    activeTab === 'All Products' ? true : p.statusCategory === activeTab
  );

  async function handleSandboxSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const parsed = sandboxRequestInputSchema.safeParse({
      fullName,
      workEmail,
      company,
      targetProduct,
      useCase,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Please check your input fields.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitSandboxRequest(parsed.data);
      setSubmittedId(id);
      setFullName('');
      setWorkEmail('');
      setCompany('');
      setUseCase('');
      showToast('Sandbox access request submitted.', 'success');
    } catch {
      setFormError('Unable to submit sandbox request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <PublicHeader />

      <main className="flex-1 pt-20">
        {/* Hero */}
        <section className="relative py-20 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-1/4 w-[480px] h-[480px] rounded-full blur-[130px] bg-primary-container/25"
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
            <div className="max-w-3xl space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant/30 font-code text-xs text-primary">
                {hero.eyebrow || 'Proprietary Software Pipeline • v2.4 Kernel'}
              </span>
              <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.08] tracking-tight">
                {hero.headline}{' '}
                <span className="bg-gradient-to-r from-primary via-tertiary to-secondary bg-clip-text text-transparent">
                  {hero.highlightText}
                </span>
              </h1>
              <p className="text-base sm:text-lg text-on-surface-variant leading-relaxed">
                {hero.subheadline}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Core Availability Target', val: '99.98%', sub: 'Zero cold-start architecture' },
                { label: 'WASM Memory Cap', val: '512 MB', sub: 'Client-isolated sandboxing' },
                { label: 'Target Sync Window', val: '< 14ms', sub: 'Distributed edge ingest design' },
                { label: 'Privacy Posture', val: 'Local-First', sub: 'Zero mandatory document upload' },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 space-y-1.5"
                >
                  <p className="font-code text-[11px] uppercase tracking-wider text-outline">
                    {spec.label}
                  </p>
                  <p className="font-display text-3xl font-bold text-primary">{spec.val}</p>
                  <p className="text-xs text-on-surface-variant">{spec.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Status Tabs */}
        <div className="sticky top-20 z-30 bg-surface-container-lowest/90 backdrop-blur-xl border-y border-outline-variant/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    activeTab === tab
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <span className="font-code text-xs text-primary">
              ACTIVE REGISTRY CATALOG • {String(filteredProducts.length).padStart(2, '0')} SYSTEMS
            </span>
          </div>
        </div>

        {/* Product Showcase */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-12 text-center space-y-3">
                <p className="font-display text-xl font-semibold">
                  No products in &ldquo;{activeTab}&rdquo; right now
                </p>
                <p className="text-sm text-on-surface-variant">
                  Switch tabs or explore all proprietary LakNexus tools below.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('All Products')}
                  className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-xs font-medium"
                >
                  Show All Products
                </button>
              </div>
            ) : (
              filteredProducts.map((prod) => {
                const isOpen = !!manifestOpen[prod.id];
                return (
                  <div
                    key={prod.id}
                    id={prod.previewKind === 'smartoms' ? 'smartoms' : prod.previewKind === 'nexipdf' ? 'nexipdf' : 'nexiinvoice'}
                    className="rounded-3xl bg-surface-container-low border border-outline-variant/30 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                  >
                    <div className="lg:col-span-6 space-y-6">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="px-3 py-1 rounded-full bg-primary-container/25 border border-primary/30 font-code text-xs text-primary">
                          {prod.badge || prod.statusCategory}
                        </span>
                        <span className="font-code text-xs text-outline">{prod.version}</span>
                      </div>

                      <div>
                        <h2 className="font-display text-3xl font-bold text-on-surface">
                          {prod.name}
                        </h2>
                        <p className="text-sm font-medium text-primary mt-1">{prod.tagline}</p>
                      </div>

                      <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                        {prod.summary}
                      </p>

                      <ul className="space-y-2.5">
                        {prod.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2.5 text-sm text-on-surface-variant"
                          >
                            <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Expandable Architecture Manifest */}
                      {prod.techSpecs && prod.techSpecs.length > 0 && (
                        <div className="rounded-2xl bg-surface-container border border-outline-variant/25 overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              setManifestOpen((prev) => ({ ...prev, [prod.id]: !isOpen }))
                            }
                            className="w-full px-4 py-3 flex items-center justify-between text-xs font-code text-on-surface hover:bg-surface-container-high transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <Terminal className="w-4 h-4 text-primary" />
                              Technical Architecture Manifest
                            </span>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-outline" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-outline" />
                            )}
                          </button>
                          {isOpen && (
                            <div className="px-4 pb-4 pt-2 border-t border-outline-variant/20 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              {prod.techSpecs.map((spec) => (
                                <div key={spec.label} className="bg-surface-container-low rounded-lg p-3">
                                  <p className="font-code text-[10px] uppercase text-outline">
                                    {spec.label}
                                  </p>
                                  <p className="text-on-surface font-medium mt-0.5">{spec.value}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        {prod.previewKind === 'nexipdf' ? (
                          <button
                            type="button"
                            onClick={() => setNexiModalOpen(true)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>{prod.ctaLabel || 'Explore Platform Preview'}</span>
                          </button>
                        ) : (
                          <a
                            href="#sandbox"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm"
                          >
                            <span>{prod.ctaLabel || 'Request Sandbox Access'}</span>
                            <ArrowRight className="w-4 h-4" />
                          </a>
                        )}
                        <Link
                          href="/contact"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container border border-outline-variant/30 text-xs font-medium text-on-surface hover:border-primary/50"
                        >
                          Discuss Integration
                        </Link>
                      </div>
                    </div>

                    {/* Right Product Visual Preview Panel */}
                    <div className="lg:col-span-6">
                      {prod.previewKind === 'smartoms' && (
                        <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/35 p-5 space-y-4">
                          <div className="flex items-center justify-between text-[11px] font-code text-outline border-b border-outline-variant/20 pb-3">
                            <span>SmartOMS Console • Architecture Preview</span>
                            <span className="px-2 py-0.5 rounded bg-surface-container text-primary">
                              SAMPLE UI MOCKUP
                            </span>
                          </div>

                          <div className="rounded-xl bg-surface-container p-4 space-y-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-on-surface">
                                Dispatch Curve Illustration (Static Preview)
                              </span>
                              <span className="font-code text-[11px] text-primary">
                                Ingest API → Freight Out
                              </span>
                            </div>
                            <svg
                              viewBox="0 0 400 110"
                              className="w-full h-24 overflow-visible"
                              aria-label="SmartOMS dispatch curve illustration"
                            >
                              <defs>
                                <linearGradient id="omsCurve" x1="0" y1="0" x2="1" y2="0">
                                  <stop offset="0%" stopColor="#762bee" />
                                  <stop offset="100%" stopColor="#f1afff" />
                                </linearGradient>
                              </defs>
                              <path
                                d="M 10 88 C 75 72, 115 44, 175 50 C 235 56, 285 20, 390 28"
                                fill="none"
                                stroke="url(#omsCurve)"
                                strokeWidth="3"
                                strokeLinecap="round"
                              />
                              <path
                                d="M 10 96 C 90 92, 145 72, 220 74 C 295 76, 335 45, 390 52"
                                fill="none"
                                stroke="#958da1"
                                strokeOpacity="0.45"
                                strokeWidth="2"
                                strokeDasharray="5 5"
                              />
                            </svg>
                          </div>

                          <div className="rounded-xl bg-surface-container border border-outline-variant/20 overflow-hidden">
                            <div className="grid grid-cols-4 px-3 py-2 text-[10px] font-code uppercase text-outline border-b border-outline-variant/15">
                              <span>Order Ref</span>
                              <span>Channel</span>
                              <span>Payload</span>
                              <span>Route State</span>
                            </div>
                            {[
                              ['#SAMPLE-9021', 'Storefront API', 'Electronics', 'Hub West'],
                              ['#SAMPLE-9022', 'Marketplace Sync', 'Apparel', 'Label Ready'],
                              ['#SAMPLE-9023', 'B2B EDI', 'Bulk Pallet', 'Carrier Queue'],
                            ].map((row) => (
                              <div
                                key={row[0]}
                                className="grid grid-cols-4 px-3 py-2 text-[11px] border-b border-outline-variant/10 last:border-0 text-on-surface-variant"
                              >
                                <span className="font-code text-primary">{row[0]}</span>
                                <span>{row[1]}</span>
                                <span>{row[2]}</span>
                                <span className="text-on-surface">{row[3]}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {prod.previewKind === 'nexipdf' && (
                        <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/35 p-6 space-y-5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <FileText className="w-5 h-5 text-primary" />
                              <span className="font-display font-semibold text-sm">
                                Client-Side WASM Sandbox Spec
                              </span>
                            </div>
                            <span className="px-2.5 py-0.5 rounded-full bg-primary-container/25 font-code text-[10px] text-primary">
                              LOCAL RAM MODE
                            </span>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between text-xs font-code text-on-surface-variant">
                              <span>WASM Memory Budget</span>
                              <span className="text-primary">512 MB Isolated</span>
                            </div>
                            <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                              <div className="h-full w-1/4 rounded-full bg-gradient-to-r from-primary-container to-tertiary" />
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-3 text-center">
                            {[
                              { k: 'Execution', v: 'Browser WASM' },
                              { k: 'Fidelity', v: 'Vector Lossless' },
                              { k: 'Server Upload', v: '0.00 KB' },
                            ].map((m) => (
                              <div
                                key={m.k}
                                className="rounded-xl bg-surface-container p-3 border border-outline-variant/20"
                              >
                                <p className="font-code text-[10px] uppercase text-outline">{m.k}</p>
                                <p className="text-xs font-semibold text-on-surface mt-1">{m.v}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {(prod.previewKind === 'nexiinvoice' || prod.previewKind === 'custom') && (
                        <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/35 p-6 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 font-display font-semibold text-sm">
                              <Receipt className="w-4 h-4 text-primary" />
                              Ledger Prototype Preview
                            </span>
                            <span className="font-code text-[11px] text-primary">
                              CONCEPT SPEC
                            </span>
                          </div>
                          <div className="rounded-xl bg-surface-container p-4 border border-outline-variant/20 space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-code text-outline">INV-SAMPLE-001</span>
                              <span className="px-2 py-0.5 rounded bg-primary-container/25 text-primary text-[10px] font-code">
                                MULTI-CURRENCY READY
                              </span>
                            </div>
                            <p className="font-display text-lg font-bold text-on-surface">
                              Automated Milestone &amp; Ledger Sync
                            </p>
                            <p className="text-xs text-on-surface-variant">
                              Structured receivable generation linked with engineering sprint cycles
                              and accounting webhooks.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* 4-Stage Product Incubation Lifecycle */}
        <section className="py-16 bg-surface-container-low/35 border-y border-outline-variant/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="font-code text-xs uppercase tracking-widest text-primary">
                  Internal Incubation Framework
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold">
                  The LakNexus Innovation Pipeline
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Every proprietary solution originates as an internal engineering accelerator before
                  being hardened into enterprise-ready software.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-surface-container border border-outline-variant/25 font-code text-xs text-primary w-fit">
                4-Stage Validation Lifecycle
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  num: '01',
                  title: 'Ideation',
                  tag: 'Internal Tooling',
                  desc: 'Engineers construct focused utilities to resolve concrete operational bottlenecks across delivery pipelines.',
                  meta: 'Validation: In-House Review',
                },
                {
                  num: '02',
                  title: 'Hardening',
                  tag: 'Kernel Extraction',
                  desc: 'Core logic is extracted into modular services with strict type contracts and security isolation.',
                  meta: 'Gate: Automated Verification',
                },
                {
                  num: '03',
                  title: 'Validation',
                  tag: 'Partner Beta',
                  desc: 'Private sandbox evaluation with vetted pilot teams to validate usability and workload behavior.',
                  meta: 'Active: NexiPDF Beta',
                },
                {
                  num: '04',
                  title: 'Commercial',
                  tag: 'Ecosystem SaaS',
                  desc: 'General availability rollout with multi-tenant isolation, documentation, and dedicated deployment options.',
                  meta: 'Release: Scoped Rollout',
                },
              ].map((st) => (
                <div
                  key={st.num}
                  className="rounded-2xl bg-surface-container border border-outline-variant/25 p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl font-bold text-primary">{st.num}</span>
                    <span className="font-code text-[10px] uppercase text-outline">{st.tag}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-on-surface">{st.title}</h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{st.desc}</p>
                  <p className="font-code text-[11px] text-primary pt-2">{st.meta}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Developer Sandbox Access Form */}
        <section id="sandbox" className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                Developer Beta Program &amp; Enterprise Guild
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                Shape The Next Generation of{' '}
                <span className="text-primary">LakNexus Tooling</span>
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                Register for vetted sandbox evaluation of SmartOMS test environments, trial NexiPDF
                WASM capabilities, or discuss custom commercial licensing.
              </p>
              <div className="space-y-3 pt-2 text-xs text-on-surface-variant">
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  Zero telemetry harvesting • No private credentials exposed in client UI
                </p>
                <p className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-primary" />
                  Cloud, Edge, or VPC deployment consultation
                </p>
                <p className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary" />
                  Requests routed securely to LakNexus Solutions Engineering
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSandboxSubmit}
                className="rounded-3xl bg-surface-container-low border border-outline-variant/30 p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-outline-variant/20 pb-4">
                  <h3 className="font-display text-xl font-bold">Apply for Developer Sandbox</h3>
                  <span className="font-code text-xs text-primary">REVIEW QUEUE OPEN</span>
                </div>

                {submittedId && (
                  <div className="rounded-xl bg-primary-container/20 border border-primary/40 p-4 text-sm text-on-surface flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Sandbox Request Recorded</p>
                      <p className="text-xs text-on-surface-variant mt-1">
                        Reference ID <span className="font-code text-primary">{submittedId}</span>{' '}
                        has been logged. Our solutions team will review your request and follow up
                        via email.
                      </p>
                    </div>
                  </div>
                )}

                {formError && (
                  <div className="rounded-xl bg-error-container/40 border border-error/40 px-4 py-3 text-xs text-error">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1.5 text-xs">
                    <span className="font-medium text-on-surface-variant">Full Name *</span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Henderson"
                      className="w-full rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="font-medium text-on-surface-variant">Work Email *</span>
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
                    <span className="font-medium text-on-surface-variant">Company / Team</span>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Acme Systems Corp"
                      className="w-full rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="font-medium text-on-surface-variant">Target Product *</span>
                    <select
                      value={targetProduct}
                      onChange={(e) =>
                        setTargetProduct(
                          e.target.value as 'LakNexus SmartOMS' | 'NexiPDF Engine' | 'NexiInvoice'
                        )
                      }
                      className="w-full rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                    >
                      <option value="LakNexus SmartOMS">LakNexus SmartOMS</option>
                      <option value="NexiPDF Engine">NexiPDF Engine</option>
                      <option value="NexiInvoice">NexiInvoice</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1.5 text-xs">
                  <span className="font-medium text-on-surface-variant">
                    Project Scale or Integration Use Case *
                  </span>
                  <textarea
                    required
                    rows={4}
                    value={useCase}
                    onChange={(e) => setUseCase(e.target.value)}
                    placeholder="Describe your order throughput, document workflow, or sandbox integration goals..."
                    className="w-full rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                  />
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm disabled:opacity-60"
                >
                  <Rocket className="w-4 h-4" />
                  <span>{submitting ? 'Submitting Request...' : 'Submit Access Request'}</span>
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* NexiPDF Modal */}
      {nexiModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="w-5 h-5 text-primary" />
                <h3 className="font-display text-lg font-bold">NexiPDF WASM Architecture</h3>
              </div>
              <button
                type="button"
                onClick={() => setNexiModalOpen(false)}
                className="text-outline hover:text-on-surface"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              NexiPDF executes PDF splitting, merging, watermarking, and byte optimization strictly
              inside client browser memory using sandboxed WebAssembly binaries—ensuring zero
              document bytes leave your workstation in local mode.
            </p>
            <div className="rounded-xl bg-surface-container p-4 text-xs space-y-1.5 font-code text-on-surface-variant">
              <p className="text-primary">RUNTIME: Client WASM Worker</p>
              <p>MEMORY CAP: 512 MB Browser Heap Sandbox</p>
              <p>TRANSFER: 0 KB Server Upload Required</p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setNexiModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-xs text-on-surface"
              >
                Close
              </button>
              <a
                href="#sandbox"
                onClick={() => {
                  setTargetProduct('NexiPDF Engine');
                  setNexiModalOpen(false);
                }}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold"
              >
                Request SDK Access
              </a>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  );
}
