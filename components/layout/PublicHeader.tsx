'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, User, X } from 'lucide-react';
import { LnEmblem } from '@/components/brand/LnEmblem';
import { useFirebase } from '@/components/providers/FirebaseProvider';

export function PublicHeader() {
  const pathname = usePathname();
  const { siteSettings, isAdmin } = useFirebase();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-20 bg-surface-container-lowest/85 backdrop-blur-xl border-b border-outline-variant/15">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center border border-outline-variant/30 group-hover:border-primary/50 transition-colors shadow-[0_0_20px_rgba(118,43,238,0.2)]">
            <LnEmblem size="sm" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-on-surface">
            {siteSettings.brandName || 'LakNexus'}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {siteSettings.headerLinks.map((item) => {
            const isActive =
              item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors relative py-1 ${
                  isActive
                    ? 'text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-0.5 rounded-full bg-gradient-to-r from-primary-container to-tertiary" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/contact"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-medium text-sm shadow-[0_0_20px_rgba(118,43,238,0.35)] hover:opacity-95 transition-opacity"
          >
            Let&apos;s Talk
          </Link>
          <Link
            href={isAdmin ? '/admin/dashboard' : '/admin/login'}
            title={isAdmin ? 'Open Admin Console' : 'Admin Portal Login'}
            aria-label={isAdmin ? 'Open Admin Console' : 'Admin Portal Login'}
            className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant/30 flex items-center justify-center text-primary hover:bg-primary-container hover:text-on-primary-container transition-colors"
          >
            <User className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-9 h-9 rounded-lg bg-surface-container border border-outline-variant/30 flex items-center justify-center text-on-surface"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-surface-container-lowest/95 backdrop-blur-xl border-b border-outline-variant/20 px-4 py-4 space-y-2">
          {siteSettings.headerLinks.map((item) => {
            const isActive =
              item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-primary-container/25 text-primary'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="block text-center px-4 py-2.5 rounded-lg bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-medium text-sm"
          >
            Let&apos;s Talk
          </Link>
        </div>
      )}
    </header>
  );
}
