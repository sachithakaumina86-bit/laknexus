'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { SmartImage } from '@/components/ui/SmartImage';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import { getDraftCmsPage, getPublishedCmsPage, listActiveServices } from '@/lib/firestore-data';
import { DEFAULT_CMS_PAGES, DEFAULT_SERVICES, STITCH_IMAGES } from '@/lib/seed-data';
import type { CmsPageDocument, ServiceOffering } from '@/lib/types';

const SERVICE_FILTERS = [
  'Overview',
  'Web Engineering',
  'Enterprise Software',
  'Mobile',
  'Cloud & AI',
] as const;

const FRICTION_PAIRS = [
  {
    legacyTitle: 'Data Silos & Multiple Portals',
    legacyDesc:
      'Teams re-entering data across disparate platforms, resulting in errors, double billing, and stock mismatches.',
    solutionDesc:
      'Unified operational API gateway with bi-directional syncing, single source of truth, and atomic transactions.',
  },
  {
    legacyTitle: 'Sluggish Loading & High Drop-off',
    legacyDesc:
      'Heavy monolithic templates loading in 6+ seconds, severely depressing conversion rates.',
    solutionDesc:
      'Headless Next.js and edge cache architecture serving pages rapidly with strong Core Web Vitals.',
  },
  {
    legacyTitle: 'Vendor Lock-In & License Fees',
    legacyDesc:
      'Expanding per-seat SaaS fees while waiting months for basic customization requests.',
    solutionDesc:
      'Clean code ownership deployed to your cloud infrastructure with zero recurring per-seat penalties.',
  },
  {
    legacyTitle: 'Manual PDF & Invoice Entry',
    legacyDesc:
      'Finance staff spending hours transcribing purchase orders and scanned receipts by hand.',
    solutionDesc:
      'Automated extraction pipelines powered by NexiPDF & structured schemas to parse and verify documents quickly.',
  },
  {
    legacyTitle: 'Field App Disconnects',
    legacyDesc:
      'Mobile field agents or drivers blocked when entering warehouses or basements without connectivity.',
    solutionDesc:
      'Offline-first local encrypted architectures that log transactions locally and reconcile upon reconnecting.',
  },
  {
    legacyTitle: 'Unreliable Deployments & Outages',
    legacyDesc:
      'Manual server updates causing unexpected weekend regressions and frantic unversioned rollbacks.',
    solutionDesc:
      'Automated CI/CD pipelines, containerization, automated integration checks, and safe release rollbacks.',
  },
];

