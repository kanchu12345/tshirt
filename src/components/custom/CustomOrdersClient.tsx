"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, MapPin, MessageCircle, Phone, Sparkles } from "lucide-react";
import type {
  CmsCategory,
  CmsCustomOrdersPage,
  CmsGetAQuotePage,
  CmsProduct,
  CmsSiteSettings,
} from "@/lib/cms-types";
import { buildWhatsAppUrl, formatLkr, isValidSriLankaMobile } from "@/lib/format";
import { CmsImage } from "@/components/ui/CmsImage";

interface CustomOrdersClientProps {
  customOrders: CmsCustomOrdersPage;
  getAQuote: CmsGetAQuotePage;
  categories: CmsCategory[];
  products: CmsProduct[];
  siteSettings: CmsSiteSettings;
  mode?: "custom-orders" | "get-a-quote";
  initialProductSlug?: string;
}

const PLACEMENT_OPTIONS = [
  "Left Chest",
  "Full Front",
  "Full Back",
  "Right Sleeve",
];

const QUICK_TIERS = [15, 25, 50, 100, 250, 500];

export function CustomOrdersClient({
  customOrders,
  getAQuote,
  categories,
  products,
  siteSettings,
  mode = "custom-orders",
  initialProductSlug = "",
}: CustomOrdersClientProps) {
  const preselectedProduct = products.find((p) => p.slug === initialProductSlug);
  const visibleCategories = categories
    .filter((c) => c.isVisible !== false)
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));

  const pageHeader = mode === "get-a-quote" ? getAQuote : customOrders;

  const [category, setCategory] = useState(
    visibleCategories.find((c) => c.slug === preselectedProduct?.categorySlug)?.name ||
      visibleCategories[0]?.name ||
      "T-Shirts"
  );
  const [garmentStyle, setGarmentStyle] = useState(
    preselectedProduct?.title || "Classic 180 GSM Single Jersey Crew Neck"
  );
  const [printMethod, setPrintMethod] = useState(
    preselectedProduct?.printMethods?.[0] ||
      customOrders.printMethodsSummary?.[0]?.name ||
      "Screen Printing"
  );
  const [placements, setPlacements] = useState<string[]>(["Left Chest"]);
  const [quantity, setQuantity] = useState<number>(preselectedProduct?.moq || 50);
  const [artworkUrl, setArtworkUrl] = useState("");
  const [needsDesignHelp, setNeedsDesignHelp] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("Colombo");
  const [targetDate, setTargetDate] = useState("");
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{
    referenceNumber: string;
    whatsappSummaryUrl: string;
    estimate?: {
      unitLowLkr: number;
      unitHighLkr: number;
      totalLowLkr: number;
      totalHighLkr: number;
      turnaroundLabel: string;
    };
  } | null>(null);

  const togglePlacement = (p: string) => {
    setPlacements((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((item) => item !== p) : prev) : [...prev, p]
    );
  };

  const liveEstimate = useMemo(() => {
    const qty = Math.max(1, quantity);
    const styleLower = garmentStyle.toLowerCase();
    const methodLower = printMethod.toLowerCase();

    let baseBlank = 1650;
    if (styleLower.includes("hoodie") || styleLower.includes("320")) baseBlank = 3900;
    else if (styleLower.includes("polo") || styleLower.includes("220")) baseBlank = 2350;
    else if (styleLower.includes("240") || styleLower.includes("oversized")) baseBlank = 2450;
    else if (styleLower.includes("oxford") || styleLower.includes("uniform")) baseBlank = 3100;
    else if (styleLower.includes("cap")) baseBlank = 850;
    else if (styleLower.includes("jersey") || styleLower.includes("sublimation")) baseBlank = 1750;
    else if (styleLower.includes("tote") || styleLower.includes("bag")) baseBlank = 750;

    let printUnit = 650;
    let turnaround = "5 to 8 working days";
    if (methodLower.includes("embroid")) {
      printUnit = 750;
      turnaround = "6 to 9 working days";
    } else if (methodLower.includes("dtf")) {
      printUnit = 800;
      turnaround = "4 to 6 working days";
    } else if (methodLower.includes("sublim")) {
      printUnit = 550;
      turnaround = "6 to 8 working days";
    } else if (methodLower.includes("blank")) {
      printUnit = 0;
      turnaround = "2 to 4 working days";
    }

    const extraPlacements = Math.max(0, placements.length - 1);
    const placementCost = extraPlacements * 300;
    let discountPercent = 0;
    if (qty >= 500) discountPercent = 35;
    else if (qty >= 250) discountPercent = 28;
    else if (qty >= 100) discountPercent = 22;
    else if (qty >= 50) discountPercent = 14;
    else if (qty >= 25) discountPercent = 8;

    const gross = baseBlank + printUnit + placementCost;
    const discounted = Math.round(gross * (1 - discountPercent / 100));
    const unitLow = Math.max(500, Math.round((discounted * 0.92) / 10) * 10);
    const unitHigh = Math.max(unitLow, Math.round((discounted * 1.1) / 10) * 10);

    return {
      unitLow,
      unitHigh,
      totalLow: unitLow * qty,
      totalHigh: unitHigh * qty,
      discountPercent,
      turnaround,
    };
  }, [garmentStyle, printMethod, placements.length, quantity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim()) {
      setErrorMsg("Name is required.");
      return;
    }
    if (!isValidSriLankaMobile(phone)) {
      setErrorMsg(`Enter a valid Sri Lankan mobile number (e.g. ${siteSettings.whatsapp}).`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "quote",
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          company: company.trim() || undefined,
          category,
          garmentStyle,
          printMethod,
          placements,
          quantity,
          productSlug: preselectedProduct?.slug,
          targetDate: targetDate || undefined,
          deliveryCity: deliveryCity.trim() || undefined,
          needsDesignHelp,
          artworkUrl: artworkUrl.trim() || undefined,
          message:
            message.trim() ||
            `Bulk quote request for ${quantity} × ${garmentStyle} (${printMethod})`,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMsg(json?.error?.message || "Failed to submit quote request.");
      } else {
        setSubmittedData(json.data);
      }
    } catch {
      setErrorMsg("Network error submitting quote. Please use WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    `Hi ${siteSettings.brandName}! I'd like a custom quote:\n` +
      `Category: ${category}\n` +
      `Garment: ${garmentStyle}\n` +
      `Method: ${printMethod}\n` +
      `Qty: ${quantity} pcs\n` +
      `Placements: ${placements.join(", ")}`,
    siteSettings.whatsappInternational
  );

  return (
    <div>
      {/* Navy Banner */}
      <section className="dark-surface relative overflow-hidden bg-navy py-10 text-white lg:py-14">
        {pageHeader.bannerImageUrl && (
          <div className="absolute inset-0 opacity-20">
            <CmsImage
              src={pageHeader.bannerImageUrl}
              alt={pageHeader.bannerImageAlt || pageHeader.heading}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="container-page relative z-10">
          <span className="bb-eyebrow-dark inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pageHeader.eyebrow}</span>
          </span>
          <h1 className="text-h1 mt-3 text-white">{pageHeader.heading}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#E2E8F0] sm:text-base">
            {pageHeader.subtitle}
          </p>
        </div>
      </section>

      <div className="container-page py-10 lg:py-14">
        {/* Print Methods Showcase */}
        {customOrders.printMethodsSummary && customOrders.printMethodsSummary.length > 0 && (
          <section className="mb-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-h2 text-navy-deep">Branding & Printing Methods</h2>
                <p className="mt-1 max-w-2xl text-sm text-text-secondary">
                  {customOrders.introCopy}
                </p>
              </div>
              <span className="rounded-sm bg-ice px-3 py-1.5 font-mono text-xs font-semibold text-cobalt">
                {customOrders.bulkTiersNote}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {customOrders.printMethodsSummary.map((method) => (
                <div
                  key={method.id}
                  className="flex flex-col justify-between overflow-hidden rounded-md border border-border-subtle bg-white p-5 shadow-card"
                >
                  <div>
                    {method.sampleImageUrl && (
                      <div className="mb-3 aspect-[16/10] overflow-hidden rounded-sm bg-ice">
                        <CmsImage
                          src={method.sampleImageUrl}
                          alt={method.sampleImageAlt || method.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <span className="inline-block rounded-sm bg-ice px-2 py-0.5 font-mono text-[11px] font-bold text-cobalt">
                      MOQ {method.moq}
                    </span>
                    <h3 className="mt-2 font-display text-base font-bold text-navy-deep">
                      {method.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                      {method.bestFor}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-border-subtle pt-3 text-xs font-medium text-navy-deep">
                    {method.note}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Main Split: Sticky Estimator + Direct Contact (Left) / Quotation Form (Right) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Left Sticky Column */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="dark-surface rounded-md border-l-4 border-sky-accent bg-navy p-6 text-white shadow-pillar">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-sky-accent">
                Live LKR Bulk Estimator
              </p>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-silver">Category</dt>
                  <dd className="text-right font-semibold">{category}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-silver">Print Method</dt>
                  <dd className="text-right font-semibold">{printMethod}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-silver">Quantity</dt>
                  <dd className="font-mono font-bold tabular-nums">{quantity} pcs</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-silver">Volume Tier Discount</dt>
                  <dd className="font-mono font-bold text-sky-accent">
                    {liveEstimate.discountPercent}% off
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-silver/20 pt-3">
                  <dt className="text-silver">Est. Unit Range</dt>
                  <dd className="font-mono font-bold tabular-nums text-white">
                    {formatLkr(liveEstimate.unitLow, siteSettings.currencySymbol)} –{" "}
                    {formatLkr(liveEstimate.unitHigh, siteSettings.currencySymbol)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-silver">Est. Total</dt>
                  <dd className="font-mono text-base font-extrabold tabular-nums text-sky-accent">
                    {formatLkr(liveEstimate.totalLow, siteSettings.currencySymbol)} –{" "}
                    {formatLkr(liveEstimate.totalHigh, siteSettings.currencySymbol)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-silver">Est. Turnaround</dt>
                  <dd className="font-semibold">{liveEstimate.turnaround}</dd>
                </div>
              </dl>
              <p className="mt-4 border-t border-silver/20 pt-3 text-xs leading-relaxed text-silver">
                Final exact LKR price depends on artwork stitch/screen count and chosen fabric
                GSM. Submitted quotes receive a written confirmation within 1 working day.
              </p>
            </div>

            {/* Direct Homagama Contact Card */}
            <div className="rounded-md border border-border-subtle bg-ice p-6">
              <h3 className="font-display text-base font-bold text-navy-deep">
                {getAQuote.sidebarHeading}
              </h3>
              <p className="mt-1.5 text-sm text-text-secondary">{getAQuote.sidebarBody}</p>
              <div className="mt-4 space-y-2 text-xs text-navy-deep">
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-cobalt" aria-hidden="true" />
                  <span>{siteSettings.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-cobalt" aria-hidden="true" />
                  <span className="font-mono font-semibold">{siteSettings.phone}</span>
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp flex-1 text-xs"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp {siteSettings.whatsapp}</span>
                </a>
                <Link href="/size-guide" className="btn-outline-navy px-4 text-xs">
                  Size Guide
                </Link>
              </div>
            </div>
          </aside>

          {/* Right Form Column */}
          <div className="rounded-md border border-border-subtle bg-white p-6 shadow-card sm:p-8">
            <h2 className="text-h2 text-navy-deep">{pageHeader.formHeading}</h2>
            <p className="mt-1 text-sm text-text-secondary">{pageHeader.formSubheading}</p>

            {submittedData ? (
              <div className="mt-6 rounded-md border border-status-success bg-ice p-6">
                <div className="flex items-center gap-2.5 text-status-success">
                  <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-xl font-bold text-navy-deep">
                    Quotation Logged ({submittedData.referenceNumber})
                  </h3>
                </div>
                <p className="mt-2 text-sm text-text-secondary">
                  Thank you, {name}! Our Homagama production coordinator has received your quote
                  request for{" "}
                  <strong className="text-navy-deep">
                    {quantity} × {garmentStyle}
                  </strong>
                  .
                </p>
                {submittedData.estimate && (
                  <div className="mt-4 rounded-sm border border-border-subtle bg-white p-4 font-mono text-xs">
                    <p>
                      Server Estimate:{" "}
                      <strong>
                        {formatLkr(submittedData.estimate.totalLowLkr, siteSettings.currencySymbol)}{" "}
                        –{" "}
                        {formatLkr(
                          submittedData.estimate.totalHighLkr,
                          siteSettings.currencySymbol
                        )}
                      </strong>
                    </p>
                    <p className="mt-1 text-text-secondary">
                      Turnaround: {submittedData.estimate.turnaroundLabel}
                    </p>
                  </div>
                )}
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={submittedData.whatsappSummaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp px-5"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Send Summary via WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedData(null)}
                    className="btn-outline-navy px-5"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quote-name" className="block text-sm font-bold text-navy-deep">
                      Name *
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-phone" className="block text-sm font-bold text-navy-deep">
                      Contact Number (SL Mobile) *
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={siteSettings.whatsapp}
                      className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quote-email" className="block text-sm font-bold text-navy-deep">
                      Email Address
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.lk"
                      className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-company" className="block text-sm font-bold text-navy-deep">
                      Company / Organization
                    </label>
                    <input
                      id="quote-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Optional"
                      className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quote-cat" className="block text-sm font-bold text-navy-deep">
                      Category *
                    </label>
                    <select
                      id="quote-cat"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                    >
                      {visibleCategories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="quote-style" className="block text-sm font-bold text-navy-deep">
                      Garment Style / Fabric *
                    </label>
                    <input
                      id="quote-style"
                      type="text"
                      required
                      value={garmentStyle}
                      onChange={(e) => setGarmentStyle(e.target.value)}
                      placeholder="e.g. 220 GSM Pique Polo / 240 GSM Oversized Tee"
                      className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-method" className="block text-sm font-bold text-navy-deep">
                    Print / Branding Method *
                  </label>
                  <select
                    id="quote-method"
                    value={printMethod}
                    onChange={(e) => setPrintMethod(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                  >
                    {(customOrders.printMethodsSummary || []).map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name} (MOQ {m.moq})
                      </option>
                    ))}
                    <option value="Blank / No Print">Blank / No Print</option>
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-bold text-navy-deep">
                    Logo / Print Placements
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {PLACEMENT_OPTIONS.map((p) => {
                      const active = placements.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => togglePlacement(p)}
                          aria-pressed={active}
                          className={`min-h-[44px] rounded-sm px-2 text-xs font-bold transition-colors ${
                            active
                              ? "bg-cobalt text-white"
                              : "border border-border-subtle bg-ice text-navy-deep hover:border-cobalt"
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-qty" className="block text-sm font-bold text-navy-deep">
                    Quantity *
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {QUICK_TIERS.map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setQuantity(tier)}
                        className={`min-h-[40px] min-w-[54px] rounded-sm px-3 font-mono text-xs font-bold ${
                          quantity === tier
                            ? "bg-cobalt text-white"
                            : "border border-border-subtle bg-ice text-navy-deep"
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                  <input
                    id="quote-qty"
                    type="number"
                    min={1}
                    max={10000}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-2.5 min-h-[44px] w-full max-w-[180px] rounded-sm border border-border-subtle bg-ice/40 px-3 font-mono text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quote-city" className="block text-sm font-bold text-navy-deep">
                      Delivery City / District
                    </label>
                    <input
                      id="quote-city"
                      type="text"
                      value={deliveryCity}
                      onChange={(e) => setDeliveryCity(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-date" className="block text-sm font-bold text-navy-deep">
                      Target Delivery Date
                    </label>
                    <input
                      id="quote-date"
                      type="date"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-artwork" className="block text-sm font-bold text-navy-deep">
                    Artwork / Reference Link (Optional)
                  </label>
                  <input
                    id="quote-artwork"
                    type="text"
                    value={artworkUrl}
                    onChange={(e) => setArtworkUrl(e.target.value)}
                    placeholder="Google Drive / Dropbox link or send via WhatsApp after submitting"
                    className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                  />
                  <label className="mt-2 flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary sm:text-sm">
                    <input
                      type="checkbox"
                      checked={needsDesignHelp}
                      onChange={(e) => setNeedsDesignHelp(e.target.checked)}
                      className="h-4 w-4 accent-cobalt"
                    />
                    <span>I need Thread & Stitch design/mockup preparation help</span>
                  </label>
                </div>

                <div>
                  <label htmlFor="quote-notes" className="block text-sm font-bold text-navy-deep">
                    Message / Fabric & Size Notes
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share garment colors, approximate XS–XXL breakdown, or special packaging needs..."
                    className="mt-1.5 w-full rounded-sm border border-border-subtle bg-ice/40 p-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p className="text-sm font-semibold text-status-error">{errorMsg}</p>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary min-h-[48px] w-full"
                  >
                    {submitting ? "Submitting..." : pageHeader.submitLabel}
                  </button>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp min-h-[48px] w-full"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Send Summary via WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
