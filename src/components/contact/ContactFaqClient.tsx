"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronDown, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { CmsContactPage, CmsFaq, CmsSiteSettings } from "@/lib/cms-types";
import { buildWhatsAppUrl, formatLkr, isValidSriLankaMobile } from "@/lib/format";
import { CmsImage } from "@/components/ui/CmsImage";

interface ContactFaqClientProps {
  contact: CmsContactPage;
  siteSettings: CmsSiteSettings;
  faqs: CmsFaq[];
}

export function ContactFaqClient({ contact, siteSettings, faqs }: ContactFaqClientProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(contact.topicOptions?.[0]?.label || "General Inquiry");
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentData, setSentData] = useState<{
    referenceNumber: string;
    whatsappSummaryUrl: string;
  } | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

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
    if (!message.trim()) {
      setErrorMsg("Please write a short message.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          topic,
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMsg(json?.error?.message || "Failed to send message.");
      } else {
        setSentData(json.data);
      }
    } catch {
      setErrorMsg("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  };

  const telHref = `tel:${siteSettings.phone.replace(/[^\d+]/g, "")}`;
  const waHref =
    siteSettings.whatsappUrl ||
    buildWhatsAppUrl(`Hi ${siteSettings.brandName}! I have an inquiry.`, siteSettings.whatsappInternational);

  return (
    <div>
      {/* Navy Banner */}
      <section className="dark-surface relative overflow-hidden bg-navy py-10 text-white lg:py-14">
        {contact.bannerImageUrl && (
          <div className="absolute inset-0 opacity-20">
            <CmsImage
              src={contact.bannerImageUrl}
              alt={contact.bannerImageAlt || contact.heading}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="container-page relative z-10 max-w-3xl">
          <span className="bb-eyebrow-dark inline-flex rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider">
            {contact.eyebrow}
          </span>
          <h1 className="text-h1 mt-3 text-white">{contact.heading}</h1>
          <p className="text-body-lg mt-2 text-[#E2E8F0]">{contact.subtitle}</p>
        </div>
      </section>

      <div className="container-page py-10 lg:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left: Direct Channels & Map */}
          <div className="space-y-6">
            <div className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
              <h2 className="font-display text-lg font-bold text-navy-deep">
                {contact.contactDetailsHeading}
              </h2>
              <div className="mt-4 space-y-3 text-sm text-text-secondary">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                  <span>{siteSettings.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                  <a href={telHref} className="font-mono font-semibold text-navy-deep hover:underline">
                    {siteSettings.phone}
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                  <a href={`mailto:${siteSettings.email}`} className="text-navy-deep hover:underline">
                    {siteSettings.email}
                  </a>
                </p>
                <p className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                  <span>{siteSettings.openingHours}</span>
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp flex-1"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp {siteSettings.whatsapp}</span>
                </a>
                <a href={telHref} className="btn-outline-navy px-5">
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>

            {/* Shipping & Pickup Info */}
            <section id="shipping" className="rounded-md border border-border-subtle bg-ice p-6">
              <h2 className="font-display text-base font-bold text-navy-deep">
                Delivery & Workshop Pickup
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                <li>
                  <strong className="text-navy-deep">Colombo & Suburbs:</strong>{" "}
                  {siteSettings.shipping.colomboTimeline} (
                  {formatLkr(siteSettings.shipping.colomboFeeLkr, siteSettings.currencySymbol)})
                </li>
                <li>
                  <strong className="text-navy-deep">Outstation (All 25 Districts):</strong>{" "}
                  {siteSettings.shipping.outstationTimeline} (
                  {formatLkr(siteSettings.shipping.outstationFeeLkr, siteSettings.currencySymbol)})
                </li>
                <li className="font-semibold text-status-success">
                  Free Colombo delivery on orders over{" "}
                  {formatLkr(siteSettings.shipping.freeThresholdLkr, siteSettings.currencySymbol)}.
                </li>
                <li>{siteSettings.pickupNote}</li>
              </ul>
            </section>

            {/* Google Maps Embed */}
            {contact.mapEmbedQuery && (
              <div className="overflow-hidden rounded-md border border-border-subtle bg-ice">
                <iframe
                  title="Thread & Stitch Homagama Workshop Map"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(contact.mapEmbedQuery)}&output=embed`}
                  className="h-60 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                {contact.mapDirectionsUrl && (
                  <div className="border-t border-border-subtle bg-white px-4 py-2.5 text-right">
                    <a
                      href={contact.mapDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-cobalt hover:underline"
                    >
                      Open Directions in Google Maps →
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Contact Form & Quick FAQs */}
          <div className="space-y-6">
            <div className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
              <h2 className="text-h2 text-navy-deep">{contact.formHeading}</h2>
              <p className="mt-1 text-sm text-text-secondary">{contact.formSubheading}</p>

              {sentData ? (
                <div className="mt-5 rounded-md border border-status-success bg-ice p-5 text-sm">
                  <p className="flex items-center gap-2 font-bold text-status-success">
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Message Received ({sentData.referenceNumber})</span>
                  </p>
                  <p className="mt-2 text-text-secondary">
                    Thank you! Our Homagama support team will follow up shortly.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <a
                      href={sentData.whatsappSummaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-whatsapp px-4 text-xs"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Continue on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSentData(null)}
                      className="btn-outline-navy px-4 text-xs"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-sm font-bold text-navy-deep">
                        Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="block text-sm font-bold text-navy-deep">
                        Sri Lanka Mobile *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        inputMode="tel"
                        required
                        placeholder={siteSettings.whatsapp}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-email" className="block text-sm font-bold text-navy-deep">
                        Email (Optional)
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-topic" className="block text-sm font-bold text-navy-deep">
                        Topic
                      </label>
                      <select
                        id="contact-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
                      >
                        {(contact.topicOptions || []).map((opt) => (
                          <option key={opt.value} value={opt.label}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-msg" className="block text-sm font-bold text-navy-deep">
                      Message *
                    </label>
                    <textarea
                      id="contact-msg"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="mt-1.5 w-full rounded-sm border border-border-subtle bg-ice/40 p-3 text-base focus:border-cobalt focus:bg-white focus:outline-none"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-sm font-semibold text-status-error">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary min-h-[48px] w-full"
                  >
                    {submitting ? "Sending..." : contact.submitLabel}
                  </button>
                </form>
              )}
            </div>

            {/* FAQs Preview */}
            <section id="faq" className="rounded-md border border-border-subtle bg-white p-6">
              <h2 className="font-display text-lg font-bold text-navy-deep">
                Quick Answers
              </h2>
              <div className="mt-3 divide-y divide-border-subtle">
                {faqs.slice(0, 6).map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.id} className="py-2">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex min-h-[44px] w-full items-center justify-between gap-3 py-2 text-left text-sm font-bold text-navy-deep"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-cobalt transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-3 text-sm leading-relaxed text-text-secondary">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
