'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Activity, RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import { listActivityLogsAdmin } from '@/lib/firestore-data';
import type { ActivityLog } from '@/lib/types';

function formatTimestamp(ts: unknown): string {
  if (!ts || typeof ts !== 'object') return 'Just now';
  const maybe = ts as { toDate?: () => Date; seconds?: number };
  if (typeof maybe.toDate === 'function') {
    return maybe.toDate().toLocaleString();
  }
  if (typeof maybe.seconds === 'number') {
    return new Date(maybe.seconds * 1000).toLocaleString();
  }
  return 'Recent';
}

export default function AdminActivityLogsPage() {
  const { authReady, isAdmin } = useFirebase();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  async function refreshLogs() {
    setLoading(true);
    try {
      const items = await listActivityLogsAdmin(120);
      setLogs(items);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;
    listActivityLogsAdmin(120)
      .then((items) => {
        if (active) setLogs(items);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  const targetTypes = useMemo(() => {
    const set = new Set<string>(logs.map((l) => l.targetType).filter(Boolean));
    return ['all', ...Array.from(set).sort()];
  }, [logs]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((log) => {
      const matchType = typeFilter === 'all' || log.targetType === typeFilter;
      const matchQuery =
        !q ||
        log.action.toLowerCase().includes(q) ||
        log.actorName.toLowerCase().includes(q) ||
        log.actorEmail.toLowerCase().includes(q) ||
        log.targetLabel.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [logs, typeFilter, searchQuery]);

  return (
    <AdminShell breadcrumb="Activity Logs" activeNav="/admin/logs">
      <div className="p-5 sm:p-8 max-w-[1440px] mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-code text-xs text-primary uppercase tracking-widest mb-1">
              IMMUTABLE AUDIT STREAM // APPEND-ONLY
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Administrative Activity Logs
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Append-only audit trail recording CMS publications, portfolio changes, enquiry updates, and RBAC events.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refreshLogs()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-xs font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-primary ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Feed</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl bg-surface-container-low border border-outline-variant/20 p-4">
          <div className="flex flex-wrap items-center gap-2">
            {targetTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-code transition-colors ${
                  typeFilter === type
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter actor, action, target..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-container border border-outline-variant/30 text-xs text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Feed Table */}
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-sm text-on-surface-variant">
              Fetching audit log stream...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Activity className="w-8 h-8 text-primary mx-auto" />
              <p className="text-sm text-on-surface-variant">No matching audit entries recorded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-outline-variant/20 text-[11px] font-code uppercase text-outline bg-surface-container/40">
                    <th className="px-5 py-3.5">Timestamp</th>
                    <th className="px-5 py-3.5">Operator</th>
                    <th className="px-5 py-3.5">Action</th>
                    <th className="px-5 py-3.5">Target</th>
                    <th className="px-5 py-3.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/15">
                  {filtered.map((log) => (
                    <tr key={log.id} className="hover:bg-surface-container/30">
                      <td className="px-5 py-3.5 font-code text-[11px] text-on-surface-variant whitespace-nowrap">
                        {formatTimestamp(log.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                          <div>
                            <p className="font-medium text-on-surface">{log.actorName}</p>
                            <p className="font-code text-[10px] text-outline">{log.actorEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-on-surface whitespace-nowrap">
                        {log.action}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-surface-container border border-outline-variant/25 font-code text-[11px] text-primary mr-2">
                          {log.targetType}
                        </span>
                        <span className="text-on-surface">{log.targetLabel}</span>
                      </td>
                      <td className="px-5 py-3.5 text-on-surface-variant max-w-md">
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
