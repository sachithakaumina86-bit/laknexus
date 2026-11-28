'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Edit3,
  FolderKanban,
  Inbox,
  Layers,
  Plus,
  RefreshCw,
  ServerOff,
  Sparkles,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { SmartImage } from '@/components/ui/SmartImage';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import {
  listActivityLogsAdmin,
  listAllCmsPagesAndDrafts,
  listAllProjectsAdmin,
  listAllServicesAdmin,
  listEnquiriesAdmin,
} from '@/lib/firestore-data';
import { STITCH_IMAGES } from '@/lib/seed-data';
import type {
  ActivityLog,
  CmsPageDocument,
  EnquiryRecord,
  PortfolioProject,
  ServiceOffering,
} from '@/lib/types';

function toDateObj(ts: unknown): Date | null {
  if (!ts) return null;
  if (ts instanceof Date) return ts;
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate();
  }
  return null;
}

function formatRelative(ts: unknown): string {
  const d = toDateObj(ts);
  if (!d) return 'Just synced';
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return d.toLocaleDateString();
}

export default function AdminDashboardPage() {
  const { authReady, isAdmin } = useFirebase();
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [services, setServices] = useState<ServiceOffering[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [cmsLive, setCmsLive] = useState<Record<string, CmsPageDocument>>({});
  const [cmsDrafts, setCmsDrafts] = useState<Record<string, CmsPageDocument>>({});
  const [chartWindow, setChartWindow] = useState<'30D' | 'Quarter' | 'YTD'>('30D');
  const [loading, setLoading] = useState(true);
  const [nowMs] = useState(() => Date.now());

  async function loadAll() {
    setLoading(true);
    try {
      const [projList, srvList, enqList, logList, cmsBundle] = await Promise.all([
        listAllProjectsAdmin(),
        listAllServicesAdmin(),
        listEnquiriesAdmin(),
        listActivityLogsAdmin(12),
        listAllCmsPagesAndDrafts(),
      ]);
      setProjects(projList);
      setServices(srvList);
      setEnquiries(enqList);
      setLogs(logList);
      setCmsLive(cmsBundle.live);
      setCmsDrafts(cmsBundle.drafts);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;
    Promise.all([
      listAllProjectsAdmin(),
      listAllServicesAdmin(),
      listEnquiriesAdmin(),
      listActivityLogsAdmin(8),
      listAllCmsPagesAndDrafts(),
    ])
      .then(([projList, srvList, enqList, logList, cmsBundle]) => {
        if (!active) return;
        setProjects(projList);
        setServices(srvList);
        setEnquiries(enqList);
        setLogs(logList);
        setCmsLive(cmsBundle.live);
        setCmsDrafts(cmsBundle.drafts);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  const publishedProjects = projects.filter((p) => p.status === 'published').length;
  const stagingProjects = projects.filter((p) => p.status !== 'published').length;
  const activeServicesCount = services.filter((s) => s.isActive).length;
  const unreadEnquiries = enquiries.filter((e) => e.status === 'new').length;
  const highPriorityUnread = enquiries.filter(
    (e) => e.status === 'new' && (e.priority === 'high' || e.priority === 'critical')
  ).length;

  const velocityBuckets = useMemo(() => {
    const days = chartWindow === '30D' ? 30 : chartWindow === 'Quarter' ? 90 : 365;
    const bucketCount = 4;
    const bucketMs = (days * 86400000) / bucketCount;
    const labels =
      chartWindow === '30D'
        ? ['W01', 'W02', 'W03', 'W04 (Now)']
        : chartWindow === 'Quarter'
          ? ['P1', 'P2', 'P3', 'Current']
          : ['Q1', 'Q2', 'Q3', 'Q4'];

    const counts = [0, 0, 0, 0];
    for (const enq of enquiries) {
      const d = toDateObj(enq.createdAt);
      if (!d) {
        counts[3] += 1;
        continue;
      }
      const age = nowMs - d.getTime();
      if (age <= days * 86400000) {
        const idx = Math.min(3, Math.max(0, 3 - Math.floor(age / bucketMs)));
        counts[idx] += 1;
      }
    }
    const max = Math.max(1, ...counts);
    return labels.map((label, idx) => ({
      label,
      count: counts[idx],
      pct: Math.round((counts[idx] / max) * 100),
    }));
  }, [enquiries, chartWindow, nowMs]);

  const cmsRows = Object.values(cmsLive).slice(0, 6);

  return (
    <AdminShell breadcrumb="Overview" activeNav="/admin/dashboard">
      <div className="p-5 sm:p-8 max-w-[1440px] mx-auto space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-code text-xs uppercase tracking-widest text-primary">
              ADMIN CONSOLE // FIRESTORE CONNECTED
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-on-surface mt-1">
              Mission Control
            </h1>
          </div>
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-xs font-medium text-on-surface self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-primary ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Live Data</span>
          </button>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3">
            <div className="flex items-center justify-between text-xs text-outline">
              <span className="font-code uppercase">Total Projects</span>
              <FolderKanban className="w-4 h-4 text-primary" />
            </div>
            <p className="text-4xl font-bold text-on-surface">
              {String(projects.length).padStart(2, '0')}
            </p>
            <p className="text-xs text-on-surface-variant">
              {publishedProjects} Published • {stagingProjects} Draft/Archived
            </p>
          </div>

          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3">
            <div className="flex items-center justify-between text-xs text-outline">
              <span className="font-code uppercase">Active Services</span>
              <Layers className="w-4 h-4 text-primary" />
            </div>
            <p className="text-4xl font-bold text-on-surface">
              {String(activeServicesCount).padStart(2, '0')}
            </p>
            <p className="text-xs text-on-surface-variant">
              {services.length} Total configured in Services Manager
            </p>
          </div>

          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3">
            <div className="flex items-center justify-between text-xs text-outline">
              <span className="font-code uppercase">Unread Enquiries</span>
              <Inbox className="w-4 h-4 text-primary" />
            </div>
            <div className="flex items-baseline gap-2.5">
              <p className="text-4xl font-bold text-on-surface">
                {String(unreadEnquiries).padStart(2, '0')}
              </p>
              {highPriorityUnread > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-[11px] font-semibold">
                  {highPriorityUnread} High Priority
                </span>
              )}
            </div>
            <p className="text-xs text-on-surface-variant">
              {enquiries.length} Total intake briefs recorded
            </p>
          </div>

          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3">
            <div className="flex items-center justify-between text-xs text-outline">
              <span className="font-code uppercase">Edge Node Telemetry</span>
              <ServerOff className="w-4 h-4 text-outline" />
            </div>
            <p className="text-xl font-bold text-on-surface-variant">Unavailable</p>
            <p className="text-xs text-outline leading-relaxed">
              No external infrastructure monitoring source connected to this console.
            </p>
          </div>
        </div>

        {/* Main 12-Col Analytics & Shortcuts Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 8 Cols */}
          <div className="xl:col-span-8 space-y-6">
            {/* Enquiry Velocity Chart */}
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" />
                    <span>Enquiry Intake Velocity</span>
                  </h2>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    Derived live from Firestore inbound discovery records ({enquiries.length} total)
                  </p>
                </div>
                <div className="flex gap-1.5 bg-surface-container p-1 rounded-xl w-fit">
                  {(['30D', 'Quarter', 'YTD'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setChartWindow(w)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                        chartWindow === w
                          ? 'bg-primary-container text-on-primary-container'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {w === '30D' ? 'Past 30D' : w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 h-48 items-end pt-4 px-2 border-b border-outline-variant/20 pb-3">
                {velocityBuckets.map((b) => (
                  <div key={b.label} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-code text-xs text-primary font-semibold">{b.count}</span>
                    <div className="w-full max-w-[64px] bg-surface-container rounded-t-xl overflow-hidden h-32 flex items-end">
                      <div
                        className="w-full rounded-t-xl bg-gradient-to-t from-primary-container via-secondary-container to-tertiary transition-all duration-500"
                        style={{ height: `${Math.max(b.count > 0 ? 14 : 4, b.pct)}%` }}
                      />
                    </div>
                    <span className="font-code text-[11px] text-outline">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Content Pipeline & CMS Status */}
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 overflow-hidden">
              <div className="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold">
                    Active Content Pipeline &amp; CMS Status
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Published pages and pending Page Builder drafts
                  </p>
                </div>
                <Link
                  href="/admin/pages"
                  className="text-xs font-semibold text-primary hover:text-tertiary inline-flex items-center gap-1"
                >
                  <span>View All Pages</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-container/60 font-code uppercase text-[11px] text-outline border-b border-outline-variant/20">
                    <tr>
                      <th className="px-6 py-3">Page &amp; Route</th>
                      <th className="px-4 py-3">Revision</th>
                      <th className="px-4 py-3">Editor</th>
                      <th className="px-4 py-3">State</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/15">
                    {cmsRows.map((p) => {
                      const hasPendingDraft =
                        cmsDrafts[p.pageId] && cmsDrafts[p.pageId].status === 'draft';
                      return (
                        <tr key={p.pageId} className="hover:bg-surface-container/40">
                          <td className="px-6 py-3.5">
                            <p className="font-semibold text-on-surface">{p.title}</p>
                            <p className="font-code text-[11px] text-outline">{p.slug}</p>
                          </td>
                          <td className="px-4 py-3.5 font-code text-primary">v{p.version}</td>
                          <td className="px-4 py-3.5 text-on-surface-variant">
                            {p.updatedByName || 'Admin'}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-code ${
                                hasPendingDraft
                                  ? 'bg-primary-container/25 text-primary'
                                  : 'bg-surface-container text-on-surface-variant'
                              }`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                              {hasPendingDraft ? 'Draft Staged' : 'Published'}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <Link
                              href={`/admin/pages?page=${p.pageId}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-medium"
                            >
                              <Edit3 className="w-3 h-3 text-primary" />
                              <span>Quick Edit</span>
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Project Deliverables */}
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Recent Portfolio Deliverables</h2>
                <Link
                  href="/admin/projects"
                  className="text-xs font-code text-primary hover:text-tertiary"
                >
                  MANAGE REPOSITORY →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {projects.slice(0, 3).map((proj) => (
                  <Link
                    key={proj.id}
                    href="/admin/projects"
                    className="group relative h-36 rounded-xl overflow-hidden border border-outline-variant/25 bg-surface-container"
                  >
                    <SmartImage
                      src={proj.imageUrl || STITCH_IMAGES.deliverable1}
                      alt={proj.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 280px"
                      fallbackLabel={proj.title}
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/40 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="font-display font-bold text-sm text-on-surface truncate">
                        {proj.title}
                      </p>
                      <p className="font-code text-[11px] text-primary">
                        {proj.version} • {proj.status}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right 4 Cols */}
          <div className="xl:col-span-4 space-y-6">
            {/* Quick Action Hub */}
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-display text-base font-bold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Quick Action Hub
                </h2>
                <span className="font-code text-[10px] text-outline">Shortcuts</span>
              </div>

              <Link
                href="/admin/projects?create=1"
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-semibold text-sm shadow-[0_0_20px_rgba(118,43,238,0.3)]"
              >
                <span className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add New Project
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/admin/pages"
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-sm font-medium text-on-surface"
              >
                <span>Open Page Builder CMS</span>
                <ArrowRight className="w-4 h-4 text-outline" />
              </Link>

              <Link
                href="/admin/enquiries"
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-sm font-medium text-on-surface"
              >
                <span>Review Inbound Enquiries</span>
                <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold">
                  {String(unreadEnquiries).padStart(2, '0')}
                </span>
              </Link>
            </div>

            {/* Real-Time Audit Log */}
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  Audit Activity Log
                </h2>
                <Link href="/admin/logs" className="font-code text-[11px] text-primary">
                  Full Feed
                </Link>
              </div>

              {logs.length === 0 ? (
                <p className="text-xs text-outline py-4">
                  No administrative activity events recorded yet.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {logs.slice(0, 5).map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl bg-surface-container/60 border border-outline-variant/20 p-3 text-xs space-y-1"
                    >
                      <p className="text-on-surface font-medium">
                        <span className="text-primary">{log.actorName}</span> {log.action.toLowerCase()}{' '}
                        <span className="font-semibold">{log.targetLabel}</span>
                      </p>
                      <p className="text-[11px] text-outline">
                        {formatRelative(log.createdAt)} • {log.targetType}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Honest Infrastructure Telemetry State */}
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold">Server Health &amp; Edge Nodes</h2>
                <span className="px-2 py-0.5 rounded bg-surface-container font-code text-[10px] text-outline">
                  UNCONNECTED
                </span>
              </div>
              <div className="rounded-xl bg-surface-container border border-outline-variant/20 p-4 flex items-start gap-3 text-xs text-on-surface-variant">
                <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Infrastructure node latency and cluster RAM telemetry are unavailable until a
                  monitoring provider webhook or APM source is configured.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
