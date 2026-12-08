"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  ExternalLink,
  FileText,
  Home,
  Image as ImageIcon,
  Inbox,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  Settings,
  X,
} from "lucide-react";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview & Inbox", icon: Inbox },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
  { href: "/admin/navigation", label: "Navigation & Footer", icon: Compass },
  { href: "/admin/home", label: "Home Page Builder", icon: Home },
  { href: "/admin/catalog", label: "Products & Categories", icon: Package },
  { href: "/admin/pages", label: "Pages & Print Tiers", icon: FileText },
  { href: "/admin/content", label: "Clients, Reviews & FAQs", icon: MessageSquareQuote },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
];

interface AdminShellProps {
  username: string;
  brandName: string;
  children: React.ReactNode;
}

export function AdminShell({ username, brandName, children }: AdminShellProps) {
  const pathname = usePathname() || "/admin";
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const activeItem =
    ADMIN_NAV.find((item) =>
      item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
    ) || ADMIN_NAV[0];

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-navy-deep text-[#E2E8F0]">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-silver/20 px-4">
        <Link href="/admin" className="min-w-0" onClick={() => setSidebarOpen(false)}>
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-accent">
            CMS Studio
          </p>
          <p className="truncate font-display text-base font-extrabold text-white">
            {brandName}
          </p>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close admin navigation"
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-silver hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex min-h-[44px] items-center gap-3 rounded-sm px-3 text-sm font-semibold transition-colors ${
                isActive
                  ? "border-l-4 border-sky-accent bg-cobalt text-white"
                  : "text-silver hover:bg-navy hover:text-white"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${isActive ? "text-sky-accent" : "text-silver"}`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-silver/20 p-4 text-xs">
        <p className="text-silver">
          Signed in as <strong className="text-white">{username}</strong>
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-sm border border-silver/30 bg-navy px-3 text-xs font-bold text-white hover:border-sky-accent hover:bg-cobalt"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ice text-navy-deep">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="fixed inset-y-0 left-0 z-30 w-64">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-navy-deep/65"
          />
          <div className="relative z-10 h-dvh-screen w-64 shadow-drawer">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border-subtle bg-white px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-navy-deep hover:bg-ice lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="truncate font-display text-lg font-bold text-navy-deep sm:text-xl">
              {activeItem.label}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-navy min-h-[40px] px-3 text-xs sm:px-4"
            >
              <span className="hidden sm:inline">View Live Site</span>
              <span className="sm:hidden">Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-sm border border-border-subtle bg-ice px-3 text-xs font-bold text-navy-deep hover:border-cobalt sm:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
