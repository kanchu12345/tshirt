"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Image as ImageIcon, Link as LinkIcon, Upload, X } from "lucide-react";
import type { CmsMediaAsset } from "@/lib/cms-types";
import { CmsImage } from "@/components/ui/CmsImage";

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (asset: CmsMediaAsset) => void;
}

export function MediaPickerModal({ isOpen, onClose, onSelect }: MediaPickerModalProps) {
  const [assets, setAssets] = useState<CmsMediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [externalAlt, setExternalAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms/media");
      const json = await res.json();
      if (json.ok && Array.isArray(json.data)) {
        setAssets(json.data);
      }
    } catch {
      setErrorMsg("Failed to load media library.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg("");
      loadAssets();
    }
  }, [isOpen, loadAssets]);

  if (!isOpen) return null;

  const handleFileUpload = async (file: File) => {
    setErrorMsg("");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "));
      const res = await fetch("/api/cms/media", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMsg(json?.error?.message || "Upload failed.");
      } else {
        setAssets((prev) => [json.data, ...prev]);
        onSelect(json.data);
        onClose();
      }
    } catch {
      setErrorMsg("Network error uploading file.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddExternalUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!externalUrl.trim()) return;
    setErrorMsg("");
    setBusy(true);
    try {
      const res = await fetch("/api/cms/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: externalUrl.trim(), alt: externalAlt.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMsg(json?.error?.message || "Failed to register image URL.");
      } else {
        setAssets((prev) => [json.data, ...prev]);
        setExternalUrl("");
        setExternalAlt("");
        onSelect(json.data);
        onClose();
      }
    } catch {
      setErrorMsg("Network error registering URL.");
    } finally {
      setBusy(false);
    }
  };

  const filtered = assets.filter((a) => {
    if (!search.trim()) return true;
    const needle = search.toLowerCase();
    return (
      a.filename.toLowerCase().includes(needle) ||
      a.alt.toLowerCase().includes(needle) ||
      a.url.toLowerCase().includes(needle)
    );
  });

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Choose or Upload Image"
    >
      <button
        type="button"
        aria-label="Close media picker"
        onClick={onClose}
        className="fixed inset-0 bg-navy-deep/70 backdrop-blur-xs"
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg bg-white shadow-drawer">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle bg-navy-deep px-5 text-white">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-sky-accent" aria-hidden="true" />
            <h2 className="font-display text-base font-bold">Select or Upload Media</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Upload + URL Quick Bar */}
        <div className="grid shrink-0 grid-cols-1 gap-4 border-b border-border-subtle bg-ice p-4 lg:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-center gap-2.5 rounded-sm border-2 border-dashed border-cobalt bg-white px-4 py-3 text-sm font-bold text-cobalt hover:bg-ice/60">
            <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{busy ? "Uploading..." : "Upload Image File (PNG/JPG/WebP/SVG, max 5MB)"}</span>
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.svg,.gif,.ico"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
              className="sr-only"
            />
          </label>

          <form onSubmit={handleAddExternalUrl} className="flex flex-wrap gap-2">
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="Or paste https://... image URL"
              className="min-h-[42px] min-w-[180px] flex-1 rounded-sm border border-border-subtle bg-white px-3 text-sm text-navy-deep focus:border-cobalt focus:outline-none"
            />
            <button type="submit" disabled={busy || !externalUrl.trim()} className="btn-primary px-4 text-xs">
              <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add URL</span>
            </button>
          </form>
        </div>

        {errorMsg && (
          <div className="bg-status-error/10 px-5 py-2 text-xs font-semibold text-status-error">
            {errorMsg}
          </div>
        )}

        {/* Search + Asset Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter assets by filename, alt text, or path..."
            className="mb-4 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
          />

          {loading ? (
            <p className="py-10 text-center text-sm text-text-muted">Loading media assets...</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset);
                    onClose();
                  }}
                  className="group flex flex-col overflow-hidden rounded-md border border-border-subtle bg-white text-left transition-all hover:border-cobalt hover:shadow-card"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-ice">
                    <CmsImage
                      src={asset.url}
                      alt={asset.alt || asset.filename}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-1.5 top-1.5 hidden h-6 w-6 items-center justify-center rounded-full bg-cobalt text-white group-hover:inline-flex">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="p-2">
                    <p className="truncate text-xs font-semibold text-navy-deep">
                      {asset.filename}
                    </p>
                    <p className="truncate text-[10px] text-text-muted">{asset.sourceType}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface MediaPickerFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  altValue?: string;
  onAltChange?: (alt: string) => void;
  hint?: string;
}

export function MediaPickerField({
  label,
  value,
  onChange,
  altValue,
  onAltChange,
  hint,
}: MediaPickerFieldProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-md border border-border-subtle bg-ice/40 p-3.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-sm border border-border-subtle bg-white">
          <CmsImage
            src={value}
            alt={altValue || label}
            fallbackLabel="No image"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-navy-deep">
              {label}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="btn-primary min-h-[34px] px-3 text-xs"
              >
                Choose / Upload
              </button>
              {value && (
                <button
                  type="button"
                  onClick={() => onChange("")}
                  className="min-h-[34px] rounded-sm border border-border-subtle bg-white px-2.5 text-xs font-semibold text-status-error hover:bg-ice"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or https://..."
            className="min-h-[38px] w-full rounded-sm border border-border-subtle bg-white px-2.5 font-mono text-xs text-navy-deep focus:border-cobalt focus:outline-none"
          />

          {onAltChange && (
            <input
              type="text"
              value={altValue || ""}
              onChange={(e) => onAltChange(e.target.value)}
              placeholder="Image alt text (for accessibility & SEO)"
              className="min-h-[38px] w-full rounded-sm border border-border-subtle bg-white px-2.5 text-xs text-navy-deep focus:border-cobalt focus:outline-none"
            />
          )}

          {hint && <p className="text-[11px] text-text-muted">{hint}</p>}
        </div>
      </div>

      <MediaPickerModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onSelect={(asset) => {
          onChange(asset.url);
          if (onAltChange && !altValue) {
            onAltChange(asset.alt);
          }
        }}
      />
    </div>
  );
}
