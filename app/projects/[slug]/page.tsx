'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { SmartImage } from '@/components/ui/SmartImage';
import { listPublishedProjects } from '@/lib/firestore-data';
import { DEFAULT_PROJECTS, STITCH_IMAGES } from '@/lib/seed-data';
import type { PortfolioProject } from '@/lib/types';

export default function ProjectDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const [project, setProject] = useState<PortfolioProject | null>(
    DEFAULT_PROJECTS.find((p) => p.slug === slug) || null
  );
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await listPublishedProjects();
        const found = list.find((p) => p.slug === slug) || null;
        if (active) {
          setProject(found);
          setLoaded(true);
        }
      } catch {
        if (active) setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <PublicHeader />
      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-code text-primary hover:text-tertiary"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio Repository</span>
          </Link>

          {!project && loaded ? (
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/30 p-12 text-center space-y-4">
              <h1 className="font-display text-2xl font-bold">Case Study Not Found</h1>
              <p className="text-sm text-on-surface-variant">
                This project blueprint is unavailable or unpublished.
              </p>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-container text-on-primary-container text-sm font-medium"
              >
                Browse Published Projects
              </Link>
            </div>
          ) : (
            project && (
              <article className="space-y-8">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs font-code">
                    <span className="px-3 py-1 rounded-full bg-primary-container/25 border border-primary/30 text-primary">
                      {project.category}
                    </span>
                    <span className="text-outline">
                      {project.isSample ? 'Case Study Sample' : project.client}
                    </span>
                    <span className="text-outline">•</span>
                    <span className="text-on-surface-variant">{project.version}</span>
                  </div>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold">{project.title}</h1>
                  <p className="text-base sm:text-lg text-on-surface-variant leading-relaxed">
                    {project.summary}
                  </p>
                </div>

                <div className="relative h-72 sm:h-96 rounded-3xl overflow-hidden border border-outline-variant/30 bg-surface-container">
                  <SmartImage
                    src={project.imageUrl || STITCH_IMAGES.projNovaCommerce}
                    alt={project.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 960px"
                    priority
                    fallbackLabel={project.title}
                    className="object-cover"
                  />
                </div>

                {project.metrics && project.metrics.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {project.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-5"
                      >
                        <p className="font-code text-[11px] uppercase text-outline">{m.label}</p>
                        <p className="text-xl font-bold text-primary mt-1">{m.value}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3">
                    <h2 className="font-display text-xl font-bold flex items-center gap-2">
                      <Layers className="w-5 h-5 text-primary" />
                      Challenge &amp; Bottlenecks
                    </h2>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {project.challenge || project.summary}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3">
                    <h2 className="font-display text-xl font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                      Engineered Solution
                    </h2>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {project.architecture || project.description}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-surface-container border border-outline-variant/25 p-6 space-y-3">
                  <h2 className="font-code text-xs uppercase tracking-wider text-primary">
                    Technology Stack
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/25 text-xs font-code text-on-surface"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-gradient-to-r from-surface-container-low to-primary-container/20 border border-primary/30 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-bold">
                      Planning a similar system architecture?
                    </h3>
                    <p className="text-sm text-on-surface-variant mt-1">
                      Share your technical scope with our solutions architects.
                    </p>
                  </div>
                  <Link
                    href={`/contact?service=${encodeURIComponent(project.category)}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm shrink-0"
                  >
                    <span>Start Discovery Brief</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            )
          )}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
