'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ExternalLink,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { SmartImage } from '@/components/ui/SmartImage';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import { getDraftCmsPage, getPublishedCmsPage, listPublishedProjects } from '@/lib/firestore-data';
import { DEFAULT_CMS_PAGES, DEFAULT_PROJECTS, STITCH_IMAGES } from '@/lib/seed-data';
import type { CmsPageDocument, PortfolioProject } from '@/lib/types';

const PORTFOLIO_CATEGORIES = [
  'All',
  'Enterprise SaaS',
  'Web Applications',
  'Logistics',
  'Mobile',
  'Fintech',
  'AI & Automation',
] as const;

export default function ProjectsPage() {
  const { authReady, isAdmin } = useFirebase();
  const [pageDoc, setPageDoc] = useState<CmsPageDocument>(DEFAULT_CMS_PAGES.projects);
  const [projects, setProjects] = useState<PortfolioProject[]>(DEFAULT_PROJECTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof PORTFOLIO_CATEGORIES)[number]>('All');
  const [inspectProject, setInspectProject] = useState<PortfolioProject | null>(null);

  useEffect(() => {
    const wantsDraft =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('preview') === 'draft';
    let active = true;
    (async () => {
      try {
        const [cms, list] = await Promise.all([
          wantsDraft && authReady && isAdmin
            ? getDraftCmsPage('projects')
            : getPublishedCmsPage('projects'),
          listPublishedProjects(),
        ]);
        if (active) {
          setPageDoc(cms);
          setProjects(list);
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
    pageDoc.sections.find((s) => s.id === 'prj-hero') || DEFAULT_CMS_PAGES.projects.sections[0];

  const q = searchTerm.trim().toLowerCase();
  const filtered = projects.filter((proj) => {
    const catMatch = selectedCategory === 'All' || proj.category === selectedCategory;
    if (!catMatch) return false;
    if (!q) return true;
    return (
      proj.title.toLowerCase().includes(q) ||
      proj.summary.toLowerCase().includes(q) ||
      proj.category.toLowerCase().includes(q) ||
      proj.techStack.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <PublicHeader />

      <main className="flex-1 pt-20">
        {/* Hero */}
        <section className="relative py-20 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/4 w-[480px] h-[480px] rounded-full blur-[130px] bg-primary-container/25"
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
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Published Blueprints', val: String(projects.length).padStart(2, '0') },
                { label: 'Architecture Domains', val: '6+' },
                { label: 'Delivery Discipline', val: 'Agile QA' },
                { label: 'Source Ownership', val: '100%' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5"
                >
                  <p className="font-code text-[11px] uppercase tracking-wider text-outline">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-bold text-primary mt-1">{stat.val}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Search & Filter Controls */}
        <section className="sticky top-20 z-30 bg-surface-container-lowest/90 backdrop-blur-xl border-y border-outline-variant/20 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title, React, TypeScript, Python..."
                className="w-full rounded-xl bg-surface-container border border-outline-variant/35 pl-10 pr-4 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {PORTFOLIO_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Case Study Grid */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {filtered.length === 0 ? (
              <div className="rounded-3xl bg-surface-container-low border border-outline-variant/25 p-12 text-center space-y-4">
                <Sparkles className="w-8 h-8 text-primary mx-auto" />
                <h2 className="font-display text-2xl font-bold">No matching projects found</h2>
                <p className="text-sm text-on-surface-variant max-w-md mx-auto">
                  Try searching for other core technologies like TypeScript, React, Docker, or
                  Python.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('All');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-container text-on-primary-container text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="rounded-2xl bg-surface-container-low border border-outline-variant/25 hover:border-primary/50 overflow-hidden flex flex-col justify-between transition-all group"
                  >
                    <div>
                      <div className="relative h-52 bg-surface-container">
                        <SmartImage
                          src={proj.imageUrl || STITCH_IMAGES.projNovaCommerce}
                          alt={proj.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          priority={idx < 3}
                          fallbackLabel={proj.title}
                          className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-surface-container-lowest/85 backdrop-blur-md font-code text-[11px] text-primary border border-outline-variant/30">
                          PRJ-{String(idx + 1).padStart(2, '0')}
                        </div>
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-surface-container-lowest/85 backdrop-blur-md font-code text-[11px] text-on-surface-variant border border-outline-variant/30">
                          {proj.category}
                        </div>
                      </div>

                      <div className="p-6 space-y-3">
                        <div className="flex items-center justify-between text-[11px] font-code text-outline">
                          <span>{proj.isSample ? 'CASE STUDY SAMPLE' : proj.client}</span>
                          <span>{proj.version}</span>
                        </div>
                        <h2 className="font-display text-xl font-bold text-on-surface">
                          {proj.title}
                        </h2>
                        <p className="text-sm text-on-surface-variant line-clamp-3 leading-relaxed">
                          {proj.summary}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {proj.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded bg-surface-container text-[11px] font-code text-on-surface-variant border border-outline-variant/15"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-outline-variant/15 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setInspectProject(proj)}
                        className="text-xs font-semibold text-primary hover:text-tertiary inline-flex items-center gap-1.5"
                      >
                        <span>View Case Study</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        href={`/projects/${proj.slug}`}
                        className="text-xs text-on-surface-variant hover:text-on-surface inline-flex items-center gap-1"
                      >
                        <span>Full Page</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Bottom Discovery CTA */}
        <section className="pb-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-br from-surface-container-low via-surface-container to-primary-container/20 border border-primary/30 p-8 sm:p-12 text-center space-y-5">
              <p className="font-code text-xs uppercase tracking-widest text-primary">
                Next-Gen Engineering Partnerships
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold max-w-3xl mx-auto">
                Looking to build a custom software solution for your enterprise?
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto">
                From greenfield architecture design to cloud modernization and AI pipeline
                integration, our engineering teams bring precision to your roadmap.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm"
                >
                  <span>Schedule Discovery Call</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/#tech-stack"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-container-lowest/80 border border-outline-variant/40 text-sm font-medium text-on-surface"
                >
                  Explore Engineering Stack
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Case Study Deep-Dive Modal */}
      {inspectProject && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
              <div>
                <p className="font-code text-[11px] uppercase text-primary">
                  Architecture Deep-Dive • {inspectProject.isSample ? 'Case Study Sample' : inspectProject.client}
                </p>
                <h3 className="font-display text-xl font-bold text-on-surface">
                  {inspectProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectProject(null)}
                className="text-outline hover:text-on-surface"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5 overflow-y-auto">
              <div className="relative h-52 rounded-xl overflow-hidden bg-surface-container border border-outline-variant/25">
                <SmartImage
                  src={inspectProject.imageUrl || STITCH_IMAGES.projNovaCommerce}
                  alt={inspectProject.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 640px"
                  priority
                  fallbackLabel={inspectProject.title}
                  className="object-cover"
                />
              </div>

              <div>
                <p className="font-code text-xs uppercase text-outline mb-2">Production Stack</p>
                <div className="flex flex-wrap gap-2">
                  {inspectProject.techStack.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-md bg-surface-container text-xs font-code text-primary border border-outline-variant/25"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3 text-sm text-on-surface-variant leading-relaxed">
                <div>
                  <p className="font-display font-semibold text-on-surface mb-1">
                    Engineering Impact &amp; Resolution
                  </p>
                  <p>{inspectProject.description || inspectProject.summary}</p>
                </div>
                {inspectProject.challenge && (
                  <div>
                    <p className="font-display font-semibold text-on-surface mb-1">
                      Core Challenge
                    </p>
                    <p>{inspectProject.challenge}</p>
                  </div>
                )}
                {inspectProject.architecture && (
                  <div>
                    <p className="font-display font-semibold text-on-surface mb-1">
                      Architectural Approach
                    </p>
                    <p>{inspectProject.architecture}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-outline-variant/20 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setInspectProject(null)}
                className="px-4 py-2 rounded-lg bg-surface-container text-xs font-medium text-on-surface"
              >
                Close Preview
              </button>
              <Link
                href={`/contact?service=${encodeURIComponent(inspectProject.category)}`}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold"
              >
                <span>Inquire About Similar Build</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  );
}
