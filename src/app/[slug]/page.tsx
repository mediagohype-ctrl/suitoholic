"use client";

import React, { useState, useMemo } from "react";
import { notFound, useParams } from "next/navigation";
import { AlertCircle, CheckCircle2, ChevronDown, HelpCircle, Sparkles } from "lucide-react";
import PageShell from "@/components/bag/PageShell";
import { useContent } from "@/context/SiteDataProvider";
import { apiFetch } from "@/lib/api";

function formatInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-black">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

/** Renders the lightweight "## heading / ### subheading / - bullet / paragraph" format used by info pages without any enclosing card. */
function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-6 text-[15px] sm:text-[16px] leading-relaxed text-[#2C2723]">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        return (
          <div key={i} className="space-y-3">
            {lines.map((line, j) => {
              if (line.startsWith("## "))
                return (
                  <h2
                    key={j}
                    className="font-serif-luxury text-xl sm:text-2xl font-bold text-black tracking-[0.06em] uppercase leading-tight pt-8 pb-2.5 border-b border-[#D5CFC5]"
                  >
                    {line.slice(3)}
                  </h2>
                );
              if (line.startsWith("### "))
                return (
                  <h3
                    key={j}
                    className="font-serif-luxury text-base sm:text-lg font-bold text-black tracking-wide pt-4"
                  >
                    {line.slice(4)}
                  </h3>
                );
              if (line.startsWith("- "))
                return (
                  <p key={j} className="pl-6 relative before:content-['•'] before:absolute before:left-2 before:text-[#8C7355] font-normal leading-relaxed text-[#2C2723]">
                    {formatInline(line.slice(2))}
                  </p>
                );
              return (
                <p key={j} className="leading-relaxed text-[#2C2723]">
                  {formatInline(line)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function FaqAccordion({ text }: { text: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Parse questions from markdown body (## Question\nAnswer)
  const parsedSections = useMemo(() => {
    const rawBlocks = text.split(/\n\s*##\s+/).filter(Boolean);
    const list: { q: string; a: string }[] = [];

    rawBlocks.forEach((b) => {
      const clean = b.startsWith("## ") ? b.slice(3) : b;
      const parts = clean.split("\n");
      const question = parts[0]?.trim();
      const answer = parts.slice(1).join("\n").trim();
      if (question && answer) {
        list.push({ q: question, a: answer });
      }
    });

    // Curated bespoke concierge FAQs
    const defaultCurated = [
      {
        q: "Can I return or exchange an item?",
        a: "Returns or exchanges are accepted only for wrong products delivered or eligible size issues, within 7 days of delivery, subject to the conditions in our Return & Exchange Policy. Reach out to infosuitoholic@gmail.com with photos.",
      },
      {
        q: "What payment methods are supported?",
        a: "We accept all major UPI apps (Google Pay, PhonePe, Paytm, BHIM), Net Banking, and Partial Cash on Delivery (a 25% advance commitment with the balance settled upon doorstep delivery).",
      },
      {
        q: "What fabrics do you use?",
        a: "We curate 100% certified Egyptian Giza Cotton, American Supima Cotton, Normandy Linen, and Australian Merino wool sourced from heritage mills including Albini, Thomas Mason, and Monti.",
      },
      {
        q: "Can I customize the collar, cuffs, and monogram?",
        a: "Yes. Every shirt can be customized with 8 collar variants, 4 cuff profiles, placket styles, back darts, and personalized monogram embroidery in gold, white, or tonal silk thread.",
      },
      {
        q: "How long does tailoring and delivery take?",
        a: "Ready-made orders dispatch in 2–5 business days and customized orders in 7–15 business days, followed by estimated courier delivery of 3–7 business days across India.",
      },
    ];

    // Merge without duplicates
    const combined = [...list];
    defaultCurated.forEach((c) => {
      if (!combined.some((item) => item.q.toLowerCase() === c.q.toLowerCase())) {
        combined.push(c);
      }
    });

    return combined;
  }, [text]);

  return (
    <div className="divide-y divide-[#D5CFC5] border-y border-[#D5CFC5]">
      {parsedSections.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            className="transition-colors duration-200"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full text-left py-5 flex items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-6 h-6 rounded-full bg-[#DFD8CC] text-[#6E4F32] text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="font-serif-luxury text-base sm:text-lg font-bold text-black tracking-wide group-hover:text-[#8C7355] transition-colors">
                  {item.q}
                </span>
              </div>
              <ChevronDown
                size={18}
                className={`text-black shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            {isOpen && (
              <div className="pb-6 pt-1 pl-9 text-[15px] text-[#44403C] leading-relaxed animate-in fade-in duration-150">
                <p className="whitespace-pre-line">{item.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const inputClass =
  "w-full bg-[#F5F4F0] border border-[#E5E3DD] rounded-xl px-4 py-3 text-sm text-black focus:outline-none focus:border-black placeholder:text-[#999999]";

function ContactForm() {
  const { contactForm: c } = useContent("infoPages");
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError(null);
    try {
      await apiFetch("/inquiries", { method: "POST", body: { type: "contact", ...form } });
      setState("sent");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <div className="flex items-center gap-2 bg-emerald-800 text-white rounded-2xl p-4 text-sm font-semibold">
        <CheckCircle2 size={18} /> {c.successMessage}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="border-t border-[#D5CFC5] pt-10 mt-12 space-y-5">
      <h2 className="text-[11px] font-bold tracking-[0.22em] uppercase text-black">{c.heading}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black">{c.nameLabel}</span>
          <input required className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label className="block space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black">{c.emailLabel}</span>
          <input required type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black">{c.phoneLabel}</span>
        <input type="tel" className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </label>
      <label className="block space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black">{c.messageLabel}</span>
        <textarea required rows={5} className={inputClass} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      </label>
      {error && (
        <p role="alert" className="flex items-center gap-2 text-xs font-semibold text-rose-600">
          <AlertCircle size={14} /> {error}
        </p>
      )}
      <button
        type="submit"
        disabled={state === "sending"}
        className="w-full sm:w-auto px-8 bg-black hover:bg-neutral-800 disabled:opacity-60 text-white py-4 rounded-full text-xs font-bold tracking-[0.16em] uppercase transition-all shadow-sm hover:shadow cursor-pointer"
      >
        {state === "sending" ? c.sendingLabel : c.submitLabel}
      </button>
    </form>
  );
}

export default function InfoPage() {
  const params = useParams();
  const rawSlug = String(params?.slug ?? "");
  const slugAliases: Record<string, string> = {
    "return-exchange": "returns",
    "returns-and-exchanges": "returns",
    "refund-policy": "returns",
    "shipping-policy": "shipping",
    "privacy-policy": "privacy",
    "terms-and-conditions": "terms",
    "terms-of-service": "terms",
    "fabric-care-guide": "fabric-care",
  };
  const slug = slugAliases[rawSlug] || rawSlug;
  const { pages } = useContent("infoPages");
  const page = pages.find((p) => p.slug === slug);
  if (!page) notFound();

  const isFaq = slug === "faq";

  return (
    <PageShell eyebrow={page.eyebrow} title={page.title} showShowcase={false}>
      <div className="max-w-4xl mx-auto space-y-6">
        {page.intro && (
          <p className="text-base sm:text-lg text-[#55504A] leading-relaxed mb-4">
            {page.intro}
          </p>
        )}

        {isFaq ? (
          <FaqAccordion text={page.body} />
        ) : (
          <div className="w-full">
            <RichText text={page.body} />
          </div>
        )}

        {page.showContactForm && <ContactForm />}
      </div>
    </PageShell>
  );
}
