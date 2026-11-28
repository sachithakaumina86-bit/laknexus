import React from 'react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <PublicHeader />
      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="font-code text-xs uppercase tracking-widest text-primary">Legal &amp; Compliance</p>
          <h1 className="font-display text-4xl font-bold">Privacy Policy</h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            LakNexus Technologies collects project discovery details, contact emails, and optional
            technical brief attachments solely to evaluate engineering scope, respond to client
            enquiries, and coordinate requested consultations.
          </p>
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-4 text-sm text-on-surface-variant leading-relaxed">
            <h2 className="font-display text-lg font-semibold text-on-surface">
              Data Handling &amp; Access Controls
            </h2>
            <p>
              Inbound project briefs and specification files are access-restricted to authorized
              LakNexus engineering personnel. We do not sell, rent, or distribute enquiry data to
              third-party brokers.
            </p>
            <p>
              To request deletion or modification of an enquiry record submitted through this
              website, contact our engineering desk at{' '}
              <a href="mailto:laknexus@gmail.com" className="text-primary hover:underline">
                laknexus@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
