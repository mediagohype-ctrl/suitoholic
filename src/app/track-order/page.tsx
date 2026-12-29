"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowUpRight, Headphones, MapPin, Package, ReceiptText, Search } from "lucide-react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useContent } from "@/context/SiteDataProvider";
import { apiFetch, formatMoney } from "@/lib/api";
import { ORDER_STATUS_LABELS, type Order } from "@/lib/types";

const inputClass =
  "w-full bg-[#F5F4F0] border border-[#E5E3DD] rounded-xl px-4 py-3 text-sm text-black focus:outline-none focus:border-black placeholder:text-[#999999]";

const trackingSteps = [
  { status: "pending", label: "Order placed", text: "We received your order." },
  { status: "confirmed", label: "Order confirmed", text: "Your order has been confirmed." },
  { status: "in_tailoring", label: "Preparing your order", text: "Your garments are being prepared." },
  { status: "shipped", label: "Shipped", text: "Your order is on its way." },
  { status: "delivered", label: "Delivered", text: "Your order has been delivered." },
] as const;

const panelClass = "rounded-2xl border border-[#b49a78]/55 bg-[#f6ebdc] p-5 sm:p-6";

function TrackingDetails({ order }: { order: Order }) {
  const activeIndex = trackingSteps.findIndex(({ status }) => status === order.status);
  const cancelled = order.status === "cancelled";
  const address = order.shippingAddress;
  const currentStatus = trackingSteps[activeIndex]?.label ?? ORDER_STATUS_LABELS[order.status];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#211b16] px-5 py-4 text-[#fff4e4] sm:px-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide">Order #{order.orderNumber}</p>
          <h2 className="mt-1 font-serif-luxury text-2xl font-bold sm:text-3xl">Track your order</h2>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[#b49a78]/60 px-3 py-2">
          <Package size={18} aria-hidden="true" className="text-[#d3b485]" />
          <div><p className="text-xs">Current status</p><p className="text-sm font-bold">{currentStatus}</p></div>
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr] lg:items-start">
        <section aria-labelledby="progress-heading" className={panelClass}>
          <h3 id="progress-heading" className="font-serif-luxury text-xl font-bold">Order progress</h3>
          {cancelled ? (
            <p className="mt-4 rounded-xl bg-red-100 p-4 text-sm font-semibold text-red-900">This order has been cancelled.</p>
          ) : (
            <ol className="mt-4">
              {trackingSteps.map(({ status, label, text }, index) => {
                const reached = index <= activeIndex;
                const current = index === activeIndex;
                const event = order.history?.find((entry) => entry.status === status);
                const date = event?.createdAt ?? (index === 0 ? order.createdAt : undefined);
                return (
                  <li key={status} aria-current={current ? "step" : undefined} className="relative grid grid-cols-[1.25rem_1fr] gap-3 pb-3 last:pb-0">
                    {index < trackingSteps.length - 1 && <span aria-hidden="true" className="absolute top-5 bottom-[-1rem] left-[9px] w-px bg-[#b49a78]/65" />}
                    <span aria-hidden="true" className={`relative z-10 mt-3 size-5 rounded-full border-2 ${reached ? "border-[#825b2e] bg-[#825b2e]" : "border-[#b49a78] bg-[#f6ebdc]"} ${current ? "ring-4 ring-[#b49a78]/35" : ""}`} />
                    <div className={`rounded-xl px-3 py-2.5 ${current ? "bg-[#ead9c1]" : ""}`}>
                      <p className={`text-sm font-bold ${reached ? "text-[#211b16]" : "text-[#655548]"}`}>{label}</p>
                      {reached && <p className="mt-1 text-sm text-[#57483b]">{event?.note || text}</p>}
                      {reached && date && <time dateTime={date} className="mt-1 block text-xs text-[#57483b]">{new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</time>}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
        <aside className="space-y-4">
          <section aria-labelledby="order-details-heading" className={panelClass}>
            <h3 id="order-details-heading" className="flex items-center gap-2 font-serif-luxury text-xl font-bold"><ReceiptText size={18} aria-hidden="true" /> Order details</h3>
            <div className="my-4 flex flex-wrap justify-between gap-2 border-b border-[#b49a78]/45 pb-4 text-sm"><span>Order total</span><strong>{order.totalLabel || formatMoney(order.total)}</strong></div>
            <h4 className="flex items-center gap-2 text-sm font-bold"><MapPin size={17} aria-hidden="true" /> Delivery address</h4>
            <address className="mt-2 text-sm leading-relaxed text-[#57483b] not-italic">
              <div>{[address.line1, address.line2].filter(Boolean).join(", ")}</div>
              <div>{[address.city, address.state, address.postalCode].filter(Boolean).join(", ")}</div>
              <div>{address.country}</div>
            </address>
          </section>
          <Link href="/contact#customer-support-heading" className="flex items-center gap-2 rounded-xl border border-[#b49a78]/55 bg-[#f6ebdc] px-4 py-3 text-sm font-bold hover:bg-[#ead9c1]">
            <Headphones size={19} aria-hidden="true" /> Contact customer care <ArrowUpRight size={16} aria-hidden="true" className="ml-auto" />
          </Link>
        </aside>
      </div>
    </div>
  );
}

function TrackOrderContent() {
  const c = useContent("bag");
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") ?? "");
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(() => Boolean(searchParams.get("order") && searchParams.get("email")));

  const fetchOrder = (num: string, mail: string) =>
    apiFetch<Order>(`/orders/${encodeURIComponent(num.trim().toUpperCase())}?email=${encodeURIComponent(mail.trim())}`);

  const handleResult = useCallback((promise: Promise<Order>) => {
    promise
      .then((found) => {
        setOrder(found);
        setError(null);
      })
      .catch((err: Error) => {
        setOrder(null);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  // Auto-lookup when arriving from the confirmation page with both values in the URL
  useEffect(() => {
    const num = searchParams.get("order");
    const mail = searchParams.get("email");
    if (num && mail) handleResult(fetchOrder(num, mail));
  }, [searchParams, handleResult]);

  return (
    <div className="flex min-h-screen flex-col bg-store-canvas text-[#211b16]">
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 pt-32 pb-16 sm:px-8 sm:pt-36">
        <h1 className="font-serif-luxury text-3xl font-bold uppercase tracking-wide sm:text-4xl">My Account</h1>
        <Link href="/orders" className="inline-flex items-center gap-2 text-sm text-[#57483b] hover:underline"><ArrowLeft size={16} aria-hidden="true" /> Back to orders</Link>
        {order ? (
          <>
            <TrackingDetails order={order} />
            <button type="button" onClick={() => setOrder(null)} className="text-sm font-semibold underline underline-offset-4">Track another order</button>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setLoading(true);
              setError(null);
              handleResult(fetchOrder(orderNumber, email));
            }}
            className={panelClass + " space-y-5"}
          >
            <h2 className="font-serif-luxury text-2xl font-bold">Track your order</h2>
            <p className="text-sm text-[#57483b]">{c.track.text}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black">{c.track.orderNumberLabel}</span>
                <input required className={inputClass} value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="SUIT-100001" />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black">{c.track.emailLabel}</span>
                <input required type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@example.com" />
              </label>
            </div>
            {error && (
              <div role="alert" className="flex items-center gap-2 text-rose-600 text-xs font-semibold">
                <AlertCircle size={14} /> {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black hover:bg-neutral-800 disabled:opacity-60 text-white rounded-full py-4 text-xs font-bold tracking-[0.16em] uppercase flex items-center justify-center gap-2 shadow-sm hover:shadow transition-all cursor-pointer"
            >
              <Search size={14} /> {c.track.submitLabel}
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={null}>
      <TrackOrderContent />
    </Suspense>
  );
}
