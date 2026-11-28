'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LnEmblem } from '@/components/brand/LnEmblem';
import { useFirebase } from '@/components/providers/FirebaseProvider';

export default function AdminIndexRedirectPage() {
  const router = useRouter();
  const { user, authReady, isAdmin, adminChecking } = useFirebase();

  useEffect(() => {
    if (!authReady || adminChecking) return;
    if (user && isAdmin) {
      router.replace('/admin/dashboard');
    } else {
      router.replace('/admin/login');
    }
  }, [authReady, adminChecking, user, isAdmin, router]);

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center border border-outline-variant/30 animate-pulse">
          <LnEmblem size="sm" />
        </div>
        <p className="font-code text-xs text-on-surface-variant tracking-wider uppercase">
          Routing to LakNexus Console...
        </p>
      </div>
    </div>
  );
}
