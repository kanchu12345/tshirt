"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Image as ImageIcon,
  Inbox,
  MessageCircle,
  Package,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { InquiryRecord, InquiryStatus } from "@/lib/cms-types";
import { formatLkr } from "@/lib/format";
import { useStore } from "@/context/StoreContext";

interface AdminOverviewClientProps {
  initialInquiries: InquiryRecord[];
  productCount: number;
  mediaCount: number;
  categoryCount: number;
}

const STATUS_OPTIONS: InquiryStatus[] = [
  "NEW",
  "REVIEWING",
  "QUOTED",
  "IN_PRODUCTION",
  "RESPONDED",
  "COMPLETED",
  "CANCELLED",
];

function statusBadgeClass(status: InquiryStatus): string {
  switch (status) {
    case "NEW":
      return "bg-cobalt text-white";
    case "QUOTED":
    case "IN_PRODUCTION":
      return "bg-status-warning/15 text-status-warning border border-status-warning/30";
    case "COMPLETED":
    case "RESPONDED":
      return "bg-status-success/15 text-status-success border border-status-success/30";
    case "CANCELLED":
      return "bg-status-error/15 text-status-error border border-status-error/30";
    default:
      return "bg-ice text-navy-deep border border-border-subtle";
  }
}

export function AdminOverviewClient({
  initialInquiries,
  productCount,
  mediaCount,
  categoryCount,
}: AdminOverviewClientProps) {
  const { showToast } = useStore();
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(initialInquiries);
  const [tab, setTab] = useState<"all" | "quote" | "contact">("all");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<InquiryRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState<InquiryStatus>("NEW");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    return inquiries.filter((i) => {
      if (tab !== "all" && i.type !== tab) return false;
      if (statusFilter !== "ALL" && i.status !== statusFilter) return false;
      if (search.trim()) {
        const needle = search.toLowerCase();
        const hay = `${i.referenceNumber} ${i.name} ${i.phone} ${i.company || ""} ${i.category || ""} ${i.message}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [inquiries, tab, statusFilter, search]);

  const quoteCount = inquiries.filter((i) => i.type === "quote").length;
  const newCount = inquiries.filter((i) => i.status === "NEW").length;

  const openDetail = (item: InquiryRecord) => {
    setSelected(item);
    setStatusDraft(item.status);
    setNotesDraft(item.adminNotes || "");
  };

  const handleSaveDetail = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          status: statusDraft,
          adminNotes: notesDraft,
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setInquiries((prev) => prev.map((i) => (i.id === selected.id ? json.data : i)));
        setSelected(json.data);
        showToast(`Updated ${selected.referenceNumber}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this inquiry record permanently?")) return;
    const res = await fetch(`/api/inquiries?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      if (selected?.id === id) setSelected(null);
      showToast("Inquiry deleted");
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Link
          href="/admin/catalog"
          className="rounded-md border border-border-subtle bg-white p-4 shadow-card transition-colors hover:border-cobalt"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase text-text-muted">
            <span>Products</span>
            <Package className="h-4 w-4 text-cobalt" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-navy-deep">{productCount}</p>
          <p className="mt-0.5 text-xs text-text-secondary">{categoryCount} categories</p>
        </Link>

        <Link
          href="/admin/media"
          className="rounded-md border border-border-subtle bg-white p-4 shadow-card transition-colors hover:border-cobalt"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase text-text-muted">
            <span>Media Assets</span>
            <ImageIcon className="h-4 w-4 text-cobalt" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-navy-deep">{mediaCount}</p>
          <p className="mt-0.5 text-xs text-text-secondary">Uploads & URLs</p>
        </Link>

        <div className="rounded-md border border-border-subtle bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-text-muted">
            <span>Quote Requests</span>
            <Inbox className="h-4 w-4 text-cobalt" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-navy-deep">{quoteCount}</p>
          <p className="mt-0.5 text-xs text-text-secondary">Custom & bulk quotes</p>
        </div>

        <div className="rounded-md border border-l-4 border-border-subtle border-l-cobalt bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-text-muted">
            <span>New / Unread</span>
            <Inbox className="h-4 w-4 text-cobalt" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-cobalt">{newCount}</p>
          <p className="mt-0.5 text-xs text-text-secondary">Total inquiries: {inquiries.length}</p>
        </div>
      </div>

      {/* Inquiries Inbox */}
      <section className="rounded-md border border-border-subtle bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle p-4 sm:p-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: `All (${inquiries.length})` },
              { id: "quote", label: `Quotes (${quoteCount})` },
              {
                id: "contact",
                label: `Contact & Orders (${inquiries.length - quoteCount})`,
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`min-h-[38px] rounded-sm px-3.5 text-xs font-bold uppercase tracking-wider ${
                  tab === item.id
                    ? "bg-cobalt text-white"
                    : "bg-ice text-navy-deep hover:bg-border-subtle"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ref, name, 07X..."
                className="min-h-[38px] rounded-sm border border-border-subtle bg-ice/40 pl-9 pr-3 text-sm text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="min-h-[38px] rounded-sm border border-border-subtle bg-white px-3 text-xs font-bold text-navy-deep"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-text-muted">
            No inquiries match the selected filters yet. Submissions from /get-a-quote, /custom-orders,
            /contact, and /checkout appear here automatically.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead className="bg-ice text-xs font-bold uppercase tracking-wider text-navy-deep">
                <tr>
                  <th className="px-4 py-3">Ref #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Type / Details</th>
                  <th className="px-4 py-3">Estimate</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-ice/40">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-cobalt">
                      {item.referenceNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-deep">{item.name}</p>
                      <p className="font-mono text-xs text-text-muted">{item.phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-sm bg-ice px-2 py-0.5 text-[11px] font-bold uppercase text-navy-deep">
                        {item.type}
                      </span>
                      <p className="mt-0.5 max-w-xs truncate text-xs text-text-secondary">
                        {item.garmentStyle || item.topic || item.message}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-deep">
                      {item.estimate
                        ? `${formatLkr(item.estimate.totalLowLkr)} – ${formatLkr(
                            item.estimate.totalHighLkr
                          )}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-sm px-2 py-0.5 font-mono text-[11px] font-bold ${statusBadgeClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">
                      {new Date(item.createdAt).toLocaleDateString("en-LK")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openDetail(item)}
                          className="btn-outline-navy min-h-[34px] px-3 text-xs"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label={`Delete ${item.referenceNumber}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-text-muted hover:bg-ice hover:text-status-error"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Slide-Over Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Close detail drawer"
            onClick={() => setSelected(null)}
            className="fixed inset-0 bg-navy-deep/60"
          />
          <div className="relative z-10 flex h-dvh-screen w-full max-w-lg flex-col bg-white shadow-drawer">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle bg-navy-deep px-5 text-white">
              <div>
                <p className="font-mono text-xs text-sky-accent">{selected.referenceNumber}</p>
                <h2 className="font-display text-base font-bold">{selected.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-white hover:bg-white/10"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-md bg-ice p-4 text-xs">
                <div>
                  <p className="font-bold uppercase text-text-muted">Phone</p>
                  <p className="mt-0.5 font-mono font-bold text-navy-deep">{selected.phone}</p>
                </div>
                <div>
                  <p className="font-bold uppercase text-text-muted">Email</p>
                  <p className="mt-0.5 text-navy-deep">{selected.email || "—"}</p>
                </div>
                {selected.category && (
                  <div>
                    <p className="font-bold uppercase text-text-muted">Category</p>
                    <p className="mt-0.5 text-navy-deep">{selected.category}</p>
                  </div>
                )}
                {selected.quantity && (
                  <div>
                    <p className="font-bold uppercase text-text-muted">Quantity</p>
                    <p className="mt-0.5 font-mono font-bold text-navy-deep">
                      {selected.quantity} pcs
                    </p>
                  </div>
                )}
                {selected.printMethod && (
                  <div>
                    <p className="font-bold uppercase text-text-muted">Print Method</p>
                    <p className="mt-0.5 text-navy-deep">{selected.printMethod}</p>
                  </div>
                )}
                {selected.deliveryCity && (
                  <div>
                    <p className="font-bold uppercase text-text-muted">City</p>
                    <p className="mt-0.5 text-navy-deep">{selected.deliveryCity}</p>
                  </div>
                )}
              </div>

              {selected.artworkUrl && (
                <div className="rounded-md border border-border-subtle p-3 text-xs">
                  <p className="font-bold uppercase text-text-muted">Artwork Link</p>
                  <a
                    href={selected.artworkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block break-all font-semibold text-cobalt hover:underline"
                  >
                    {selected.artworkUrl}
                  </a>
                </div>
              )}

              <div>
                <p className="text-xs font-bold uppercase text-text-muted">Message / Specs</p>
                <p className="mt-1.5 whitespace-pre-wrap rounded-md border border-border-subtle bg-ice/40 p-3 text-sm text-navy-deep">
                  {selected.message}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-navy-deep">
                  Update Status
                </label>
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value as InquiryStatus)}
                  className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-white px-3 text-sm font-semibold text-navy-deep"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-navy-deep">
                  Internal Admin Notes
                </label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Quote sent, fabric reserved, dispatch tracking..."
                  className="mt-1.5 w-full rounded-sm border border-border-subtle bg-white p-3 text-sm text-navy-deep"
                />
              </div>
            </div>

            <div className="shrink-0 space-y-2 border-t border-border-subtle bg-ice p-4">
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveDetail}
                className="btn-primary min-h-[44px] w-full"
              >
                {saving ? "Saving..." : "Save Status & Notes"}
              </button>
              <a
                href={selected.whatsappSummaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp min-h-[44px] w-full"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Reply on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
