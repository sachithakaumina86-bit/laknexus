'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { LnEmblem } from '@/components/brand/LnEmblem';
import { useFirebase } from '@/components/providers/FirebaseProvider';

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, authReady, isAdmin, adminChecking, authError, signInWithGoogle, signOutUser } =
    useFirebase();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (authReady && !adminChecking && user && isAdmin) {
      router.replace('/admin/dashboard');
    }
  }, [authReady, adminChecking, user, isAdmin, router]);

  async function handleGoogleLogin() {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface relative flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full blur-[140px] bg-primary-container/25"
      />

      <div className="relative z-10 w-full max-w-md space-y-5">
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container border border-outline-variant/30 font-code text-[11px] uppercase tracking-wider text-primary">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span>Role-Based Access Control • Firebase Auth</span>
          </div>
        </div>

        <div className="rounded-3xl bg-surface-container-low/95 backdrop-blur-xl border border-outline-variant/35 p-7 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-container to-secondary-container p-3 mx-auto flex items-center justify-center shadow-[0_0_28px_rgba(118,43,238,0.45)]">
              <LnEmblem size="md" className="w-10 h-10" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
              LakNexus Admin Portal
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              Sign in with your authorized Google Workspace account to manage LakNexus CMS,
              portfolio projects, and client enquiry pipelines.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl bg-error-container/40 border border-error/40 p-4 space-y-3 text-xs text-error">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{authError}</p>
              </div>
              {user && !isAdmin && (
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface hover:text-error font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out &amp; Switch Account</span>
                </button>
              )}
            </div>
          )}

          <div className="space-y-4">
            <div className="rounded-xl bg-surface-container border border-outline-variant/25 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-on-surface-variant flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-primary" />
                  Authentication Provider
                </span>
                <span className="font-code text-[11px] text-primary">Google SSO Verified</span>
              </div>
              <p className="text-xs text-outline leading-relaxed">
                Session tokens and RBAC permissions are verified directly against Firebase Auth and
                Firestore security rules.
              </p>
            </div>

            <button
              type="button"
              disabled={signingIn || adminChecking}
              onClick={handleGoogleLogin}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm shadow-[0_0_24px_rgba(118,43,238,0.45)] hover:opacity-95 transition-opacity disabled:opacity-60"
            >
              <span>
                {signingIn || adminChecking
                  ? 'Verifying Administrative Credentials...'
                  : 'Sign In with Google'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="rounded-xl bg-surface-container/60 border border-outline-variant/20 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <KeyRound className="w-4 h-4 text-outline shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-on-surface-variant">
                    Hardware Passkey (FIDO2 / WebAuthn)
                  </p>
                  <p className="text-[11px] text-outline">
                    Not configured in this deployment — use Google SSO above
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-surface-container text-[10px] font-code text-outline shrink-0">
                Unavailable
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-surface-container-lowest/70 border border-outline-variant/25 p-4 flex items-start gap-3 text-xs text-on-surface-variant">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Authorized personnel only. Public self-registration is strictly disabled; unlisted
              accounts cannot read drafts, enquiries, or internal logs.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-outline px-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to LakNexus Public Site</span>
          </Link>
          <span className="font-code">RBAC Enforced</span>
        </div>
      </div>
    </div>
  );
}
