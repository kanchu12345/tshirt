"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronDown, MessageCircle, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { CmsSiteSettings } from "@/lib/cms-types";
import { buildWhatsAppUrl, formatLkr, isValidSriLankaMobile } from "@/lib/format";

const DISTRICTS = [
  "Colombo",
  "Gampaha",
  "Kalutara",
  "Kandy",
  "Matale",
  "Nuwara Eliya",
  "Galle",
  "Matara",
  "Hambantota",
  "Jaffna",
  "Kilinochchi",
  "Mannar",
  "Vavuniya",
  "Mullaitivu",
  "Batticaloa",
  "Ampara",
  "Trincomalee",
  "Kurunegala",
  "Puttalam",
  "Anuradhapura",
  "Polonnaruwa",
  "Badulla",
  "Moneragala",
  "Ratnapura",
  "Kegalle",
];

interface CheckoutClientProps {
  siteSettings: CmsSiteSettings;
}

export function CheckoutClient({ siteSettings }: CheckoutClientProps) {
  const { items, subtotalLkr, clearCart } = useStore();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("Colombo");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank_transfer" | "pickup">("cod");
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderRef, setOrderRef] = useState<string | null>(null);

  const freeThreshold = siteSettings.shipping?.freeThresholdLkr ?? 7500;
  const colomboFee = siteSettings.shipping?.colomboFeeLkr ?? 350;
  const outstationFee = siteSettings.shipping?.outstationFeeLkr ?? 550;

  const isFreeShipping = subtotalLkr >= freeThreshold || paymentMethod === "pickup";
  const deliveryFee =
    items.length === 0 || isFreeShipping
      ? 0
      : district === "Colombo"
        ? colomboFee
        : outstationFee;
  const grandTotal = subtotalLkr + deliveryFee;

  const whatsappOrderText =
    `Hi ${siteSettings.brandName}! I'd like to place an order:\n\n` +
    items
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.name} (${i.colorName} / ${i.size}) × ${i.quantity} — ${formatLkr(
            i.priceLkr * i.quantity,
            siteSettings.currencySymbol
          )}`
      )
      .join("\n") +
    `\n\nSubtotal: ${formatLkr(subtotalLkr, siteSettings.currencySymbol)}\nDelivery (${district}): ${
      deliveryFee === 0 ? "FREE" : formatLkr(deliveryFee, siteSettings.currencySymbol)
    }\nTotal: ${formatLkr(grandTotal, siteSettings.currencySymbol)}\n\nName: ${
      fullName || "-"
    }\nPhone: ${phone || "-"}\nAddress: ${address || "-"}, ${
      city || "-"
    } (${district})\nPayment: ${paymentMethod.toUpperCase()}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidSriLankaMobile(phone)) {
      setPhoneError(`Enter a valid Sri Lankan mobile number (e.g. ${siteSettings.whatsapp}).`);
      return;
    }
    setPhoneError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          name: fullName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          topic: "Retail Order Checkout",
          deliveryCity: `${city}, ${district}`,
          message:
            `RETAIL ORDER (${paymentMethod.toUpperCase()})\n` +
            `Address: ${address}, ${city}, ${district}\n` +
            `Items:\n${items
              .map((i) => `- ${i.name} (${i.colorName}/${i.size}) x${i.quantity}`)
              .join("\n")}\n` +
            `Total: ${formatLkr(grandTotal, siteSettings.currencySymbol)}\n` +
            (notes ? `Notes: ${notes}` : ""),
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setOrderRef(json.data.referenceNumber);
        clearCart();
      } else {
        setPhoneError(json?.error?.message || "Could not submit order. Please try WhatsApp.");
      }
    } catch {
      setPhoneError("Network error submitting order. Please try WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  if (orderRef) {
    return (
      <div className="container-page py-12">
        <div className="mx-auto max-w-xl rounded-md border border-status-success bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-2.5 text-status-success">
            <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-navy-deep">
              Order Received ({orderRef})
            </h1>
          </div>
          <p className="mt-3 text-sm text-text-secondary">
            Thank you, {fullName}! Our Homagama team will verify your order on{" "}
            <strong className="font-mono text-navy-deep">{phone}</strong> prior to dispatch.
          </p>
          {paymentMethod === "bank_transfer" && siteSettings.bankDetails && (
            <div className="mt-4 rounded-sm border border-border-subtle bg-ice p-4 font-mono text-xs text-navy-deep">
              <p className="font-bold">Bank Transfer Details (Reference: {orderRef})</p>
              <p className="mt-1">{siteSettings.bankDetails.accountName}</p>
              <p>
                {siteSettings.bankDetails.bank} — {siteSettings.bankDetails.branch}
              </p>
              <p>Account: {siteSettings.bankDetails.accountNumber}</p>
            </div>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={buildWhatsAppUrl(
                `Hi ${siteSettings.brandName}! My Order Ref is ${orderRef}.`,
                siteSettings.whatsappInternational
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp px-5"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Message on WhatsApp</span>
            </a>
            <Link href="/shop" className="btn-outline-navy px-5">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ice text-cobalt">
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-h1 mt-4 text-navy-deep">Your bag is empty</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Add garments to your bag or request a bulk custom printing quote.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/shop" className="btn-primary px-6">
            Browse Catalog
          </Link>
          <Link href="/get-a-quote" className="btn-outline-navy px-6">
            Get a Quote
          </Link>
        </div>
      </div>
    );
  }

  const SummaryBlock = () => (
    <div className="space-y-4">
      <ul className="divide-y divide-border-subtle">
        {items.map((item) => (
          <li key={item.key} className="flex items-start justify-between gap-3 py-2.5 text-sm">
            <div className="min-w-0">
              <p className="font-semibold text-navy-deep">{item.name}</p>
              <p className="text-xs text-text-secondary">
                {item.colorName} · Size {item.size} · Qty {item.quantity}
              </p>
            </div>
            <span className="shrink-0 font-mono font-semibold tabular-nums text-navy-deep">
              {formatLkr(item.priceLkr * item.quantity, siteSettings.currencySymbol)}
            </span>
          </li>
        ))}
      </ul>

      <div className="space-y-2 border-t border-border-subtle pt-3 text-sm">
        <div className="flex justify-between">
          <span className="text-text-secondary">Subtotal</span>
          <span className="font-mono font-semibold tabular-nums text-navy-deep">
            {formatLkr(subtotalLkr, siteSettings.currencySymbol)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-secondary">
            Delivery ({paymentMethod === "pickup" ? "Homagama Pickup" : district})
          </span>
          <span className="font-mono font-semibold tabular-nums text-navy-deep">
            {deliveryFee === 0 ? "FREE" : formatLkr(deliveryFee, siteSettings.currencySymbol)}
          </span>
        </div>
        <div className="flex justify-between border-t border-border-subtle pt-2 text-base font-bold text-navy-deep">
          <span>Total</span>
          <span className="font-mono tabular-nums">
            {formatLkr(grandTotal, siteSettings.currencySymbol)}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-page py-8 lg:py-12">
      <h1 className="text-h1 text-navy-deep">Checkout</h1>
      <p className="mt-1 text-sm text-text-secondary">
        Islandwide Cash on Delivery, Bank Transfer, or Homagama Workshop Pickup.
      </p>

      {/* Mobile Collapsible Order Summary */}
      <div className="mt-5 rounded-md border border-border-subtle bg-white lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((o) => !o)}
          aria-expanded={mobileSummaryOpen}
          className="flex min-h-[48px] w-full items-center justify-between px-4 text-sm font-bold text-navy-deep"
        >
          <span>Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
          <span className="flex items-center gap-2 font-mono font-bold tabular-nums">
            {formatLkr(grandTotal, siteSettings.currencySymbol)}
            <ChevronDown
              className={`h-4 w-4 transition-transform ${mobileSummaryOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </span>
        </button>
        {mobileSummaryOpen && (
          <div className="border-t border-border-subtle px-4 pb-4 pt-2">
            <SummaryBlock />
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-md border border-border-subtle bg-white p-5 shadow-card sm:p-6"
        >
          <fieldset className="space-y-4">
            <legend className="font-display text-lg font-bold text-navy-deep">
              1. Contact Information
            </legend>

            <div>
              <label htmlFor="chk-name" className="block text-sm font-bold text-navy-deep">
                Full Name *
              </label>
              <input
                id="chk-name"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="chk-phone" className="block text-sm font-bold text-navy-deep">
                  Sri Lanka Mobile *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  placeholder={siteSettings.whatsapp}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
                />
                {phoneError && (
                  <p className="mt-1 text-xs font-medium text-status-error">{phoneError}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-sm font-bold text-navy-deep">
                  Email (Optional)
                </label>
                <input
                  id="chk-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </fieldset>

          <fieldset className="space-y-4 border-t border-border-subtle pt-5">
            <legend className="font-display text-lg font-bold text-navy-deep">
              2. Delivery Details
            </legend>

            <div>
              <label htmlFor="chk-address" className="block text-sm font-bold text-navy-deep">
                Street Address *
              </label>
              <input
                id="chk-address"
                type="text"
                autoComplete="street-address"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="chk-city" className="block text-sm font-bold text-navy-deep">
                  City / Town *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="chk-district" className="block text-sm font-bold text-navy-deep">
                  District *
                </label>
                <select
                  id="chk-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="chk-notes" className="block text-sm font-bold text-navy-deep">
                Delivery Notes
              </label>
              <input
                id="chk-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Landmark or preferred call time"
                className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
              />
            </div>
          </fieldset>

          <fieldset className="space-y-3 border-t border-border-subtle pt-5">
            <legend className="font-display text-lg font-bold text-navy-deep">
              3. Payment & Collection
            </legend>

            {[
              {
                id: "cod" as const,
                title: "Cash on Delivery (COD)",
                desc: "Pay the courier in cash when your parcel arrives anywhere in Sri Lanka.",
              },
              {
                id: "bank_transfer" as const,
                title: "Local Bank Transfer / CEFT",
                desc: "Direct bank transfer prior to dispatch.",
              },
              {
                id: "pickup" as const,
                title: `Workshop Pickup (${siteSettings.city})`,
                desc: siteSettings.pickupNote,
              },
            ].map((m) => (
              <label
                key={m.id}
                className={`block cursor-pointer rounded-md border p-4 transition-colors ${
                  paymentMethod === m.id
                    ? "border-2 border-cobalt bg-ice/60"
                    : "border-border-subtle bg-white hover:border-cobalt/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                    className="mt-1 h-4 w-4 accent-cobalt"
                  />
                  <div>
                    <p className="text-sm font-bold text-navy-deep">{m.title}</p>
                    <p className="mt-0.5 text-xs text-text-secondary">{m.desc}</p>
                  </div>
                </div>
              </label>
            ))}
          </fieldset>

          <div className="space-y-2.5 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary min-h-[48px] w-full"
            >
              {submitting
                ? "Submitting Order..."
                : `Confirm Order · ${formatLkr(grandTotal, siteSettings.currencySymbol)}`}
            </button>
            <a
              href={buildWhatsAppUrl(whatsappOrderText, siteSettings.whatsappInternational)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp min-h-[44px] w-full"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Checkout via WhatsApp</span>
            </a>
          </div>
        </form>

        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-md border border-border-subtle bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-navy-deep">Order Summary</h2>
            <div className="mt-4">
              <SummaryBlock />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
