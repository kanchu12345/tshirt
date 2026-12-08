"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMsg(json?.error?.message || "Invalid username or password.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dark-surface relative flex min-h-screen flex-col items-center justify-center bg-navy-deep px-4 py-12">
      <div
        className="bb-dot-grid pointer-events-none absolute inset-0 opacity-15"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[420px] rounded-lg border border-silver/25 bg-white p-7 text-navy-deep shadow-pillar sm:p-8">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-cobalt">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Thread & Stitch · Admin Portal</span>
        </div>

        <h1 className="mt-2 font-display text-2xl font-extrabold text-navy-deep">
          CMS Dashboard Sign In
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage products, hero banners, pages, quotes, and media assets.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-sm border border-status-error/40 bg-status-error/10 px-3.5 py-2.5 text-xs font-semibold text-status-error"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-user" className="block text-xs font-bold uppercase text-navy-deep">
              Username
            </label>
            <input
              id="admin-user"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-xs font-bold uppercase text-navy-deep">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-pass"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 pl-3 pr-11 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-sm text-text-muted hover:text-navy-deep"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary min-h-[48px] w-full"
          >
            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{loading ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-border-subtle pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-cobalt hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Live Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
