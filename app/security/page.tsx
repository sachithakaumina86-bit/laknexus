import React from 'react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';

export default function SecurityPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <PublicHeader />
      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="font-code text-xs uppercase tracking-widest text-primary">Trust &amp; Engineering</p>
          <h1 className="font-display text-4xl font-bold">Security Architecture</h1>
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-4 text-sm text-on-surface-variant leading-relaxed">
            <p>
              Administrative access to LakNexus CMS, portfolio records, and client enquiry CRM is
              protected by Google Authentication and verified Role-Based Access Control (RBAC)
              enforced via Firestore security rules.
            </p>
            <p>
              Public visitors may submit enquiries and developer sandbox requests without read
              privileges over other users&apos; records or unpublished CMS drafts.
            </p>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
