'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  FileText,
  Inbox,
  Mail,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import {
  addEnquiryNoteAdmin,
  deleteEnquiryAdmin,
  getEnquiryAttachmentAdmin,
  listEnquiriesAdmin,
  listEnquiryNotesAdmin,
  updateEnquiryAdmin,
} from '@/lib/firestore-data';
import { BUDGET_SCOPES } from '@/lib/schemas';
import type {
  EnquiryAttachment,
  EnquiryNote,
  EnquiryPriority,
  EnquiryRecord,
  EnquiryStatus,
} from '@/lib/types';

function formatDate(ts: unknown): string {
  if (!ts) return 'Just now';
  if (ts instanceof Date) return ts.toLocaleString();
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toLocaleString();
  }
  return 'Recent';
}

export default function AdminEnquiriesPage() {
  const { user, authReady, isAdmin, showToast } = useFirebase();
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [statusTab, setStatusTab] = useState<'all' | EnquiryStatus>('all');
  const [budgetFilter, setBudgetFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [notes, setNotes] = useState<EnquiryNote[]>([]);
  const [attachment, setAttachment] = useState<EnquiryAttachment | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  async function loadEnquiries() {
    setLoading(true);
    try {
      const list = await listEnquiriesAdmin();
      setEnquiries(list);
      if (list.length > 0 && !list.some((e) => e.id === selectedId)) {
        setSelectedId(list[0].id);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;
    listEnquiriesAdmin()
      .then((list) => {
        if (!active) return;
        setEnquiries(list);
        if (list.length > 0) {
          setSelectedId((prev) => (prev && list.some((e) => e.id === prev) ? prev : list[0].id));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  const selected = useMemo(
    () => enquiries.find((e) => e.id === selectedId) || null,
    [enquiries, selectedId]
  );

  useEffect(() => {
    if (!selected || !isAdmin) return;
    let active = true;
    Promise.all([
      listEnquiryNotesAdmin(selected.id),
      selected.attachmentId ? getEnquiryAttachmentAdmin(selected.attachmentId) : Promise.resolve(null),
    ]).then(([noteList, att]) => {
      if (!active) return;
      setNotes(noteList);
      setAttachment(att);
    });
    return () => {
      active = false;
    };
  }, [selected, isAdmin]);

  async function handleStatusOrPriority(nextStatus: EnquiryStatus, nextPriority: EnquiryPriority) {
    if (!user || !selected) return;
    try {
      await updateEnquiryAdmin(
        selected.id,
        { status: nextStatus, priority: nextPriority },
        selected.fullName,
        {
          uid: user.uid,
          name: user.displayName || user.email || 'Admin',
          email: user.email || '',
        }
      );
      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === selected.id ? { ...e, status: nextStatus, priority: nextPriority } : e
        )
      );
      showToast('Updated enquiry pipeline state.', 'success');
    } catch {
      showToast('Failed to update enquiry.', 'error');
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !selected || !noteInput.trim()) return;
    setSavingNote(true);
    try {
      await addEnquiryNoteAdmin(selected.id, noteInput.trim(), {
        uid: user.uid,
        name: user.displayName || user.email || 'Admin',
        email: user.email || '',
      });
      setNoteInput('');
      const refreshed = await listEnquiryNotesAdmin(selected.id);
      setNotes(refreshed);
      showToast('Added internal engineering note.', 'success');
    } catch {
      showToast('Failed to save note.', 'error');
    } finally {
      setSavingNote(false);
    }
  }

  async function handleDeleteSelected() {
    if (!user || !selected) return;
    try {
      await deleteEnquiryAdmin(selected, {
        uid: user.uid,
        name: user.displayName || user.email || 'Admin',
        email: user.email || '',
      });
      setDeleteConfirmOpen(false);
      const remaining = enquiries.filter((e) => e.id !== selected.id);
      setEnquiries(remaining);
      setSelectedId(remaining[0]?.id || null);
      showToast('Enquiry permanently deleted.', 'info');
    } catch {
      showToast('Failed to delete enquiry.', 'error');
    }
  }

  function handleExportCsv() {
    const header = ['ID', 'Name', 'Email', 'Company', 'Service', 'Budget', 'Timeline', 'Status', 'Priority'];
    const rows = filtered.map((e) => [
      e.id,
      `"${e.fullName.replace(/"/g, '""')}"`,
      e.workEmail,
      `"${e.company.replace(/"/g, '""')}"`,
      `"${e.serviceRequired.replace(/"/g, '""')}"`,
      e.budgetScope,
      e.timeline,
      e.status,
      e.priority,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laknexus-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const q = searchQuery.trim().toLowerCase();
  const filtered = enquiries.filter((e) => {
    if (statusTab !== 'all' && e.status !== statusTab) return false;
    if (budgetFilter !== 'all' && e.budgetScope !== budgetFilter) return false;
    if (!q) return true;
    return (
      e.fullName.toLowerCase().includes(q) ||
      e.workEmail.toLowerCase().includes(q) ||
      e.company.toLowerCase().includes(q) ||
      e.serviceRequired.toLowerCase().includes(q) ||
      e.projectScope.toLowerCase().includes(q)
    );
  });

  const counts = {
    total: enquiries.length,
    newCount: enquiries.filter((e) => e.status === 'new').length,
    inReview: enquiries.filter((e) => e.status === 'in_review').length,
    converted: enquiries.filter((e) => e.status === 'converted').length,
  };

  const whatsappDigits = selected?.phoneWhatsapp.replace(/[^0-9]/g, '') || '';

  return (
    <AdminShell breadcrumb="Enquiries CRM Inbox" activeNav="/admin/enquiries">
      <div className="p-5 sm:p-8 max-w-[1440px] mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-code text-xs uppercase tracking-widest text-primary">
              Intake &amp; Solutions CRM
            </p>
            <h1 className="font-display text-3xl font-bold text-on-surface mt-1">
              Enquiry Intake Inbox
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadEnquiries}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-xs font-medium text-on-surface"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-primary ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-xs font-medium text-on-surface"
            >
              <Download className="w-3.5 h-3.5 text-primary" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* 4 Live CRM KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Inbound', val: counts.total },
            { label: 'Unread / New', val: counts.newCount },
            { label: 'Under Review', val: counts.inReview },
            { label: 'Converted Leads', val: counts.converted },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-4"
            >
              <p className="font-code text-[11px] uppercase text-outline">{kpi.label}</p>
              <p className="font-display text-2xl font-bold text-primary mt-1">{kpi.val}</p>
            </div>
          ))}
        </div>

        {/* Split-Screen CRM */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Queue */}
          <div className="lg:col-span-5 rounded-2xl bg-surface-container-low border border-outline-variant/25 overflow-hidden">
            <div className="p-4 border-b border-outline-variant/20 space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search client, email, company..."
                    className="w-full rounded-xl bg-surface-container border border-outline-variant/35 pl-9 pr-3 py-2 text-xs text-on-surface"
                  />
                </div>
                <select
                  value={budgetFilter}
                  onChange={(e) => setBudgetFilter(e.target.value)}
                  className="rounded-xl bg-surface-container border border-outline-variant/35 px-2.5 py-2 text-xs text-on-surface"
                >
                  <option value="all">All Budgets</option>
                  {BUDGET_SCOPES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'new', label: 'Unread' },
                    { id: 'in_review', label: 'In Review' },
                    { id: 'converted', label: 'Converted' },
                    { id: 'archived', label: 'Archived' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setStatusTab(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                      statusTab === t.id
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-outline-variant/15 max-h-[680px] overflow-y-auto">
              {loading ? (
                <p className="p-8 text-center text-xs text-outline">Loading enquiries...</p>
              ) : filtered.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <Inbox className="w-8 h-8 text-outline mx-auto" />
                  <p className="text-sm font-semibold text-on-surface">No enquiries found</p>
                  <p className="text-xs text-outline">
                    Submissions from the public Contact page appear here immediately.
                  </p>
                </div>
              ) : (
                filtered.map((item) => {
                  const active = selected?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full text-left p-4 transition-colors space-y-2 ${
                        active ? 'bg-primary-container/15' : 'hover:bg-surface-container/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-sm text-on-surface truncate">
                            {item.fullName}
                          </p>
                          <p className="text-xs text-on-surface-variant truncate">
                            {item.company || item.workEmail}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-surface-container font-code text-[10px] uppercase text-primary shrink-0">
                          {item.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant line-clamp-2">
                        {item.serviceRequired}: {item.projectScope}
                      </p>
                      <div className="flex items-center justify-between text-[11px] font-code text-outline">
                        <span className="text-primary">{item.budgetScope}</span>
                        <span className="flex items-center gap-2">
                          {item.attachmentId && <Paperclip className="w-3 h-3 text-primary" />}
                          <span>{formatDate(item.createdAt)}</span>
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Detail Inspector */}
          <div className="lg:col-span-7 rounded-2xl bg-surface-container-low border border-outline-variant/25 p-6 space-y-6">
            {!selected ? (
              <div className="py-20 text-center space-y-2">
                <Inbox className="w-10 h-10 text-outline mx-auto" />
                <p className="font-display text-lg font-semibold">Select an enquiry to inspect</p>
                <p className="text-xs text-outline">
                  Review technical specifications, update pipeline state, or download attached
                  briefs.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-outline-variant/20 pb-5">
                  <div className="space-y-1">
                    <h2 className="font-display text-2xl font-bold text-on-surface">
                      {selected.fullName}
                    </h2>
                    <p className="text-sm text-on-surface-variant">
                      {selected.company ? `${selected.company} • ` : ''}
                      {selected.workEmail}
                    </p>
                    {selected.phoneWhatsapp && (
                      <p className="font-code text-xs text-primary">{selected.phoneWhatsapp}</p>
                    )}
                    <p className="font-code text-[11px] text-outline">
                      Received {formatDate(selected.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <select
                      value={selected.status}
                      onChange={(e) =>
                        handleStatusOrPriority(
                          e.target.value as EnquiryStatus,
                          selected.priority
                        )
                      }
                      className="rounded-xl bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-medium text-on-surface"
                    >
                      <option value="new">New / Unread</option>
                      <option value="in_review">In Review</option>
                      <option value="converted">Converted</option>
                      <option value="archived">Archived</option>
                    </select>

                    <select
                      value={selected.priority}
                      onChange={(e) =>
                        handleStatusOrPriority(
                          selected.status,
                          e.target.value as EnquiryPriority
                        )
                      }
                      className="rounded-xl bg-surface-container border border-outline-variant/35 px-3 py-2 text-xs font-medium text-primary"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                {/* Intake Specification Breakdown */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider text-primary">
                      Intake Specification Breakdown
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-code text-on-surface-variant">
                      <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                      Privacy Consent Verified
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl bg-surface-container p-3.5 border border-outline-variant/20">
                      <p className="font-code text-[10px] uppercase text-outline">Selected Service</p>
                      <p className="font-semibold text-on-surface mt-1">
                        {selected.serviceRequired}
                      </p>
                    </div>
                    <div className="rounded-xl bg-surface-container p-3.5 border border-outline-variant/20">
                      <p className="font-code text-[10px] uppercase text-outline">
                        Deployment Horizon
                      </p>
                      <p className="font-semibold text-on-surface mt-1">{selected.timeline}</p>
                    </div>
                    <div className="rounded-xl bg-surface-container p-3.5 border border-outline-variant/20">
                      <p className="font-code text-[10px] uppercase text-outline">
                        Allocated Budget
                      </p>
                      <p className="font-semibold text-primary mt-1">{selected.budgetScope}</p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-5 space-y-2">
                    <p className="font-code text-[11px] uppercase text-outline">
                      Client Technical Problem Statement
                    </p>
                    <p className="text-sm text-on-surface leading-relaxed whitespace-pre-line">
                      {selected.projectScope}
                    </p>
                  </div>

                  {selected.attachmentId && (
                    <div className="rounded-xl bg-surface-container border border-outline-variant/30 p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-5 h-5 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-on-surface truncate">
                            {selected.attachmentName || 'Specification Attachment'}
                          </p>
                          <p className="font-code text-[11px] text-outline">
                            {Math.round((selected.attachmentSize || 0) / 1024)} KB • Admin-Only
                            Isolated Record
                          </p>
                        </div>
                      </div>
                      {attachment ? (
                        <a
                          href={attachment.dataUrl}
                          download={attachment.fileName}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </a>
                      ) : (
                        <span className="text-[11px] text-outline">Loading file...</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Solutions Engineering Log (Internal Notes) */}
                <div className="space-y-3 pt-2 border-t border-outline-variant/20">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold">
                      Solutions Engineering Log (Internal)
                    </h3>
                    <span className="font-code text-[11px] text-outline">
                      {notes.length} Logged {notes.length === 1 ? 'Note' : 'Notes'}
                    </span>
                  </div>

                  {notes.length > 0 && (
                    <div className="space-y-2.5 max-h-48 overflow-y-auto">
                      {notes.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl bg-surface-container border border-outline-variant/20 p-3.5 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-primary">{n.authorName}</span>
                            <span className="font-code text-[10px] text-outline">
                              {formatDate(n.createdAt)}
                            </span>
                          </div>
                          <p className="text-on-surface-variant leading-relaxed">{n.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleAddNote} className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Add confidential engineering note..."
                      className="flex-1 rounded-xl bg-surface-container border border-outline-variant/35 px-3.5 py-2 text-xs text-on-surface"
                    />
                    <button
                      type="submit"
                      disabled={savingNote || !noteInput.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-container text-on-primary-container text-xs font-semibold disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Add Note</span>
                    </button>
                  </form>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant/20">
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`mailto:${selected.workEmail}?subject=${encodeURIComponent(
                        `LakNexus Discovery Follow-Up: ${selected.serviceRequired}`
                      )}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container text-xs font-semibold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Send Fast-Track Email</span>
                    </a>
                    {whatsappDigits && (
                      <a
                        href={`https://wa.me/${whatsappDigits}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container border border-outline-variant/35 text-xs font-medium text-on-surface hover:border-primary/50"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-primary" />
                        <span>WhatsApp Direct</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleStatusOrPriority('converted', selected.priority)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container text-xs text-primary hover:bg-surface-container-high"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Converted</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStatusOrPriority('archived', selected.priority)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container text-xs text-on-surface-variant hover:text-on-surface"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Archive</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container hover:bg-error-container/30 text-xs text-error"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {deleteConfirmOpen && selected && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-surface-container-low border border-outline-variant/40 p-6 space-y-4">
            <h3 className="font-display text-lg font-bold">Delete Inbound Enquiry?</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              This will permanently remove the enquiry from{' '}
              <strong className="text-on-surface">{selected.fullName}</strong> along with any
              attached brief and internal notes.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="px-4 py-2 rounded-lg bg-error-container text-on-error-container text-xs font-semibold"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
