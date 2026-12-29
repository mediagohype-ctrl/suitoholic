"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LocateFixed, Plus, X } from "lucide-react";
import type { SavedAddress } from "@/app/saved-addresses/page";

export const DELIVERY_LOCATION_KEY = "suitoholic_delivery_location";
export type DeliveryLocation = { city?: string; pincode: string };
const indianPin = /^[1-9][0-9]{5}$/;

export async function lookupPinPlace(pin: string, signal: AbortSignal) {
  if (!indianPin.test(pin)) return undefined;
  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(6000)]),
    });
    if (!response.ok) return undefined;
    const results = await response.json() as { PostOffice?: { District?: string; State?: string }[] }[];
    const office = results[0]?.PostOffice?.[0];
    return office?.District?.trim() || office?.State?.trim();
  } catch {
    return undefined;
  }
}

export default function DeliveryLocationDialog({ addresses, location, onSelect, onClose }: {
  addresses: SavedAddress[];
  location?: DeliveryLocation;
  onSelect: (location: DeliveryLocation) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pin, setPin] = useState(location?.pincode ?? "");
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);
  const [applying, setApplying] = useState(false);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => {
      requestRef.current?.abort();
      dialog?.close();
    };
  }, []);

  async function detectLocation() {
    const request = new AbortController();
    requestRef.current = request;
    setLocating(true);
    setError("");
    try {
      const { coords } = await new Promise<GeolocationPosition>((resolve, reject) => {
        if (!navigator.geolocation) return reject(new Error("Location unavailable"));
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 15000,
        });
      });
      if (request.signal.aborted) return;
      const query = new URLSearchParams({ latitude: String(coords.latitude), longitude: String(coords.longitude), localityLanguage: "en" });
      const response = await fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?" + query, { signal: AbortSignal.any([request.signal, AbortSignal.timeout(10000)]) });
      if (!response.ok) throw new Error("Location lookup failed");
      const result = await response.json();
      if (result.countryCode !== "IN" || !indianPin.test(result.postcode ?? "")) throw new Error("PIN unavailable");
      const city = result.city?.trim() || result.locality?.trim() || result.localityName?.trim()
        || await lookupPinPlace(result.postcode, request.signal) || result.principalSubdivision?.trim();
      if (!request.signal.aborted) {
        onSelect({ city, pincode: result.postcode });
      }
    } catch {
      if (!request.signal.aborted) setError("We couldn’t detect an Indian PIN code. Enter it below.");
    } finally {
      if (!request.signal.aborted) setLocating(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delivery-location-heading"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-[#b49a78]/60 bg-store-canvas p-0 text-[#211b16] shadow-2xl backdrop:bg-black/50"
    >
      <div>
        <div className="flex items-center justify-between gap-4 border-b border-[#b49a78]/50 px-5 py-5 sm:px-6">
          <h2 id="delivery-location-heading" className="font-serif-luxury text-xl font-bold sm:text-2xl">Choose your delivery location</h2>
          <button type="button" onClick={onClose} aria-label="Close delivery location" className="shrink-0 rounded-full p-1 hover:bg-black/10">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4 bg-[#f6ebdc] p-5 sm:p-6">
          <p className="text-sm text-[#57483b]">Select a saved address or enter a PIN code for delivery.</p>
          {addresses.length > 0 && (
            <ul className="max-h-48 space-y-2 overflow-y-auto">
              {addresses.map((address) => (
                <li key={address.id}>
                  <button type="button" onClick={() => onSelect({ city: address.city, pincode: address.pincode })} className="block w-full rounded-xl border border-[#c8b395] p-3 text-left hover:bg-[#e5d9ca]">
                    <span className="block text-sm font-bold">{address.name}</span>
                    <span className="mt-1 block text-sm text-[#57483b]">{[address.address, address.locality, address.city, [address.state, address.pincode].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <Link href="/saved-addresses" onClick={onClose} className="inline-flex items-center gap-1.5 hover:underline"><Plus size={16} /> Add an address</Link>
            <button type="button" disabled={locating || applying} onClick={detectLocation} className="inline-flex items-center gap-1.5 hover:underline disabled:opacity-60"><LocateFixed size={16} /> {locating ? "Finding your location…" : "Use my current location"}</button>
          </div>
          <form onSubmit={async (event) => {
            event.preventDefault();
            if (locating || applying) return;
            if (!indianPin.test(pin)) { setError("Enter a valid 6-digit Indian PIN code."); return; }
            const request = new AbortController();
            requestRef.current = request;
            setApplying(true);
            const match = addresses.find((address) => address.pincode === pin);
            const city = match?.city?.trim() || (location?.pincode === pin ? location.city?.trim() : undefined)
              || await lookupPinPlace(pin, request.signal);
            if (!request.signal.aborted) onSelect({ pincode: pin, city });
          }}>
            <label htmlFor="delivery-pin" className="mb-2 flex items-center gap-3 text-xs text-[#57483b] before:h-px before:flex-1 before:bg-[#c8b395] after:h-px after:flex-1 after:bg-[#c8b395] sm:text-sm">Or enter an Indian PIN code</label>
            <div className="flex gap-2">
              <input id="delivery-pin" value={pin} onChange={(event) => { setPin(event.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} inputMode="numeric" autoComplete="postal-code" placeholder="6-digit PIN code" className="min-w-0 flex-1 rounded-lg border border-[#b49a78] bg-[#fff8ee] px-3 py-3" />
              <button type="submit" disabled={locating || applying} className="rounded-lg bg-black px-5 py-3 text-sm font-bold text-white hover:bg-[#33271f] disabled:opacity-60">{applying ? "Checking…" : "Apply"}</button>
            </div>
            {error && <p role="alert" className="mt-2 text-sm text-red-800">{error}</p>}
          </form>
        </div>
      </div>
    </dialog>
  );
}
