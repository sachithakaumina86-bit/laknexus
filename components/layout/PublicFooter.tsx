'use client';

import React from 'react';
import Link from 'next/link';
import { Facebook, Instagram, MessageCircle, Music2 } from 'lucide-react';
import { LnEmblem } from '@/components/brand/LnEmblem';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import {
  OFFICIAL_FACEBOOK_URL,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_TIKTOK_URL,
  OFFICIAL_WHATSAPP_NUMBER,
  OFFICIAL_WHATSAPP_URL,
} from '@/lib/seed-data';

function hasConfiguredSocialUrl(url: string | undefined): url is string {
  return Boolean(url && /^https?:\/\//i.test(url.trim()));
}

export function PublicFooter() {
  const { siteSettings } = useFirebase();
  const whatsappNumber = siteSettings.whatsappNumber || OFFICIAL_WHATSAPP_NUMBER;
  const whatsappUrl = siteSettings.whatsappUrl || OFFICIAL_WHATSAPP_URL;

  const socialChannels = [
    {
      label: 'Facebook',
      href: siteSettings.facebookUrl || OFFICIAL_FACEBOOK_URL,
      icon: <Facebook className="w-4 h-4" />,
    },
    {
      label: 'Instagram',
      href: siteSettings.instagramUrl || OFFICIAL_INSTAGRAM_URL,
      icon: <Instagram className="w-4 h-4" />,
    },
    {
      label: 'TikTok',
      href: siteSettings.tiktokUrl || OFFICIAL_TIKTOK_URL,
      icon: <Music2 className="w-4 h-4" />,
    },
  ];

  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant/15 text-on-surface-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center border border-outline-variant/30">
                <LnEmblem size="sm" />
              </div>
              <span className="font-display font-bold text-lg text-on-surface">
                {siteSettings.brandName || 'LakNexus'}
              </span>
            </Link>
            <p className="font-code text-xs uppercase tracking-widest text-primary">
              Where Technology Meets Innovation
            </p>
            <p className="text-sm text-on-surface-variant max-w-sm leading-relaxed">
              {siteSettings.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {socialChannels.map((channel) =>
                hasConfiguredSocialUrl(channel.href) ? (
                  <a
                    key={channel.label}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={channel.label}
                    title={channel.label}
                    className="w-9 h-9 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                  >
                    {channel.icon}
                  </a>
                ) : (
                  <span
                    key={channel.label}
                    role="img"
                    aria-label={`${channel.label} (pending configuration)`}
                    title={`${channel.label} — Pending configuration`}
                    className="w-9 h-9 rounded-lg bg-surface-container/60 border border-outline-variant/20 flex items-center justify-center text-outline cursor-default"
                  >
                    {channel.icon}
                  </span>
                )
              )}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp ${whatsappNumber}`}
                className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-xs font-code text-on-surface-variant hover:text-primary transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-primary" />
                <span>{whatsappNumber}</span>
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-display font-semibold text-sm text-on-surface mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              {siteSettings.headerLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-sm text-on-surface mb-4">Services</h3>
            <ul className="space-y-2.5 text-sm">
              {siteSettings.footerServices.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-sm text-on-surface mb-4">Solutions</h3>
            <ul className="space-y-2.5 text-sm mb-6">
              {siteSettings.footerSolutions.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="font-display font-semibold text-sm text-on-surface mb-3">
              Legal &amp; Portal
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/privacy-policy" className="hover:text-primary transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-primary transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/security" className="hover:text-primary transition-colors">
                  Security
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-outline-variant/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-outline">
          <p>&copy; {new Date().getFullYear()} LakNexus Technologies. All rights reserved.</p>
          <p className="font-code">Built with precision software engineering.</p>
        </div>
      </div>
    </footer>
  );
}
