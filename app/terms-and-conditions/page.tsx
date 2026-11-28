import React from 'react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <PublicHeader />
      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="font-code text-xs uppercase tracking-widest text-primary">Legal &amp; Engagement</p>
          <h1 className="font-display text-4xl font-bold">Terms &amp; Conditions</h1>
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-4 text-sm text-on-surface-variant leading-relaxed">
            <p>
              Information published on this corporate website, including architecture previews,
              reference case study samples, and product roadmaps, is provided for informational and
              scoping purposes.
            </p>
            <p>
              Formal project deliverables, timelines, intellectual property transfer, and support
              commitments are governed exclusively by signed Master Services Agreements (MSA) and
              Statements of Work (SOW).
            </p>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
