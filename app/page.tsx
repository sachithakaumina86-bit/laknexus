'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, ArrowLeft } from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { CmsSectionRenderer } from '@/components/public/CmsSectionRenderer';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import {
  getDraftCmsPage,
  getPublishedCmsPage,
  listPublishedProjects,
  listVisibleProducts,
} from '@/lib/firestore-data';
import { DEFAULT_CMS_PAGES, DEFAULT_PRODUCTS, DEFAULT_PROJECTS } from '@/lib/seed-data';
import type { CmsPageDocument, PortfolioProject, ProprietaryProduct } from '@/lib/types';

export default function HomePage() {
  const { authReady, isAdmin } = useFirebase();
  const [pageDoc, setPageDoc] = useState<CmsPageDocument>(DEFAULT_CMS_PAGES.home);
  const [projects, setProjects] = useState<PortfolioProject[]>(DEFAULT_PROJECTS);
  const [products, setProducts] = useState<ProprietaryProduct[]>(DEFAULT_PRODUCTS);
  const [isDraftPreview, setIsDraftPreview] = useState(false);

  useEffect(() => {
    const wantsDraft =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('preview') === 'draft';

    let active = true;

    async function load() {
      try {
        const [projList, prodList] = await Promise.all([
          listPublishedProjects(),
          listVisibleProducts(),
        ]);
        if (active) {
          setProjects(projList);
          setProducts(prodList);
        }

        if (wantsDraft && authReady && isAdmin) {
          const draft = await getDraftCmsPage('home');
          if (active) {
            setPageDoc(draft);
            setIsDraftPreview(true);
          }
        } else {
          const published = await getPublishedCmsPage('home');
          if (active) {
            setPageDoc(published);
            setIsDraftPreview(false);
          }
        }
      } catch {
        // Fallback defaults remain rendered gracefully
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <PublicHeader />

      {isDraftPreview && (
        <div className="fixed top-20 inset-x-0 z-40 bg-primary-container/95 text-on-primary-container border-b border-primary/40 px-4 py-2 text-xs flex items-center justify-center gap-4 backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Eye className="w-4 h-4" />
            CMS Draft Preview Mode — Unreleased edits shown to authenticated admin only
          </span>
          <Link
            href="/admin/pages"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container-lowest/90 text-on-surface hover:text-primary font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Page Builder
          </Link>
        </div>
      )}

      <main className={`flex-1 ${isDraftPreview ? 'pt-28' : 'pt-20'}`}>
        {pageDoc.sections
          .filter((sec) => sec.visible)
          .map((section) => (
            <CmsSectionRenderer
              key={section.id}
              section={section}
              projects={projects}
              products={products}
            />
          ))}
      </main>

      <PublicFooter />
    </div>
  );
}
