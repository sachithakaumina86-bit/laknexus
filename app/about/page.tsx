'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  CloudCog,
  Code2,
  Cpu,
  Eye,
  HeartHandshake,
  Layers,
  Palette,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { LnEmblem } from '@/components/brand/LnEmblem';
import { SmartImage } from '@/components/ui/SmartImage';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import { getDraftCmsPage, getPublishedCmsPage } from '@/lib/firestore-data';
import { DEFAULT_CMS_PAGES, STITCH_IMAGES } from '@/lib/seed-data';
import type { CmsPageDocument } from '@/lib/types';

export default function AboutPage() {
  const { authReady, isAdmin } = useFirebase();
  const [pageDoc, setPageDoc] = useState<CmsPageDocument>(DEFAULT_CMS_PAGES.about);

  useEffect(() => {
    const wantsDraft =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('preview') === 'draft';
    let active = true;
    (async () => {
      try {
        const docData =
          wantsDraft && authReady && isAdmin
            ? await getDraftCmsPage('about')
            : await getPublishedCmsPage('about');
        if (active) setPageDoc(docData);
      } catch {
        // Keep default
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  const hero = pageDoc.sections.find((s) => s.id === 'about-hero') || DEFAULT_CMS_PAGES.about.sections[0];
  const integrity =
    pageDoc.sections.find((s) => s.id === 'about-integrity') || DEFAULT_CMS_PAGES.about.sections[1];
  const pillars =
    pageDoc.sections.find((s) => s.id === 'about-pillars') || DEFAULT_CMS_PAGES.about.sections[2];
  const cta =
    pageDoc.sections.find((s) => s.id === 'about-cta') || DEFAULT_CMS_PAGES.about.sections[3];

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <PublicHeader />

      <main className="flex-1 pt-20">
        {/* Architectural Hero */}
        <section className="relative py-20 lg:py-24 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-1/4 w-[480px] h-[480px] rounded-full blur-[130px] bg-primary-container/25"
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant/30 text-xs font-code uppercase tracking-wider text-primary">
                <LnEmblem size="sm" className="w-4 h-4" />
                <span>{hero.eyebrow || 'About LakNexus'}</span>
              </div>
              <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.08] tracking-tight">
                {hero.headline}{' '}
                <span className="block bg-gradient-to-r from-primary via-tertiary to-secondary bg-clip-text text-transparent">
                  {hero.highlightText}
                </span>
              </h1>
              <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl leading-relaxed">
                {hero.subheadline}
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(hero.stats || []).map((st, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/30 p-6 space-y-2"
                >
                  <p className="font-code text-[11px] uppercase tracking-wider text-outline">
                    {st.label}
                  </p>
                  <p className="text-4xl font-bold text-primary">{st.value}</p>
                  {st.sublabel && <p className="text-xs text-on-surface-variant">{st.sublabel}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Structural Integrity */}
        <section className="py-16 border-y border-outline-variant/15 bg-surface-container-low/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-outline-variant/30 aspect-[4/3] bg-surface-container">
                <SmartImage
                  src={integrity.imageUrl || STITCH_IMAGES.aboutCore}
                  alt="LakNexus Core Architecture"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  priority
                  fallbackLabel="System Core // 01"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-surface-container/85 backdrop-blur-md border border-outline-variant/30 p-4">
                  <p className="font-code text-[11px] uppercase tracking-wider text-primary">
                    SYSTEM CORE // 01
                  </p>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Precision-architected layers built with rigorous engineering verification.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                {integrity.eyebrow || 'Structural Integrity'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                {integrity.headline}
              </h2>
              <p className="text-base text-on-surface-variant leading-relaxed">
                {integrity.subheadline}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(integrity.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-surface-container border border-outline-variant/25 p-5 space-y-2"
                  >
                    <p className="font-code text-xs font-semibold text-primary">{item.code}</p>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Vision & Mission */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="space-y-2">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                {pillars.eyebrow || 'Strategic Pillars'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">{pillars.headline}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(pillars.items || []).map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-gradient-to-br from-surface-container-low to-primary-container/15 border border-outline-variant/30 p-8 space-y-5"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary-container/25 border border-primary/30 flex items-center justify-center text-primary">
                    {idx === 0 ? <Eye className="w-5 h-5" /> : <Target className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-code text-xs uppercase tracking-wider text-primary">
                      {item.badge}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-on-surface mt-1">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-base text-on-surface-variant leading-relaxed italic">
                    {item.description}
                  </p>
                  {item.meta && (
                    <p className="font-code text-[11px] uppercase tracking-wider text-outline pt-2 border-t border-outline-variant/15">
                      {item.meta}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What We Do */}
        <section className="py-16 bg-surface-container-low/35 border-y border-outline-variant/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="font-code text-xs uppercase tracking-widest text-primary">
                  Capabilities Spectrum
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold">What We Do</h2>
                <p className="text-sm text-on-surface-variant max-w-2xl">
                  Full-lifecycle technological mastery built to transition from strategic discovery
                  to mission-critical operational deployment.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-surface-container border border-outline-variant/30 font-code text-xs text-primary w-fit">
                ENTERPRISE READINESS TIER
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  icon: <Palette className="w-5 h-5 text-primary" />,
                  title: 'Digital Product Design',
                  desc: 'High-fidelity user interface prototyping, comprehensive human ergonomics, and multi-tier design systems.',
                  tags: ['Figma Tokens', 'Micro-Interactions'],
                },
                {
                  icon: <Code2 className="w-5 h-5 text-primary" />,
                  title: 'Bespoke Enterprise Software',
                  desc: 'Tailored software architectures built around precise proprietary workflows, distributed data sync, and security compliance.',
                  tags: ['Microservices', 'PostgreSQL'],
                },
                {
                  icon: <Layers className="w-5 h-5 text-primary" />,
                  title: 'Web & Distributed Systems',
                  desc: 'Ultra-fast next-gen web frameworks, multi-tenant portal architecture, edge-computed APIs, and transactional databases.',
                  tags: ['TypeScript', 'Next.js Edge'],
                },
                {
                  icon: <CloudCog className="w-5 h-5 text-primary" />,
                  title: 'Cloud & DevOps Integration',
                  desc: 'Automated Infrastructure as Code (IaC), zero-trust security postures, continuous deployment pipelines, and multi-region telemetry.',
                  tags: ['Kubernetes', 'Terraform'],
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl bg-surface-container border border-outline-variant/25 p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-container/20 flex items-center justify-center">
                      {card.icon}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-on-surface">
                      {card.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{card.desc}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {card.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded bg-surface-container-low text-[11px] font-code text-outline border border-outline-variant/20"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Core Values (4 Exact Pillars) */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                Engineering Culture
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">Our Core Values</h2>
              <p className="text-sm text-on-surface-variant">
                The foundational principles underpinning how every pull request is reviewed, each
                architectural decision is vetted, and partner outcomes are supported.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  pillar: 'PILLAR // 01',
                  title: 'Engineering Rigor & Code Integrity',
                  desc: 'We believe in strict statically-typed codebases, thorough regression testing, and modular separation of concerns. Quality is never negotiated against calendar deadlines.',
                  footerLabel: 'Verification Standard',
                  footerVal: 'Strict TypeScript + Automated Suites',
                  icon: <ShieldCheck className="w-5 h-5 text-primary" />,
                },
                {
                  pillar: 'PILLAR // 02',
                  title: 'Pragmatic Innovation',
                  desc: 'Solving tangible commercial problems instead of adopting short-lived tech hype. We implement emerging technologies when they demonstrably reduce cost, complexity, or latency.',
                  footerLabel: 'Direct Value Realization',
                  footerVal: 'Measurable Enterprise ROI',
                  icon: <Cpu className="w-5 h-5 text-primary" />,
                },
                {
                  pillar: 'PILLAR // 03',
                  title: 'User-Obsessed Experience Design',
                  desc: 'Enterprise software does not have to feel cumbersome. We craft crisp, fluid, low-latency interactions that reduce cognitive overhead and increase human productivity.',
                  footerLabel: 'Interaction Goal',
                  footerVal: 'Sub-100ms Responsive Feedback',
                  icon: <Sparkles className="w-5 h-5 text-primary" />,
                },
                {
                  pillar: 'PILLAR // 04',
                  title: 'Enduring Partnership & Scalability',
                  desc: 'We act as long-term engineering custodians. Beyond initial deployment, we ensure code readability, frictionless knowledge transfers, and scalable infrastructure readiness.',
                  footerLabel: 'Client Horizon',
                  footerVal: 'Multi-Year Alignment',
                  icon: <HeartHandshake className="w-5 h-5 text-primary" />,
                },
              ].map((val) => (
                <div
                  key={val.pillar}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-5"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary-container/20 flex items-center justify-center shrink-0">
                      {val.icon}
                    </div>
                    <div className="space-y-1">
                      <p className="font-code text-[11px] text-primary">{val.pillar}</p>
                      <h3 className="font-display text-xl font-semibold text-on-surface">
                        {val.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{val.desc}</p>
                  <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-surface-container border border-outline-variant/20 text-xs">
                    <span className="text-outline">{val.footerLabel}</span>
                    <span className="font-code text-primary font-semibold">{val.footerVal}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stack Philosophy + Manifest */}
        <section className="py-16 bg-surface-container-low/35 border-y border-outline-variant/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                Stack Philosophy
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                Deterministic Systems. Modular Flexibility.
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                Our technology choices follow a strict rule: maintainability over decades, not
                months. We champion type-safe programming, decoupled microservices, and serverless
                compute primitives that scale linearly with minimal operational overhead.
              </p>
              <ul className="space-y-3 pt-2">
                {[
                  'End-to-End Type Safety across client, boundary, and database.',
                  'Stateless Container Orchestration supporting automated recovery.',
                  'Comprehensive Observability with structured logging and alerts.',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-sm text-on-surface-variant">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/35 overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-4 py-3 bg-surface-container border-b border-outline-variant/20 text-xs font-code">
                  <span className="text-on-surface-variant">laknexus-arch-manifest.json</span>
                  <span className="text-primary">v2.4-STABLE</span>
                </div>
                <pre className="p-5 font-code text-xs sm:text-sm leading-relaxed text-on-surface-variant overflow-x-auto">
{`{
  "architecture": {
    "typeSafety": "strict_monorepo",
    "infrastructure": {
      "cluster": "Kubernetes Multi-Region",
      "database": "Distributed ACID Compliant",
      "edgeCaching": "Cloudflare Workers / Edge"
    },
    "qualityGates": [
      "Static AST Analysis",
      "Dependency Security Audit",
      "Automated E2E Regression Scenarios"
    ],
    "observability": "OpenTelemetry Structured Tracing"
  }
}`}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Development Lifecycle & QA */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                Execution Framework
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                Development Lifecycle &amp; QA
              </h2>
              <p className="text-sm text-on-surface-variant">
                A disciplined 4-stage pipeline that eliminates risk before production deployment.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  step: '01',
                  title: 'Discovery & Framing',
                  desc: 'Technical feasibility analysis, API mapping, data modeling, and performance budget definition.',
                },
                {
                  step: '02',
                  title: 'Iterative Prototyping',
                  desc: 'Interactive user flow states, edge-case behavioral mockups, and micro-interaction validation.',
                },
                {
                  step: '03',
                  title: 'Agile Engineering',
                  desc: 'Two-week sprint cadences, bi-directional code peer reviews, and automated integration checks.',
                },
                {
                  step: '04',
                  title: 'QA & Verification',
                  desc: 'Load stress testing, security verification audits, and zero-downtime release cutovers.',
                },
              ].map((st) => (
                <div
                  key={st.step}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3"
                >
                  <span className="text-2xl font-bold text-primary">{st.step}</span>
                  <h3 className="font-display text-lg font-semibold text-on-surface">{st.title}</h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-surface-container border border-outline-variant/30 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
                <div>
                  <p className="font-display font-semibold text-sm text-on-surface">
                    The LakNexus Code Warranty
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    Every custom engineering delivery includes clear documentation, handover
                    support, and scoped regression coverage defined per agreement.
                  </p>
                </div>
              </div>
              <span className="font-code text-xs text-primary shrink-0">
                QUALITY VERIFICATION FRAMEWORK
              </span>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="pb-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-br from-surface-container-low via-surface-container to-primary-container/20 border border-primary/30 p-8 sm:p-12 text-center space-y-6">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                {cta.eyebrow || 'Engineering Synergy'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                {cta.headline}{' '}
                <span className="text-primary">{cta.highlightText}</span>
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto">
                {cta.subheadline}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <Link
                  href={cta.primaryCtaUrl || '/contact'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm"
                >
                  <Rocket className="w-4 h-4" />
                  <span>{cta.primaryCtaLabel || 'Schedule a Consultation'}</span>
                </Link>
                <Link
                  href={cta.secondaryCtaUrl || '/projects'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-container-lowest/80 border border-outline-variant/40 text-sm font-semibold text-on-surface hover:border-primary/50"
                >
                  <span>{cta.secondaryCtaLabel || 'View Architecture Case Studies'}</span>
                  <ArrowRight className="w-4 h-4 text-primary" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