export default function ServicesPage() {
  const { authReady, isAdmin, siteSettings } = useFirebase();
  const [pageDoc, setPageDoc] = useState<CmsPageDocument>(DEFAULT_CMS_PAGES.services);
  const [services, setServices] = useState<ServiceOffering[]>(DEFAULT_SERVICES);
  const [selectedFilter, setSelectedFilter] =
    useState<(typeof SERVICE_FILTERS)[number]>('Overview');

  useEffect(() => {
    const wantsDraft =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('preview') === 'draft';
    let active = true;
    (async () => {
      try {
        const [cms, srvList] = await Promise.all([
          wantsDraft && authReady && isAdmin
            ? getDraftCmsPage('services')
            : getPublishedCmsPage('services'),
          listActiveServices(),
        ]);
        if (active) {
          setPageDoc(cms);
          setServices(srvList);
        }
      } catch {
        // Fallback defaults remain
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  const hero = pageDoc.sections.find((s) => s.id === 'srv-hero') || DEFAULT_CMS_PAGES.services.sections[0];
  const cta = pageDoc.sections.find((s) => s.id === 'srv-cta') || DEFAULT_CMS_PAGES.services.sections[1];

  const visibleServices = services.filter((s) =>
    selectedFilter === 'Overview' ? true : s.categoryGroup === selectedFilter
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <PublicHeader />

      <main className="flex-1 pt-20">
        {/* Hero */}
        <section className="relative py-20 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 left-1/3 w-[520px] h-[520px] rounded-full blur-[130px] bg-primary-container/25"
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
            <div className="max-w-3xl space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant/30 font-code text-xs text-primary">
                {hero.eyebrow}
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
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href={hero.primaryCtaUrl || '#service-cores'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm shadow-[0_0_24px_rgba(118,43,238,0.35)]"
                >
                  <span>{hero.primaryCtaLabel || 'Explore Capabilities'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={hero.secondaryCtaUrl || '/contact'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-container border border-outline-variant/40 text-on-surface font-semibold text-sm hover:border-primary/50"
                >
                  <span>{hero.secondaryCtaLabel || 'Request Specification'}</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  val: '99.98%',
                  title: 'Reliability Design Target',
                  desc: 'Engineered with fail-safe microservices & cloud geo-redundancy.',
                },
                {
                  val: '<140ms',
                  title: 'Edge Response Target',
                  desc: 'Optimized network fabrics and smart cache-invalidation layers.',
                },
                {
                  val: '4.8x',
                  title: 'Workflow Efficiency',
                  desc: 'Eliminating manual bottlenecks across unified digital workflows.',
                },
                {
                  val: '100%',
                  title: 'Code Ownership',
                  desc: 'Zero vendor lock-in with clean repositories, docs & CI/CD.',
                },
              ].map((kpi) => (
                <div
                  key={kpi.title}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 space-y-2"
                >
                  <p className="text-3xl font-bold text-primary">{kpi.val}</p>
                  <p className="font-display text-sm font-semibold text-on-surface">{kpi.title}</p>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{kpi.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sticky Filter Bar */}
        <div
          id="service-cores"
          className="sticky top-20 z-30 bg-surface-container-lowest/90 backdrop-blur-xl border-y border-outline-variant/20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {SERVICE_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedFilter === cat
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="font-code text-xs text-primary">
              STATUS // {visibleServices.length} SPECIALIZED CORES ACTIVE
            </span>
          </div>
        </div>

        {/* 6 Alternating Detailed Service Cores */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {visibleServices.map((srv, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <div
                  key={srv.id}
                  id={`core-${srv.id}`}
                  className="rounded-3xl bg-surface-container-low border border-outline-variant/25 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                >
                  <div className={`lg:col-span-7 space-y-6 ${reversed ? 'lg:order-2' : ''}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-code text-xs text-primary">{srv.code}</span>
                      {srv.badge && (
                        <span className="px-2.5 py-1 rounded-full bg-surface-container text-[11px] font-code text-secondary border border-outline-variant/25">
                          {srv.badge}
                        </span>
                      )}
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
                      {srv.title}
                    </h2>

                    <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                      {srv.description}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {srv.techChips.map((chip) => (
                        <span
                          key={chip}
                          className="px-2.5 py-1 rounded-md bg-surface-container text-xs font-code text-on-surface-variant border border-outline-variant/20"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {srv.highlights.map((hl) => (
                        <div
                          key={hl.title}
                          className="rounded-xl bg-surface-container/70 border border-outline-variant/20 p-3.5"
                        >
                          <p className="text-xs font-semibold text-on-surface flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span>{hl.title}</span>
                          </p>
                          <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">
                            {hl.detail}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-outline-variant/15">
                      <Link
                        href={srv.ctaHref || '/contact'}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-tertiary"
                      >
                        <span>{srv.ctaLabel || 'Explore Service'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      {srv.footerMeta && (
                        <span className="font-code text-[11px] text-outline">{srv.footerMeta}</span>
                      )}
                    </div>
                  </div>

                  <div className={`lg:col-span-5 ${reversed ? 'lg:order-1' : ''}`}>
                    {srv.previewType === 'telemetry_bar' ? (
                      <div className="rounded-2xl bg-surface-container border border-outline-variant/30 p-6 space-y-5">
                        <div className="flex items-center justify-between">
                          <span className="font-display font-semibold text-sm flex items-center gap-2">
                            <Activity className="w-4 h-4 text-primary" />
                            Reactive Architecture Preview
                          </span>
                          <span className="px-2 py-0.5 rounded bg-primary-container/25 font-code text-[10px] text-primary">
                            UI PATTERN
                          </span>
                        </div>
                        <div className="grid grid-cols-8 gap-2 h-28 items-end pt-4">
                          {[42, 58, 48, 72, 65, 84, 78, 92].map((h, i) => (
                            <div
                              key={i}
                              className="rounded-t-md bg-gradient-to-t from-primary-container to-tertiary"
                              style={{ height: `${h}%` }}
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-xs font-code text-outline border-t border-outline-variant/20 pt-3">
                          <span>WebSockets + Optimistic UI</span>
                          <span className="text-primary">Multi-Tenant Ready</span>
                        </div>
                      </div>
                    ) : srv.previewType === 'erp_panel' ? (
                      <div className="rounded-2xl bg-surface-container border border-outline-variant/30 p-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="font-display font-semibold text-sm flex items-center gap-2">
                            <Layers className="w-4 h-4 text-primary" />
                            LakNexus SmartOMS Core
                          </span>
                          <span className="px-2 py-0.5 rounded bg-primary-container/25 font-code text-[10px] text-primary">
                            MODULAR ERP
                          </span>
                        </div>
                        <div className="space-y-2.5">
                          {[
                            { label: 'Multi-Warehouse Stock Routing', tag: 'Synced' },
                            { label: 'Automated Purchase Order Workflows', tag: 'Idempotent' },
                            { label: 'NexiInvoice Ledger Reconciliation', tag: 'Audit Trail' },
                          ].map((row) => (
                            <div
                              key={row.label}
                              className="flex items-center justify-between rounded-xl bg-surface-container-low px-4 py-3 border border-outline-variant/20 text-xs"
                            >
                              <span className="text-on-surface">{row.label}</span>
                              <span className="font-code text-primary">{row.tag}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="relative rounded-2xl overflow-hidden border border-outline-variant/30 aspect-[4/3] bg-surface-container">
                        <SmartImage
                          src={srv.imageUrl || STITCH_IMAGES.serviceWeb}
                          alt={srv.title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 42vw"
                          priority={idx === 0}
                          fallbackLabel={srv.title}
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Legacy Limitation vs LakNexus Solution */}
        <section className="py-20 bg-surface-container-low/35 border-y border-outline-variant/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                Engineering Contrast
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                Business Friction Solved with Rigorous Software
              </h2>
              <p className="text-sm text-on-surface-variant">
                We replace fragmented legacy band-aids with unified, engineered solutions built to
                run predictably at scale.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FRICTION_PAIRS.map((pair) => (
                <div
                  key={pair.legacyTitle}
                  className="rounded-2xl bg-surface-container border border-outline-variant/25 p-6 space-y-4"
                >
                  <div className="space-y-1.5">
                    <span className="font-code text-[11px] uppercase tracking-wider text-error">
                      Legacy Limitation
                    </span>
                    <h3 className="font-display text-lg font-semibold text-on-surface">
                      {pair.legacyTitle}
                    </h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {pair.legacyDesc}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-outline-variant/15 space-y-1.5">
                    <span className="font-code text-[11px] uppercase tracking-wider text-primary flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" />
                      LakNexus Solution
                    </span>
                    <p className="text-xs text-on-surface leading-relaxed">{pair.solutionDesc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Delivery Approach & Support Framework */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="font-code text-xs uppercase tracking-widest text-primary">
                  Engineering Protocol
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold">
                  Our Delivery Approach &amp; SLAs
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Disciplined software execution with transparent iteration cadence and clear
                  delivery checkpoints agreed per engagement.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-surface-container border border-outline-variant/25 font-code text-xs text-primary w-fit">
                STRUCTURED DELIVERY STANDARD
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  code: '01 //',
                  title: 'Architecture & Proof of Concept',
                  desc: 'Deep dive into system topology, data structures, and third-party APIs. Output interactive blueprints and clear API specifications.',
                  meta: 'Phase: Week 1 – 2',
                },
                {
                  code: '02 //',
                  title: 'Agile Bi-Weekly Sprints',
                  desc: 'Continuous deployment to private staging environments with tangible sprint demos and stakeholder feedback loops.',
                  meta: 'Cadence: 14-Day Cycles',
                },
                {
                  code: '03 //',
                  title: 'Automated Testing & Security Audits',
                  desc: 'End-to-end integration test suites, static security analysis, and dependency vulnerability verification prior to release.',
                  meta: 'Gate: Automated QA',
                },
                {
                  code: '04 //',
                  title: 'Zero-Downtime Handover & Support',
                  desc: 'Controlled production rollout, architectural documentation, monitoring setup, and custom support agreements tailored to project scope.',
                  meta: 'Handover: Full Ownership',
                },
              ].map((step) => (
                <div
                  key={step.code}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3"
                >
                  <p className="font-code text-sm font-bold text-primary">{step.code}</p>
                  <h3 className="font-display text-lg font-semibold text-on-surface">
                    {step.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{step.desc}</p>
                  <p className="font-code text-[11px] text-outline pt-2">{step.meta}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-surface-container border border-outline-variant/30 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-3 max-w-2xl">
                <ShieldCheck className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-semibold text-base text-on-surface">
                    LakNexus Engagement &amp; Warranty Framework
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                    Every client project includes clear source-code ownership, documentation
                    handover, and optional ongoing maintenance terms established in your project
                    statement of work.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 font-code text-xs">
                <div className="px-4 py-2 rounded-xl bg-surface-container-low border border-outline-variant/25">
                  <span className="text-outline block text-[10px]">ACCESS</span>
                  <span className="text-primary font-semibold">Direct Architect Channel</span>
                </div>
                <div className="px-4 py-2 rounded-xl bg-surface-container-low border border-outline-variant/25">
                  <span className="text-outline block text-[10px]">DELIVERY</span>
                  <span className="text-primary font-semibold">Full Repo Ownership</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="pb-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-br from-surface-container-low via-surface-container to-primary-container/20 border border-primary/30 p-8 sm:p-12 text-center space-y-6">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                {cta.eyebrow || 'Accepting New Enterprise Projects'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold max-w-3xl mx-auto">
                {cta.headline}{' '}
                <span className="text-primary">{cta.highlightText}</span>
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto">
                {cta.subheadline}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm"
                >
                  <Terminal className="w-4 h-4" />
                  <span>{cta.primaryCtaLabel || 'Initiate Project Inquiry'}</span>
                </Link>
                <a
                  href={`mailto:${siteSettings.solutionsEmail || 'solutions@laknexus.com'}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-container-lowest/80 border border-outline-variant/40 text-sm font-medium text-on-surface hover:border-primary/50"
                >
                  <Cpu className="w-4 h-4 text-primary" />
                  <span>{siteSettings.solutionsEmail || 'solutions@laknexus.com'}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
