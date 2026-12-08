"use client";

import React, { useState } from "react";
import { AlertTriangle, Copy, Link as LinkIcon, Search, Trash2, Upload } from "lucide-react";
import type { CmsMediaAsset } from "@/lib/cms-types";
import { useStore } from "@/context/StoreContext";
import { CmsImage } from "@/components/ui/CmsImage";
import { uploadImageToCloudinary } from "@/lib/cloudinary";

interface AdminMediaClientProps {
  initialAssets: CmsMediaAsset[];
}

export function AdminMediaClient({ initialAssets }: AdminMediaClientProps) {
  const { showToast } = useStore();
  const [assets, setAssets] = useState<CmsMediaAsset[]>(initialAssets);
  const [search, setSearch] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [externalAlt, setExternalAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{
    asset: CmsMediaAsset;
    usedIn: string[];
  } | null>(null);

  const handleUploadFile = async (file: File) => {
    setErrorMsg("");
    setUploading(true);
    try {
      const uploaded = await uploadImageToCloudinary(file, "ceylon-tee-co");
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");

      // Register the Cloudinary URL in the CMS media library when API is available
      try {
        const res = await fetch("/api/cms/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: uploaded.url, alt }),
        });
        const json = await res.json();
        if (res.ok && json.ok) {
          setAssets((prev) => [json.data, ...prev]);
          showToast(`Uploaded ${uploaded.filename} to Cloudinary`);
          return;
        }
      } catch {
        // Static hosting fallback (e.g. GitHub Pages): keep asset in local state
      }

      const fallbackAsset: CmsMediaAsset = {
        id: `cld-${Date.now()}`,
        filename: uploaded.filename,
        url: uploaded.url,
        alt,
        mimeType: uploaded.mimeType,
        sourceType: "upload",
        createdAt: new Date().toISOString(),
      };
      setAssets((prev) => [fallbackAsset, ...prev]);
      showToast(`Uploaded ${uploaded.filename} to Cloudinary`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to upload file to Cloudinary."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRegisterUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!externalUrl.trim()) return;
    setErrorMsg("");
    setUploading(true);
    try {
      const res = await fetch("/api/cms/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: externalUrl.trim(), alt: externalAlt.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMsg(json?.error?.message || "Failed to add URL.");
      } else {
        setAssets((prev) => [json.data, ...prev]);
        setExternalUrl("");
        setExternalAlt("");
        showToast("External image added to Media Library");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleAltSave = async (id: string, alt: string) => {
    const res = await fetch("/api/cms/media", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, alt }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setAssets((prev) => prev.map((a) => (a.id === id ? json.data : a)));
      showToast("Alt text updated");
    }
  };

  const initiateDelete = async (asset: CmsMediaAsset) => {
    const res = await fetch(`/api/cms/media?id=${encodeURIComponent(asset.id)}&dryRun=true`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setDeleteTarget({ asset, usedIn: json.data.usedIn || [] });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/cms/media?id=${encodeURIComponent(deleteTarget.asset.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAssets((prev) => prev.filter((a) => a.id !== deleteTarget.asset.id));
      setDeleteTarget(null);
      showToast("Media asset deleted & references safely unlinked");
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
    <div className="space-y-6">
      {/* Upload & External URL Bar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-cobalt bg-white p-6 text-center shadow-card hover:bg-ice/60">
          <Upload className="h-6 w-6 text-cobalt" aria-hidden="true" />
          <span className="mt-2 text-sm font-bold text-navy-deep">
            {uploading ? "Uploading..." : "Click to Upload Image File"}
          </span>
          <span className="mt-1 text-xs text-text-muted">
            PNG, JPG, WebP, SVG, GIF, ICO · Max 5 MB · Stored in /public/uploads/
          </span>
          <input
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.svg,.gif,.ico"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUploadFile(f);
            }}
            className="sr-only"
          />
        </label>

        <form
          onSubmit={handleRegisterUrl}
          className="flex flex-col justify-between rounded-md border border-border-subtle bg-white p-5 shadow-card"
        >
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-navy-deep">
            Add External Image URL
          </h2>
          <div className="mt-3 space-y-2.5">
            <input
              type="url"
              required
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://example.com/apparel-photo.jpg"
              className="min-h-[40px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={externalAlt}
                onChange={(e) => setExternalAlt(e.target.value)}
                placeholder="Alt text (optional)"
                className="min-h-[40px] flex-1 rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
              />
              <button type="submit" disabled={uploading} className="btn-primary px-4 text-xs">
                <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add URL</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {errorMsg && (
        <div className="rounded-sm border border-status-error bg-status-error/10 p-3 text-xs font-bold text-status-error">
          {errorMsg}
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${assets.length} media assets...`}
          className="min-h-[44px] w-full rounded-md border border-border-subtle bg-white pl-10 pr-4 text-sm shadow-card"
        />
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((asset) => (
          <div
            key={asset.id}
            className="flex flex-col overflow-hidden rounded-md border border-border-subtle bg-white shadow-card"
          >
            <div className="relative aspect-[4/3] bg-ice">
              <CmsImage
                src={asset.url}
                alt={asset.alt || asset.filename}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-2 top-2 rounded-sm bg-navy-deep/85 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                {asset.sourceType}
              </span>
              {asset.usedIn && asset.usedIn.length > 0 && (
                <span className="absolute right-2 top-2 rounded-sm bg-cobalt px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  Used in {asset.usedIn.length}
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-3">
              <div>
                <p className="truncate font-mono text-xs font-bold text-navy-deep">
                  {asset.filename}
                </p>
                <input
                  type="text"
                  defaultValue={asset.alt}
                  onBlur={(e) => {
                    if (e.target.value !== asset.alt) {
                      handleAltSave(asset.id, e.target.value);
                    }
                  }}
                  placeholder="Edit alt text..."
                  className="mt-2 min-h-[34px] w-full rounded-sm border border-border-subtle bg-ice/40 px-2 text-xs"
                />
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border-subtle pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(asset.url);
                    showToast("Copied URL to clipboard");
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-cobalt hover:underline"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => initiateDelete(asset)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-status-error hover:bg-ice"
                  aria-label={`Delete ${asset.filename}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Delete Reference Warning Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="fixed inset-0 bg-navy-deep/70"
          />
          <div className="relative z-10 w-full max-w-md rounded-lg bg-white p-6 shadow-drawer">
            <div className="flex items-center gap-2 text-status-warning">
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-navy-deep">
                Confirm Media Deletion
              </h2>
            </div>
            <p className="mt-2 text-sm text-text-secondary">
              Asset: <strong className="font-mono text-navy-deep">{deleteTarget.asset.filename}</strong>
            </p>
            {deleteTarget.usedIn.length > 0 ? (
              <div className="mt-3 rounded-sm border border-status-warning/40 bg-status-warning/10 p-3 text-xs text-navy-deep">
                <p className="font-bold">
                  Used in {deleteTarget.usedIn.length} storefront slot(s):
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 font-mono">
                  {deleteTarget.usedIn.slice(0, 5).map((ref) => (
                    <li key={ref}>{ref}</li>
                  ))}
                </ul>
                <p className="mt-2 text-text-secondary">
                  Deleting will safely unlink these references so no broken images appear.
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-text-muted">
                This asset is not currently referenced anywhere on the storefront.
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="btn-outline-navy px-4 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="inline-flex min-h-[40px] items-center justify-center rounded-sm bg-status-error px-4 text-xs font-bold text-white hover:opacity-90"
              >
                Delete Asset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
