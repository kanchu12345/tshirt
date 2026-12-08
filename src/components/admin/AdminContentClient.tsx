"use client";

import React, { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type { CmsClientLogo, CmsFaq, CmsTestimonial } from "@/lib/cms-types";
import { useStore } from "@/context/StoreContext";
import { MediaPickerField } from "@/components/admin/MediaPickerModal";

interface AdminContentClientProps {
  initialClients: CmsClientLogo[];
  initialTestimonials: CmsTestimonial[];
  initialFaqs: CmsFaq[];
}

export function AdminContentClient({
  initialClients,
  initialTestimonials,
  initialFaqs,
}: AdminContentClientProps) {
  const { showToast } = useStore();
  const [tab, setTab] = useState<"clients" | "testimonials" | "faqs">("clients");

  const [clients, setClients] = useState<CmsClientLogo[]>(initialClients);
  const [testimonials, setTestimonials] = useState<CmsTestimonial[]>(initialTestimonials);
  const [faqs, setFaqs] = useState<CmsFaq[]>(initialFaqs);

  // Quick Add Forms
  const [newClient, setNewClient] = useState({ name: "", industry: "", imageUrl: "", alt: "" });
  const [newTest, setNewTest] = useState({
    authorName: "",
    role: "",
    company: "",
    location: "Colombo",
    rating: 5,
    headline: "",
    quote: "",
    avatarUrl: "",
    featured: true,
  });
  const [newFaq, setNewFaq] = useState({
    category: "Ordering & MOQ",
    question: "",
    answer: "",
  });

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cms/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newClient),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setClients((prev) => [...prev, json.data]);
      setNewClient({ name: "", industry: "", imageUrl: "", alt: "" });
      showToast("Client logo added!");
    } else {
      showToast(json?.error?.message || "Failed to add client logo.");
    }
  };

  const handleUpdateClient = async (item: CmsClientLogo) => {
    const res = await fetch("/api/cms/clients", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    if (res.ok) showToast(`Saved ${item.name}`);
  };

  const handleDeleteClient = async (id: string) => {
    const res = await fetch(`/api/cms/clients?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setClients((prev) => prev.filter((c) => c.id !== id));
      showToast("Client logo removed");
    }
  };

  const handleCreateTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cms/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTest),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setTestimonials((prev) => [...prev, json.data]);
      setNewTest({
        authorName: "",
        role: "",
        company: "",
        location: "Colombo",
        rating: 5,
        headline: "",
        quote: "",
        avatarUrl: "",
        featured: true,
      });
      showToast("Testimonial added!");
    } else {
      showToast(json?.error?.message || "Failed to add testimonial.");
    }
  };

  const handleUpdateTestimonial = async (item: CmsTestimonial) => {
    const res = await fetch("/api/cms/testimonials", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    if (res.ok) showToast(`Saved review by ${item.authorName}`);
  };

  const handleDeleteTestimonial = async (id: string) => {
    const res = await fetch(`/api/cms/testimonials?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      showToast("Testimonial removed");
    }
  };

  const handleCreateFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cms/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newFaq, displayOrder: faqs.length + 1 }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setFaqs((prev) => [...prev, json.data]);
      setNewFaq({ category: "Ordering & MOQ", question: "", answer: "" });
      showToast("FAQ added!");
    } else {
      showToast(json?.error?.message || "Failed to add FAQ.");
    }
  };

  const handleUpdateFaq = async (item: CmsFaq) => {
    const res = await fetch("/api/cms/faqs", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    if (res.ok) showToast("FAQ updated");
  };

  const handleDeleteFaq = async (id: string) => {
    const res = await fetch(`/api/cms/faqs?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      showToast("FAQ deleted");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "clients", label: `Client Logos (${clients.length})` },
          { id: "testimonials", label: `Testimonials (${testimonials.length})` },
          { id: "faqs", label: `FAQs (${faqs.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`min-h-[40px] rounded-sm px-4 text-xs font-bold uppercase tracking-wider ${
              tab === t.id ? "bg-cobalt text-white" : "bg-white text-navy-deep"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* CLIENT LOGOS */}
      {tab === "clients" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateClient}
            className="space-y-4 rounded-md border border-border-subtle bg-white p-5 shadow-card"
          >
            <h2 className="font-display text-base font-bold text-navy-deep">
              Add Valued Customer Logo
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                placeholder="Organization Name *"
                className="min-h-[40px] rounded-sm border px-3 text-sm"
              />
              <input
                type="text"
                value={newClient.industry}
                onChange={(e) => setNewClient({ ...newClient, industry: e.target.value })}
                placeholder="Industry (e.g. Logistics)"
                className="min-h-[40px] rounded-sm border px-3 text-sm"
              />
            </div>
            <MediaPickerField
              label="Client Logo Image *"
              value={newClient.imageUrl}
              onChange={(url) => setNewClient({ ...newClient, imageUrl: url })}
              altValue={newClient.alt}
              onAltChange={(alt) => setNewClient({ ...newClient, alt })}
            />
            <button type="submit" className="btn-primary px-5 text-xs">
              <Plus className="h-4 w-4" />
              <span>Add Client Logo</span>
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {clients.map((c, idx) => (
              <div key={c.id} className="space-y-3 rounded-md border bg-white p-4 shadow-card">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => {
                      const next = [...clients];
                      next[idx] = { ...c, name: e.target.value };
                      setClients(next);
                    }}
                    className="min-h-[36px] flex-1 rounded-sm border px-2.5 text-sm font-bold"
                  />
                  <input
                    type="text"
                    value={c.industry}
                    onChange={(e) => {
                      const next = [...clients];
                      next[idx] = { ...c, industry: e.target.value };
                      setClients(next);
                    }}
                    className="min-h-[36px] flex-1 rounded-sm border px-2.5 text-xs"
                  />
                </div>
                <MediaPickerField
                  label="Logo"
                  value={c.imageUrl}
                  onChange={(url) => {
                    const next = [...clients];
                    next[idx] = { ...c, imageUrl: url };
                    setClients(next);
                  }}
                />
                <div className="flex justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => handleUpdateClient(c)}
                    className="btn-primary min-h-[34px] px-3 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClient(c.id)}
                    className="inline-flex h-8 w-8 items-center justify-center text-status-error"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TESTIMONIALS */}
      {tab === "testimonials" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateTestimonial}
            className="space-y-4 rounded-md border border-border-subtle bg-white p-5 shadow-card"
          >
            <h2 className="font-display text-base font-bold text-navy-deep">Add Client Review</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={newTest.authorName}
                onChange={(e) => setNewTest({ ...newTest, authorName: e.target.value })}
                placeholder="Author Name *"
                className="min-h-[40px] rounded-sm border px-3 text-sm"
              />
              <input
                type="text"
                value={newTest.role}
                onChange={(e) => setNewTest({ ...newTest, role: e.target.value })}
                placeholder="Role"
                className="min-h-[40px] rounded-sm border px-3 text-sm"
              />
              <input
                type="text"
                value={newTest.company}
                onChange={(e) => setNewTest({ ...newTest, company: e.target.value })}
                placeholder="Company"
                className="min-h-[40px] rounded-sm border px-3 text-sm"
              />
            </div>
            <input
              type="text"
              value={newTest.headline}
              onChange={(e) => setNewTest({ ...newTest, headline: e.target.value })}
              placeholder="Review Headline"
              className="min-h-[40px] w-full rounded-sm border px-3 text-sm"
            />
            <textarea
              rows={2}
              required
              value={newTest.quote}
              onChange={(e) => setNewTest({ ...newTest, quote: e.target.value })}
              placeholder="Client quote *"
              className="w-full rounded-sm border p-2.5 text-sm"
            />
            <MediaPickerField
              label="Author Avatar"
              value={newTest.avatarUrl}
              onChange={(url) => setNewTest({ ...newTest, avatarUrl: url })}
            />
            <button type="submit" className="btn-primary px-5 text-xs">
              <Plus className="h-4 w-4" />
              <span>Add Testimonial</span>
            </button>
          </form>

          <div className="space-y-4">
            {testimonials.map((t, idx) => (
              <div key={t.id} className="space-y-3 rounded-md border bg-white p-4 shadow-card">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                  <input
                    type="text"
                    value={t.authorName}
                    onChange={(e) => {
                      const next = [...testimonials];
                      next[idx] = { ...t, authorName: e.target.value };
                      setTestimonials(next);
                    }}
                    className="min-h-[36px] rounded-sm border px-2.5 text-sm font-bold"
                  />
                  <input
                    type="text"
                    value={t.role}
                    onChange={(e) => {
                      const next = [...testimonials];
                      next[idx] = { ...t, role: e.target.value };
                      setTestimonials(next);
                    }}
                    className="min-h-[36px] rounded-sm border px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={t.company}
                    onChange={(e) => {
                      const next = [...testimonials];
                      next[idx] = { ...t, company: e.target.value };
                      setTestimonials(next);
                    }}
                    className="min-h-[36px] rounded-sm border px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={t.headline}
                    onChange={(e) => {
                      const next = [...testimonials];
                      next[idx] = { ...t, headline: e.target.value };
                      setTestimonials(next);
                    }}
                    className="min-h-[36px] rounded-sm border px-2.5 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  value={t.quote}
                  onChange={(e) => {
                    const next = [...testimonials];
                    next[idx] = { ...t, quote: e.target.value };
                    setTestimonials(next);
                  }}
                  className="w-full rounded-sm border p-2.5 text-sm"
                />
                <MediaPickerField
                  label="Avatar"
                  value={t.avatarUrl}
                  onChange={(url) => {
                    const next = [...testimonials];
                    next[idx] = { ...t, avatarUrl: url };
                    setTestimonials(next);
                  }}
                />
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleUpdateTestimonial(t)}
                    className="btn-primary min-h-[34px] px-3 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Review</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTestimonial(t.id)}
                    className="inline-flex h-8 w-8 items-center justify-center text-status-error"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQS */}
      {tab === "faqs" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateFaq}
            className="space-y-3 rounded-md border border-border-subtle bg-white p-5 shadow-card"
          >
            <h2 className="font-display text-base font-bold text-navy-deep">Add New FAQ</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={newFaq.category}
                onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                className="min-h-[40px] rounded-sm border px-3 text-sm"
              >
                <option value="Ordering & MOQ">Ordering & MOQ</option>
                <option value="Printing & Embroidery">Printing & Embroidery</option>
                <option value="Delivery & Pickup">Delivery & Pickup</option>
                <option value="Sizing & Care">Sizing & Care</option>
              </select>
              <input
                type="text"
                required
                value={newFaq.question}
                onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                placeholder="Question *"
                className="min-h-[40px] rounded-sm border px-3 text-sm sm:col-span-2"
              />
            </div>
            <textarea
              rows={2}
              required
              value={newFaq.answer}
              onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
              placeholder="Answer *"
              className="w-full rounded-sm border p-2.5 text-sm"
            />
            <button type="submit" className="btn-primary px-5 text-xs">
              <Plus className="h-4 w-4" />
              <span>Add FAQ</span>
            </button>
          </form>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div key={faq.id} className="space-y-2 rounded-md border bg-white p-4 shadow-card">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={faq.category}
                    onChange={(e) => {
                      const next = [...faqs];
                      next[idx] = { ...faq, category: e.target.value };
                      setFaqs(next);
                    }}
                    className="min-h-[36px] w-48 rounded-sm border px-2.5 text-xs font-bold text-cobalt"
                  />
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...faqs];
                      next[idx] = { ...faq, question: e.target.value };
                      setFaqs(next);
                    }}
                    className="min-h-[36px] flex-1 rounded-sm border px-2.5 text-sm font-bold"
                  />
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...faq, answer: e.target.value };
                    setFaqs(next);
                  }}
                  className="w-full rounded-sm border p-2.5 text-sm"
                />
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => handleUpdateFaq(faq)}
                    className="btn-primary min-h-[34px] px-3 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save FAQ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFaq(faq.id)}
                    className="inline-flex h-8 w-8 items-center justify-center text-status-error"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
