'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import {
  auth,
  BOOTSTRAP_SUPER_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '@/lib/firebase';
import { ensureInitialCmsSeed, getPublishedSiteSettings } from '@/lib/firestore-data';
import { DEFAULT_SITE_SETTINGS } from '@/lib/seed-data';
import type { AdminRole, SiteSettings } from '@/lib/types';

export type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminRole: AdminRole | null;
  adminChecking: boolean;
  authError: string | null;
  siteSettings: SiteSettings;
  refreshSiteSettings: () => Promise<void>;
  signInWithGoogle: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  showToast: (message: string, variant?: ToastVariant) => void;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [adminChecking, setAdminChecking] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshSiteSettings = useCallback(async () => {
    try {
      const settings = await getPublishedSiteSettings();
      setSiteSettings(settings);
    } catch {
      // Keep default fallback if read fails transiently
    }
  }, []);

  useEffect(() => {
    let active = true;
    testConnection();
    getPublishedSiteSettings()
      .then((settings) => {
        if (active) setSiteSettings(settings);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const verifyAndSyncAdmin = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setIsAdmin(false);
      setAdminRole(null);
      setAdminChecking(false);
      return;
    }

    setAdminChecking(true);
    setAuthError(null);
    const email = firebaseUser.email ?? '';
    const verified = firebaseUser.emailVerified;
    const isBootstrap = verified && email === BOOTSTRAP_SUPER_ADMIN_EMAIL;

    try {
      let resolvedAdmin = false;
      let resolvedRole: AdminRole | null = null;

      if (isBootstrap) {
        resolvedAdmin = true;
        resolvedRole = 'super_admin';
        const adminRef = doc(db, 'admins', firebaseUser.uid);
        const adminSnap = await getDoc(adminRef);
        if (!adminSnap.exists()) {
          await setDoc(adminRef, {
            uid: firebaseUser.uid,
            email,
            displayName: firebaseUser.displayName || 'LakNexus Super Admin',
            role: 'super_admin',
            addedBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } else if (verified) {
        const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
        if (adminSnap.exists()) {
          resolvedAdmin = true;
          resolvedRole = (adminSnap.data().role as AdminRole) || 'admin';
        }
      }

      if (resolvedAdmin) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        const displayName = firebaseUser.displayName || email.split('@')[0] || 'Admin';
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: firebaseUser.uid,
            email,
            displayName: displayName.slice(0, 120),
            photoUrl: (firebaseUser.photoURL || '').slice(0, 1000),
            role: resolvedRole || 'admin',
            status: 'active',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          });
        } else {
          await updateDoc(userRef, {
            displayName: displayName.slice(0, 120),
            photoUrl: (firebaseUser.photoURL || '').slice(0, 1000),
            updatedAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          });
        }

        await ensureInitialCmsSeed({
          uid: firebaseUser.uid,
          name: displayName,
          email,
        });
      } else {
        setAuthError(
          `Signed in as ${email || 'user'}, which does not have LakNexus admin privileges.`
        );
      }

      setIsAdmin(resolvedAdmin);
      setAdminRole(resolvedRole);
    } catch (error) {
      setIsAdmin(false);
      setAdminRole(null);
      setAuthError('Unable to verify administrative authorization.');
      handleFirestoreError(error, OperationType.GET, `admins/${firebaseUser.uid}`);
    } finally {
      setAdminChecking(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      void verifyAndSyncAdmin(nextUser);
    });
    return () => unsubscribe();
  }, [verifyAndSyncAdmin]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const cred = await signInWithPopup(auth, provider);
      await verifyAndSyncAdmin(cred.user);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.';
      setAuthError(msg);
      showToast('Authentication did not complete.', 'error');
      return false;
    }
  }, [showToast, verifyAndSyncAdmin]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
    setAdminRole(null);
    setAuthError(null);
    showToast('Signed out from LakNexus Admin.', 'info');
  }, [showToast]);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminRole,
        adminChecking,
        authError,
        siteSettings,
        refreshSiteSettings,
        signInWithGoogle,
        signOutUser,
        showToast,
      }}
    >
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#4a4456]/60 bg-[#1a1b26]/95 backdrop-blur-xl px-4 py-3 shadow-2xl text-sm text-[#e2e1f2]"
          >
            {toast.variant === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-[#d2bbff] shrink-0 mt-0.5" />
            )}
            {toast.variant === 'error' && (
              <AlertCircle className="w-4 h-4 text-[#ffb4ab] shrink-0 mt-0.5" />
            )}
            {toast.variant === 'info' && (
              <Info className="w-4 h-4 text-[#ddb8ff] shrink-0 mt-0.5" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-[#958da1] hover:text-[#e2e1f2] transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
