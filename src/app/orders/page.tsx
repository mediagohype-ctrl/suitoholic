"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useIsClient } from "@/lib/useIsClient";
import Link from "next/link";
import { ArrowLeft, Package, ShoppingBag, Truck } from "lucide-react";
import CatalogImage from "@/components/CatalogImage";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LAST_ORDER_KEY } from "@/lib/orders";
import { ORDER_STATUS_LABELS, type Order, type OrderStatus } from "@/lib/types";

interface UserOrder {
  orderNumber: string;
  date: string;
  statusLabel: string;
  status?: OrderStatus;
  totalLabel: string;
  items: {
    name: string;
    details: string;
    price: string;
    quantity: number;
    image: string;
  }[];
}

function CancellationDialog({ order, onClose }: { order: UserOrder; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const message = `Hello Suitoholic, I would like to request cancellation of order ${order.orderNumber}. Reason: ${reason}.`;

  return (
    <dialog ref={dialogRef} aria-labelledby="cancel-order-heading"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-auto w-[min(28rem,calc(100%-2rem))] rounded-2xl border border-[#b49a78]/55 bg-[#f6ebdc] p-6 text-[#211b16] shadow-xl backdrop:bg-black/50">
      <p className="text-xs font-bold uppercase tracking-wide text-[#57483b]">Step {reviewing ? 2 : 1} of 2</p>
      <h2 id="cancel-order-heading" className="mt-2 font-serif-luxury text-2xl font-bold">{reviewing ? "Confirm cancellation request" : "Request cancellation"}</h2>
      <p className="mt-2 text-sm">Order #{order.orderNumber} · {order.totalLabel}</p>
      {reviewing ? (
        <div className="mt-5 space-y-4">
          <p className="text-sm"><strong>Reason:</strong> {reason}</p>
          <p className="text-sm text-[#57483b]">Send the request in WhatsApp so Suitoholic can review it.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setReviewing(false)} className="rounded-lg border border-[#b49a78] px-4 py-2 text-sm font-bold">Back</button>
            <a href={`https://wa.me/919979938022?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" onClick={onClose} className="rounded-lg bg-red-800 px-4 py-2 text-sm font-bold text-white hover:bg-red-900">Confirm in WhatsApp</a>
          </div>
        </div>
      ) : (
        <form className="mt-5 space-y-4" onSubmit={(event) => { event.preventDefault(); if (reason) setReviewing(true); }}>
          <label className="block text-sm font-semibold">
            Cancellation reason
            <select value={reason} onChange={(event) => setReason(event.target.value)} required className="mt-2 block w-full rounded-lg border border-[#b49a78] bg-[#fff8ee] p-2.5">
              <option value="">Select a reason</option>
              <option>Changed my mind</option>
              <option>Ordered by mistake</option>
              <option>Need to change order details</option>
              <option>Other</option>
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-[#b49a78] px-4 py-2 text-sm font-bold">Keep Order</button>
            <button type="submit" className="rounded-lg bg-black px-4 py-2 text-sm font-bold text-white">Continue</button>
          </div>
        </form>
      )}
    </dialog>
  );
}

export default function OrdersPage() {
  const isClient = useIsClient();
  const [cancellationOrder, setCancellationOrder] = useState<UserOrder | null>(null);
  const orders = useMemo(() => {
    if (!isClient) return [];
    try {
      const list: UserOrder[] = [];
      const lastRaw = sessionStorage.getItem(LAST_ORDER_KEY);
      if (lastRaw) {
        const parsed = JSON.parse(lastRaw) as Order;
        if (parsed?.orderNumber) {
          list.push({
            orderNumber: parsed.orderNumber,
            date: parsed.createdAt ? new Date(parsed.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }) : "Date unavailable",
            status: parsed.status,
            statusLabel: parsed.status === "pending" ? "Pending" : ORDER_STATUS_LABELS[parsed.status] ?? "Status unavailable",
            totalLabel: parsed.totalLabel || `₹${(parsed.total ?? 0).toLocaleString("en-IN")}`,
            items: (parsed.items ?? []).map((item) => {
              const quantity = item.quantity || 1;
              const price = item.unitPrice ?? (item.lineTotal == null ? undefined : item.lineTotal / quantity);
              return {
                name: item.name || "Bespoke Tailored Shirt",
                details: item.size ? `Size ${item.size}` : "",
                price: price == null ? "" : `₹${price.toLocaleString("en-IN")}`,
                quantity,
                image: item.image,
              };
            }),
          });
        }
      }

      const clientOrdersRaw = localStorage.getItem("suitoholic_client_orders");
      if (clientOrdersRaw) {
        const parsedList = JSON.parse(clientOrdersRaw);
        if (Array.isArray(parsedList)) {
          parsedList.forEach((ord) => {
            if (ord?.orderNumber && !list.some((existing) => existing.orderNumber === ord.orderNumber)) {
              list.push(ord);
            }
          });
        }
      }

      return list;
    } catch {
      return [];
    }
  }, [isClient]);

  return (
    <div className="flex min-h-screen flex-col bg-store-canvas text-[#211b16]">
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 pt-32 pb-16 sm:px-8 sm:pt-36">
        <h1 className="font-serif-luxury text-3xl font-bold uppercase tracking-wide sm:text-4xl">My Account</h1>
        <Link href="/account" className="inline-flex items-center gap-2 text-sm text-[#57483b] hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> Back to account
        </Link>
        <h2 className="flex items-center gap-2 font-serif-luxury text-xl font-bold uppercase tracking-wide sm:text-2xl">
          <Package size={21} aria-hidden="true" /> My Orders
        </h2>

        {!isClient ? (
          <p role="status" className="text-sm text-[#57483b]">Loading orders?</p>
        ) : orders.length === 0 ? (
          <div className="space-y-3 rounded-2xl border border-[#b49a78]/55 bg-[#f6ebdc] p-6">
            <p className="font-semibold">No orders yet.</p>
            <div className="flex flex-wrap gap-4 text-sm font-semibold underline underline-offset-4">
              <Link href="/shop">Explore Shirts</Link>
              <Link href="/track-order">Track an Order</Link>
            </div>
          </div>
        ) : (
          <ul className="space-y-5">
            {orders.map((order) => {
              const canRequestCancellation = order.status === "pending" || order.status === "confirmed";
              const message = `Hello Suitoholic, I would like help with order ${order.orderNumber}.`;
              return (
                <li key={order.orderNumber} className="rounded-2xl border border-[#b49a78]/55 bg-[#f6ebdc] p-5 sm:p-6">
                  <div className="flex flex-wrap justify-between gap-3 border-b border-[#b49a78]/35 pb-4">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wide">Order #{order.orderNumber}</h3>
                      <p className="mt-2 text-sm text-[#57483b]">Placed on {order.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{order.totalLabel}</p>
                      <span className="mt-2 inline-block rounded border border-[#b49a78]/55 px-2 py-1 text-[10px] font-bold uppercase tracking-wide">{order.statusLabel}</span>
                    </div>
                  </div>
                  <ul className="divide-y divide-[#b49a78]/25">
                    {order.items.map((item, index) => (
                      <li key={index} className="flex items-center gap-4 py-5">
                        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-[#b49a78]/35 bg-[#fff8ee] sm:size-20">
                          {item.image ? (
                            <CatalogImage src={item.image} alt="" sizes="80px" className="size-full object-contain" />
                          ) : <ShoppingBag size={22} aria-hidden="true" className="text-[#8c7355]" />}
                        </div>
                        <div>
                          <p className="font-semibold">{item.name}</p>
                          <p className="mt-1 text-sm text-[#57483b]">Qty: {item.quantity}{item.price && ` | ${item.price} each`}</p>
                          {item.details && <p className="mt-1 text-xs text-[#57483b]">{item.details}</p>}
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="grid gap-3 border-t border-[#b49a78]/35 pt-4 sm:grid-cols-2">
                    <Link href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`} className="flex items-center justify-center gap-2 rounded-lg border border-black px-4 py-3 text-center text-xs font-bold uppercase tracking-wide hover:bg-black/5">
                      <Truck size={16} aria-hidden="true" /> Track Order
                    </Link>
                    {canRequestCancellation ? (
                      <button type="button" aria-haspopup="dialog" onClick={() => setCancellationOrder(order)} className="rounded-lg bg-red-800 px-4 py-3 text-center text-xs font-bold uppercase tracking-wide text-white hover:bg-red-900">Request Cancellation</button>
                    ) : (
                      <a href={`https://wa.me/919979938022?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-black px-4 py-3 text-center text-xs font-bold uppercase tracking-wide text-white hover:bg-neutral-800">Order Support</a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
      <Footer />
      {cancellationOrder && <CancellationDialog order={cancellationOrder} onClose={() => setCancellationOrder(null)} />}
    </div>
  );
}
