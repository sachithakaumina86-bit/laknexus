'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  ArrowUpRight,
  Bell,
  Boxes,
  Columns3,
  FileCode2,
  FileText,
  FolderKanban,
  Globe,
  ImageIcon,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Palette,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Terminal,
  User,
  X,
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { LnEmblem } from '@/components/brand/LnEmblem';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { listAllProjectsAdmin, listEnquiriesAdmin } from '@/lib/firestore-data';
import type { EnquiryRecord, PortfolioProject } from '@/lib/types';

interface AdminShellProps {
  breadcrumb: string;
  activeNav?: string;
  children: React.ReactNode;
}

export function AdminShell({ breadcrumb, activeNav, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authReady, isAdmin, adminRole, adminChecking, signOutUser } = useFirebase();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    projects: PortfolioProject[];
    enquiries: EnquiryRecord[];
  }>({ projects: [], enquiries: [] });

  useEffect(() => {
    if (authReady && !adminChecking && (!user || !isAdmin)) {
      router.replace('/admin/login');
    }
  }, [authReady, adminChecking, user, isAdmin, router]);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const q = query(collection(db, 'enquiries'), where('status', '==', 'new'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setUnreadCount(snap.size);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'enquiries');
      }
    );
    return () => unsub();
  }, [authReady, isAdmin]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!cmdOpen || !isAdmin) return;
    let active = true;
    Promise.all([listAllProjectsAdmin(), listEnquiriesAdmin()])
      .then(([projects, enquiries]) => {
        if (active) setSearchResults({ projects, enquiries });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [cmdOpen, isAdmin]);

  if (!authReady || adminChecking) {
    return (
      <div className="min-h-screen bg-surface-container-lowest text-on-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center border border-outline-variant/30 animate-pulse">
            <LnEmblem size="sm" />
          </div>
          <p className="font-code text-xs text-on-surface-variant tracking-wider uppercase">
            Verifying Administrative Session...
          </p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-surface-container-lowest text-on-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-surface-container-low border border-outline-variant/30 p-8 text-center space-y-4">
          <ShieldCheck className="w-10 h-10 text-primary mx-auto" />
          <h1 className="font-display text-xl font-bold">Administrative Access Required</h1>
          <p className="text-sm text-on-surface-variant">
            Redirecting to the LakNexus Admin authentication portal.
          </p>
          <Link
            href="/admin/login"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-primary-container text-on-primary-container text-sm font-medium"
          >
            Go to Admin Login
          </Link>
        </div>
      </div>
    );
  }

  const currentKey = activeNav || pathname || '';

  const navLinkClass = (match: string) => {
    const active = currentKey === match || (match !== '/admin/dashboard' && currentKey.startsWith(match));
    return active
      ? 'flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg bg-primary-container text-on-primary-container font-medium text-sm transition-all'
      : 'flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface text-sm transition-all';
  };

  const qLower = cmdQuery.trim().toLowerCase();
  const filteredProjects = searchResults.projects
    .filter((p) => !qLower || p.title.toLowerCase().includes(qLower) || p.client.toLowerCase().includes(qLower))
    .slice(0, 5);
  const filteredEnquiries = searchResults.enquiries
    .filter(
      (e) =>
        !qLower ||
        e.fullName.toLowerCase().includes(qLower) ||
        e.company.toLowerCase().includes(qLower) ||
        e.workEmail.toLowerCase().includes(qLower)
    )
    .slice(0, 5);

  const sidebarBody = (
    <div className="flex flex-col h-full justify-between py-4 px-3 bg-surface-container-lowest border-r border-outline-variant/15">
      <div className="space-y-5 overflow-y-auto no-scrollbar">
        <div className="px-2 flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center border border-outline-variant/30">
              <LnEmblem size="sm" className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-base text-on-surface">LakNexus</span>
          </Link>
          <span className="px-2 py-0.5 rounded-full bg-surface-container text-[10px] font-code text-primary border border-outline-variant/25">
            ADMIN CONSOLE
          </span>
        </div>

        <div className="space-y-1.5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-outline">Core</p>
          <Link href="/admin/dashboard" className={navLinkClass('/admin/dashboard')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <LayoutDashboard className="w-4 h-4 text-primary shrink-0" />
              <span>Dashboard (Overview)</span>
            </span>
          </Link>
          <Link href="/admin/logs" className={navLinkClass('/admin/logs')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-primary shrink-0" />
              <span>Activity Logs</span>
            </span>
          </Link>
        </div>

        <div className="space-y-1.5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-outline">
            Content &amp; CMS
          </p>
          <Link href="/admin/pages" className={navLinkClass('/admin/pages')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <FileCode2 className="w-4 h-4 text-primary shrink-0" />
              <span>Pages (Page Builder)</span>
            </span>
          </Link>
          <Link href="/admin/services" className={navLinkClass('/admin/services')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <Layers className="w-4 h-4 text-primary shrink-0" />
              <span>Services Manager</span>
            </span>
          </Link>
          <Link href="/admin/projects" className={navLinkClass('/admin/projects')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <FolderKanban className="w-4 h-4 text-primary shrink-0" />
              <span>Projects &amp; Portfolio</span>
            </span>
          </Link>
          <Link href="/admin/products" className={navLinkClass('/admin/products')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <Boxes className="w-4 h-4 text-primary shrink-0" />
              <span>Products / Solutions</span>
            </span>
          </Link>
          <Link href="/admin/settings?tab=blog" className={navLinkClass('tab:blog')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 text-primary shrink-0" />
              <span>Blog / Articles</span>
            </span>
          </Link>
          <Link href="/admin/settings?tab=media" className={navLinkClass('tab:media')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <ImageIcon className="w-4 h-4 text-primary shrink-0" />
              <span>Media Library</span>
            </span>
          </Link>
        </div>

        <div className="space-y-1.5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-outline">
            Intake &amp; CRM
          </p>
          <Link href="/admin/enquiries" className={navLinkClass('/admin/enquiries')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <Inbox className="w-4 h-4 text-primary shrink-0" />
              <span>Enquiries</span>
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
              {String(unreadCount).padStart(2, '0')}
            </span>
          </Link>
        </div>

        <div className="space-y-1.5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-outline">
            Configuration
          </p>
          <Link href="/admin/settings?tab=navigation" className={navLinkClass('tab:navigation')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <Menu className="w-4 h-4 text-primary shrink-0" />
              <span>Navigation Menus</span>
            </span>
          </Link>
          <Link href="/admin/settings?tab=appearance" className={navLinkClass('tab:appearance')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <Palette className="w-4 h-4 text-primary shrink-0" />
              <span>Appearance &amp; Branding</span>
            </span>
          </Link>
          <Link href="/admin/settings?tab=header-footer" className={navLinkClass('tab:header-footer')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <Columns3 className="w-4 h-4 text-primary shrink-0" />
              <span>Header &amp; Footer</span>
            </span>
          </Link>
          <Link href="/admin/settings?tab=seo" className={navLinkClass('tab:seo')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-primary shrink-0" />
              <span>SEO Management</span>
            </span>
          </Link>
          <Link href="/admin/settings?tab=users" className={navLinkClass('tab:users')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span>Admin Users &amp; Roles</span>
            </span>
          </Link>
          <Link href="/admin/settings?tab=system" className={navLinkClass('tab:system')} onClick={() => setMobileDrawer(false)}>
            <span className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-primary shrink-0" />
              <span>System Settings</span>
            </span>
          </Link>
        </div>
      </div>

      <div className="pt-4 space-y-2 border-t border-outline-variant/15">
        <Link
          href="/"
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors font-code text-xs"
        >
          <span>View Public Site</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-container-low">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-on-surface truncate">
                {user.displayName || user.email}
              </p>
              <p className="text-[11px] text-on-surface-variant capitalize">
                {(adminRole || 'admin').replace('_', ' ')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={signOutUser}
            title="Sign Out"
            aria-label="Sign Out"
            className="text-on-surface-variant hover:text-error transition-colors p-1"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-50">{sidebarBody}</aside>

      {/* Mobile Sidebar Drawer */}
      {mobileDrawer && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 h-full">{sidebarBody}</div>
          <button
            type="button"
            aria-label="Close sidebar"
            className="flex-1 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileDrawer(false)}
          />
        </div>
      )}

      <div className="lg:pl-64">
        <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-surface-container-lowest/90 backdrop-blur-xl border-b border-outline-variant/15 z-40 flex items-center justify-between px-4 sm:px-6 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawer(true)}
              className="lg:hidden p-2 rounded-lg bg-surface-container text-on-surface"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 font-code text-xs sm:text-sm text-on-surface-variant truncate">
              <Terminal className="w-4 h-4 text-primary shrink-0" />
              <span>Console</span>
              <span className="text-outline">/</span>
              <span className="text-on-surface font-semibold truncate">{breadcrumb}</span>
            </div>
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden md:flex items-center gap-2 bg-surface-container-low text-outline hover:text-on-surface text-xs px-3 py-1.5 rounded-lg border border-outline-variant/25 w-72 text-left transition-colors"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="flex-1 truncate">Search pages, projects, enquiries...</span>
              <span className="font-code text-[10px] px-1.5 py-0.5 rounded bg-surface-container">
                Cmd+K
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container font-code text-[11px] text-on-surface-variant border border-outline-variant/20">
              <span>FIRESTORE LIVE</span>
              <span className="text-outline">•</span>
              <span className="text-primary font-semibold">RBAC VERIFIED</span>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setCreateOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary-container hover:bg-secondary-container transition-all text-xs font-semibold shadow-[0_0_14px_rgba(118,43,238,0.35)]"
              >
                <Plus className="w-4 h-4" />
                <span>Create New</span>
              </button>
              {createOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl bg-surface-container-low border border-outline-variant/30 shadow-2xl py-1.5 z-50">
                  <Link
                    href="/admin/projects?create=1"
                    onClick={() => setCreateOpen(false)}
                    className="block px-4 py-2 text-xs text-on-surface hover:bg-surface-container-high"
                  >
                    + New Portfolio Project
                  </Link>
                  <Link
                    href="/admin/services?create=1"
                    onClick={() => setCreateOpen(false)}
                    className="block px-4 py-2 text-xs text-on-surface hover:bg-surface-container-high"
                  >
                    + New Service Core
                  </Link>
                  <Link
                    href="/admin/products?create=1"
                    onClick={() => setCreateOpen(false)}
                    className="block px-4 py-2 text-xs text-on-surface hover:bg-surface-container-high"
                  >
                    + New Solution / Product
                  </Link>
                  <Link
                    href="/admin/pages"
                    onClick={() => setCreateOpen(false)}
                    className="block px-4 py-2 text-xs text-on-surface hover:bg-surface-container-high"
                  >
                    Edit Page Builder CMS
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/admin/enquiries"
              className="relative p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
              aria-label="Unread enquiries"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-tertiary-container" />
              )}
            </Link>
          </div>
        </header>

        <main className="pt-16 min-h-screen">{children}</main>
      </div>

      {/* Cmd+K Quick Jump Modal */}
      {cmdOpen && (
        <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-24 px-4">
          <div className="max-w-xl w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-outline-variant/20">
              <Search className="w-4 h-4 text-primary shrink-0" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Search projects, enquiries, or jump to CMS pages..."
                className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-outline focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="text-outline hover:text-on-surface"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-3 space-y-4">
              <div>
                <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-outline mb-1.5">
                  Admin Destinations
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'Page Builder CMS', href: '/admin/pages' },
                    { label: 'Portfolio Manager', href: '/admin/projects' },
                    { label: 'Enquiries CRM', href: '/admin/enquiries' },
                    { label: 'Services Manager', href: '/admin/services' },
                  ].map((d) => (
                    <Link
                      key={d.href}
                      href={d.href}
                      onClick={() => setCmdOpen(false)}
                      className="px-3 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-xs text-on-surface"
                    >
                      {d.label}
                    </Link>
                  ))}
                </div>
              </div>

              {filteredProjects.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-outline mb-1.5">
                    Projects
                  </p>
                  <div className="space-y-1">
                    {filteredProjects.map((p) => (
                      <Link
                        key={p.id}
                        href="/admin/projects"
                        onClick={() => setCmdOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-surface-container text-xs"
                      >
                        <span className="font-medium text-on-surface">{p.title}</span>
                        <span className="text-outline">{p.category}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {filteredEnquiries.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-outline mb-1.5">
                    Enquiries
                  </p>
                  <div className="space-y-1">
                    {filteredEnquiries.map((e) => (
                      <Link
                        key={e.id}
                        href="/admin/enquiries"
                        onClick={() => setCmdOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-surface-container text-xs"
                      >
                        <span className="font-medium text-on-surface">
                          {e.fullName} — {e.company || e.workEmail}
                        </span>
                        <span className="text-primary">{e.budgetScope}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
