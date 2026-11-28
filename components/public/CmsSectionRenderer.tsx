'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Brain,
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Globe,
  Layers,
  LayoutGrid,
  Lightbulb,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import { LnEmblem } from '@/components/brand/LnEmblem';
import { SmartImage } from '@/components/ui/SmartImage';
import { STITCH_IMAGES } from '@/lib/seed-data';
import type { CmsSection, PortfolioProject, ProprietaryProduct } from '@/lib/types';

function renderItemIcon(icon?: string) {
  const cls = 'w-5 h-5 text-primary';
  switch (icon) {
    case 'globe':
      return <Globe className={cls} />;
    case 'code':
    case 'terminal':
      return <Terminal className={cls} />;
    case 'layers':
      return <Layers className={cls} />;
    case 'layout':
      return <LayoutGrid className={cls} />;
    case 'smartphone':
      return <Smartphone className={cls} />;
    case 'database':
      return <Database className={cls} />;
    case 'building':
      return <Building2 className={cls} />;
    case 'brain':
      return <Brain className={cls} />;
    case 'lightbulb':
      return <Lightbulb className={cls} />;
    case 'cpu':
      return <Cpu className={cls} />;
    case 'trending':
      return <TrendingUp className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

function paddingClass(size: CmsSection['paddingSize']) {
  if (size === 'compact') return 'py-8';
  if (size === 'standard') return 'py-14';
  return 'py-20 lg:py-24';
}

interface CmsSectionRendererProps {
  section: CmsSection;
  projects?: PortfolioProject[];
  products?: ProprietaryProduct[];
  previewMode?: boolean;
}

export function CmsSectionRenderer({
  section,
  projects = [],
  products = [],
  previewMode = false,
}: CmsSectionRendererProps) {
  const [projectFilter, setProjectFilter] = useState<string>('All Projects');

  if (!section.visible && !previewMode) return null;

  const pad = paddingClass(section.paddingSize);

  switch (section.type) {
    case 'hero': {
      const glow = Math.max(10, Math.min(100, section.glowIntensity ?? 78)) / 100;
      return (
        <section
          id={section.anchorId}
          className={`relative overflow-hidden ${pad} ${section.customClass || ''}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 w-[560px] h-[560px] rounded-full blur-[130px]"
            style={{
              background: `radial-gradient(circle, rgba(118,43,238,${0.42 * glow}) 0%, rgba(133,4,227,${0.18 * glow}) 50%, transparent 75%)`,
            }}
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant/30 text-xs">
                <span className="w-2 h-2 rounded-full bg-primary motion-safe:animate-pulse" />
                <span className="font-code uppercase tracking-wider text-primary font-semibold">
                  {section.eyebrow || 'Next-Gen Digital Systems'}
                </span>
                {section.badgeText && (
                  <>
                    <span className="text-outline">|</span>
                    <span className="font-code text-on-surface-variant">{section.badgeText}</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-tight leading-[1.06] text-on-surface">
                {section.headline}{' '}
                {section.highlightText && (
                  <span className="block bg-gradient-to-r from-primary via-tertiary to-secondary bg-clip-text text-transparent">
                    {section.highlightText}
                  </span>
                )}
              </h1>

              <p className="text-lg sm:text-xl font-medium text-on-surface/90 max-w-2xl">
                {section.subheadline}
              </p>

              {section.bodyText && (
                <p className="text-base text-on-surface-variant leading-relaxed max-w-2xl">
                  {section.bodyText}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                {section.primaryCtaLabel && (
                  <Link
                    href={section.primaryCtaUrl || '/contact'}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm shadow-[0_0_26px_rgba(118,43,238,0.45)] hover:opacity-95 transition-opacity"
                  >
                    <span>{section.primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                {section.secondaryCtaLabel && (
                  <Link
                    href={section.secondaryCtaUrl || '/projects'}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/40 text-on-surface font-semibold text-sm transition-colors"
                  >
                    <Layers className="w-4 h-4 text-primary" />
                    <span>{section.secondaryCtaLabel}</span>
                  </Link>
                )}
              </div>

              {section.stats && section.stats.length > 0 && (
                <div className="grid grid-cols-3 gap-6 pt-6 border-t border-outline-variant/20 max-w-lg">
                  {section.stats.map((st, idx) => (
                    <div key={idx}>
                      <p className="text-2xl sm:text-3xl font-bold text-on-surface">
                        {st.value}
                      </p>
                      <p className="font-code text-[11px] uppercase tracking-wider text-outline mt-0.5">
                        {st.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative rounded-3xl bg-surface-container-low/90 border border-outline-variant/30 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between text-[11px] font-code text-on-surface-variant mb-4">
                  <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-surface-container border border-outline-variant/25">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    SYS.KERNEL // ACTIVE
                  </span>
                  <span className="text-primary">ARCH::HEX_64</span>
                </div>

                <div className="relative h-64 sm:h-72 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 flex items-center justify-center overflow-hidden">
                  <div
                    className="absolute inset-0 opacity-40"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 50% 50%, rgba(118,43,238,0.45), transparent 65%)',
                    }}
                  />
                  {section.particlesEnabled !== false && (
                    <div className="absolute inset-4 border border-dashed border-primary/20 rounded-xl pointer-events-none" />
                  )}
                  <LnEmblem
                    size="hero"
                    meshPreset={section.meshPreset || 'faceted_crystal'}
                    className="relative z-10 drop-shadow-[0_0_32px_rgba(133,4,227,0.55)]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="rounded-xl bg-surface-container p-3 border border-outline-variant/20">
                    <p className="font-code text-[10px] uppercase tracking-wider text-outline">
                      Architecture
                    </p>
                    <p className="text-xs font-semibold text-on-surface mt-1">
                      Distributed Cloud
                    </p>
                  </div>
                  <div className="rounded-xl bg-surface-container p-3 border border-outline-variant/20">
                    <p className="font-code text-[10px] uppercase tracking-wider text-outline">
                      Security Engine
                    </p>
                    <p className="text-xs font-semibold text-on-surface mt-1">
                      Zero-Trust RBAC
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      );
    }

    case 'marquee':
      return (
        <section
          id={section.anchorId}
          className="border-y border-outline-variant/15 bg-surface-container-low/50 py-5"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
            {(section.items || []).map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2.5 text-sm font-medium text-on-surface-variant"
              >
                {renderItemIcon(item.icon)}
                <span>{item.title}</span>
              </div>
            ))}
          </div>
        </section>
      );

    case 'about_preview':
      return (
        <section id={section.anchorId} className={`${pad} ${section.customClass || ''}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-outline-variant/30 bg-surface-container-low aspect-[4/3]">
                <SmartImage
                  src={section.imageUrl || STITCH_IMAGES.homeEngineeringHub}
                  alt={section.headline}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  priority
                  fallbackLabel="Engineering Hub"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/90 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl bg-surface-container/85 backdrop-blur-md border border-outline-variant/30 p-3.5">
                  <div>
                    <p className="font-display font-semibold text-sm text-on-surface">
                      Engineering Hub
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      Continuous integration &amp; delivery
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-primary-container/30 text-primary flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              {section.eyebrow && (
                <p className="font-code text-xs uppercase tracking-widest text-primary">
                  {section.eyebrow}
                </p>
              )}
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-on-surface leading-tight">
                {section.headline}
              </h2>
              <p className="text-base text-on-surface-variant leading-relaxed">
                {section.subheadline}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {(section.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-surface-container-low border border-outline-variant/25 p-4 flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary-container/20 flex items-center justify-center shrink-0 mt-0.5">
                      {renderItemIcon(item.icon)}
                    </div>
                    <div>
                      <p className="font-display font-semibold text-sm text-on-surface">
                        {item.code || item.title}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {section.primaryCtaLabel && (
                <div>
                  <Link
                    href={section.primaryCtaUrl || '/about'}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-tertiary transition-colors"
                  >
                    <span>{section.primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      );

    case 'services_grid':
      return (
        <section
          id={section.anchorId}
          className={`${pad} bg-surface-container-low/35 border-y border-outline-variant/10`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                {section.eyebrow && (
                  <p className="font-code text-xs uppercase tracking-widest text-primary">
                    {section.eyebrow}
                  </p>
                )}
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-on-surface">
                  {section.headline}
                </h2>
              </div>
              <p className="text-sm text-on-surface-variant max-w-md">{section.subheadline}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(section.items || []).map((srv) => (
                <div
                  key={srv.id}
                  className="group rounded-2xl bg-surface-container-low border border-outline-variant/25 hover:border-primary/50 p-6 flex flex-col justify-between transition-all"
                >
                  <div className="space-y-4">
                    <div className="w-11 h-11 rounded-xl bg-primary-container/20 border border-primary/25 flex items-center justify-center">
                      {renderItemIcon(srv.icon)}
                    </div>
                    <h3 className="font-display text-xl font-semibold text-on-surface">
                      {srv.title}
                    </h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {srv.description}
                    </p>
                    {srv.tagList && srv.tagList.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {srv.tagList.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-md bg-surface-container text-[11px] font-code text-on-surface-variant border border-outline-variant/20"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="pt-6 mt-6 border-t border-outline-variant/15">
                    <Link
                      href={srv.href || '/services'}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-primary group-hover:text-tertiary transition-colors"
                    >
                      <span>{srv.linkLabel || 'Explore Capability'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'advantages_grid':
      return (
        <section id={section.anchorId} className={pad}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              {section.eyebrow && (
                <p className="font-code text-xs uppercase tracking-widest text-primary">
                  {section.eyebrow}
                </p>
              )}
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-on-surface">
                {section.headline}
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant">{section.subheadline}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {(section.items || []).map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 space-y-3"
                >
                  <span className="inline-block font-code text-xs px-2.5 py-1 rounded-md bg-primary-container/20 text-primary font-semibold">
                    {item.code || item.badge}
                  </span>
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    {item.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {item.description}
                  </p>
                  {item.meta && (
                    <p className="font-code text-[10px] text-outline pt-2">{item.meta}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'pipeline_steps':
      return (
        <section
          id={section.anchorId}
          className={`${pad} bg-surface-container-low/35 border-y border-outline-variant/10`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              {section.eyebrow && (
                <p className="font-code text-xs uppercase tracking-widest text-primary">
                  {section.eyebrow}
                </p>
              )}
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-on-surface">
                {section.headline}
              </h2>
              <p className="text-sm text-on-surface-variant">{section.subheadline}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              {(section.items || []).map((step) => (
                <div
                  key={step.id}
                  className="rounded-2xl bg-surface-container border border-outline-variant/25 p-5 space-y-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary-container font-code text-xs font-bold flex items-center justify-center">
                    {step.code}
                  </div>
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    {step.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'featured_projects': {
      const filters = ['All Projects', 'Web Apps', 'Enterprise SaaS', 'Mobile', 'AI Systems'];
      const filtered = projects.filter((p) => {
        if (projectFilter === 'All Projects') return true;
        if (projectFilter === 'Web Apps') return p.category === 'Web Applications';
        if (projectFilter === 'Enterprise SaaS')
          return p.category === 'Enterprise SaaS' || p.category === 'Enterprise Software';
        if (projectFilter === 'Mobile') return p.category === 'Mobile';
        if (projectFilter === 'AI Systems') return p.category === 'AI & Automation';
        return true;
      });
      const shown = (filtered.length > 0 ? filtered : projects).slice(0, 3);

      return (
        <section id={section.anchorId} className={pad}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                {section.eyebrow && (
                  <p className="font-code text-xs uppercase tracking-widest text-primary">
                    {section.eyebrow}
                  </p>
                )}
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-on-surface">
                  {section.headline}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {filters.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setProjectFilter(f)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      projectFilter === f
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-container text-on-surface-variant hover:text-on-surface border border-outline-variant/25'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {shown.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 overflow-hidden flex flex-col justify-between group hover:border-primary/50 transition-all"
                >
                  <div>
                    <div className="relative h-48 bg-surface-container">
                      <SmartImage
                        src={proj.imageUrl || STITCH_IMAGES.projNovaCommerce}
                        alt={proj.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        fallbackLabel={proj.title}
                        className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-surface-container-lowest/85 backdrop-blur-md text-[11px] font-code text-primary border border-outline-variant/30">
                        {proj.category}
                      </span>
                    </div>
                    <div className="p-6 space-y-3">
                      <h3 className="font-display text-xl font-semibold text-on-surface">
                        {proj.title}
                      </h3>
                      <p className="text-sm text-on-surface-variant line-clamp-3 leading-relaxed">
                        {proj.summary}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {proj.techStack.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded bg-surface-container text-[11px] font-code text-on-surface-variant"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-outline-variant/15 flex items-center justify-between text-xs">
                    <span className="font-code uppercase tracking-wider text-outline">
                      {proj.isSample ? 'Case Study Sample' : proj.client}
                    </span>
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-tertiary"
                    >
                      <span>View Details</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {section.primaryCtaLabel && (
              <div className="text-center">
                <Link
                  href={section.primaryCtaUrl || '/projects'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/35 text-sm font-medium text-on-surface transition-colors"
                >
                  <span>{section.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 text-primary" />
                </Link>
              </div>
            )}
          </div>
        </section>
      );
    }

    case 'products_suite':
      return (
        <section
          id={section.anchorId}
          className={`${pad} bg-surface-container-low/35 border-y border-outline-variant/10`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              {section.eyebrow && (
                <p className="font-code text-xs uppercase tracking-widest text-primary">
                  {section.eyebrow}
                </p>
              )}
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-on-surface">
                {section.headline}
              </h2>
              <p className="text-sm text-on-surface-variant">{section.subheadline}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {products.slice(0, 3).map((prod) => (
                <div
                  key={prod.id}
                  className="rounded-2xl bg-surface-container border border-outline-variant/25 p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-10 h-10 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center">
                        <Code2 className="w-5 h-5" />
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-[11px] font-code text-primary border border-outline-variant/25">
                        {prod.statusCategory}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-on-surface">{prod.name}</h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {prod.summary}
                    </p>
                    <ul className="space-y-2">
                      {prod.features.slice(0, 2).map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-on-surface-variant"
                        >
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-outline-variant/15 flex items-center justify-between text-xs">
                    <span className="font-code text-outline">{prod.version}</span>
                    <Link
                      href="/solutions"
                      className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-tertiary"
                    >
                      <span>{prod.ctaLabel || 'Explore Spec'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'tech_stack':
      return (
        <section id={section.anchorId} className={pad}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                {section.eyebrow && (
                  <p className="font-code text-xs uppercase tracking-widest text-primary">
                    {section.eyebrow}
                  </p>
                )}
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-on-surface">
                  {section.headline}
                </h2>
              </div>
              <p className="text-sm text-on-surface-variant max-w-md">{section.subheadline}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {(section.items || []).map((col) => (
                <div
                  key={col.id}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5 space-y-4"
                >
                  <h3 className="font-code text-xs uppercase tracking-wider text-primary font-semibold">
                    {col.title}
                  </h3>
                  <ul className="space-y-2.5">
                    {(col.tagList || []).map((entry) => {
                      const [tech, tier] = entry.split('::');
                      return (
                        <li
                          key={entry}
                          className="flex items-center justify-between text-xs border-b border-outline-variant/10 pb-1.5"
                        >
                          <span className="text-on-surface font-medium">{tech}</span>
                          {tier && <span className="font-code text-[10px] text-outline">{tier}</span>}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'cta_banner':
      return (
        <section id={section.anchorId} className={pad}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative rounded-3xl bg-gradient-to-br from-surface-container-low via-surface-container to-primary-container/20 border border-primary/30 p-8 sm:p-12 text-center overflow-hidden shadow-2xl">
              <div className="relative z-10 space-y-6">
                {section.eyebrow && (
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-surface-container-lowest/70 border border-outline-variant/30 text-xs font-code text-primary">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>{section.eyebrow}</span>
                  </div>
                )}

                <h2 className="font-display text-3xl sm:text-5xl font-bold text-on-surface max-w-3xl mx-auto leading-tight">
                  {section.headline}{' '}
                  {section.highlightText && (
                    <span className="text-primary">{section.highlightText}</span>
                  )}
                </h2>

                <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
                  {section.subheadline}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  {section.primaryCtaLabel && (
                    <Link
                      href={section.primaryCtaUrl || '/contact'}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm shadow-[0_0_24px_rgba(118,43,238,0.45)] hover:opacity-95 transition-opacity"
                    >
                      <span>{section.primaryCtaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                  {section.secondaryCtaLabel && (
                    <Link
                      href={section.secondaryCtaUrl || '/contact'}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-surface-container-lowest/80 hover:bg-surface-container border border-outline-variant/40 text-on-surface font-semibold text-sm transition-colors"
                    >
                      <span>{section.secondaryCtaLabel}</span>
                    </Link>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs font-code text-outline">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                    NDA Protected Consultations
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    Direct Solutions Architect Access
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      );

    case 'rich_text':
    default:
      return (
        <section id={section.anchorId} className={pad}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-8 space-y-4">
              {section.eyebrow && (
                <p className="font-code text-xs uppercase tracking-widest text-primary">
                  {section.eyebrow}
                </p>
              )}
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
                {section.headline}
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                {section.subheadline}
              </p>
              {section.bodyText && (
                <p className="text-sm text-on-surface-variant/90 leading-relaxed whitespace-pre-line">
                  {section.bodyText}
                </p>
              )}
              {section.primaryCtaLabel && (
                <div className="pt-2">
                  <Link
                    href={section.primaryCtaUrl || '/contact'}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-container text-on-primary-container text-sm font-medium"
                  >
                    <span>{section.primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      );
  }
}
