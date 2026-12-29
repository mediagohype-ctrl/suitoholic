"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { readBrowserJson } from "@/lib/browser-storage";
import { useIsClient } from "@/lib/useIsClient";
import Link from "next/link";
import {
  MapPin,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Home,
  Briefcase,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export interface SavedAddress {
  id: string;
  name: string;
  phone: string;
  pincode: string;
  address: string;
  locality: string;
  city: string;
  state: string;
  landmark?: string;
  alternatePhone?: string;
  addressType: "home" | "work";
  isDefault?: boolean;
}

const STORAGE_ADDRESSES_KEY = "suitoholic_saved_addresses";

const INITIAL_SAMPLE_ADDRESSES: SavedAddress[] = [];

export default function SavedAddressesPage() {
  const isClient = useIsClient();
  const loading = !isClient;
  const storedAddresses = useMemo(() => {
    if (!isClient) return [];
    const stored = readBrowserJson<SavedAddress[]>(STORAGE_ADDRESSES_KEY);
    return Array.isArray(stored) ? stored : INITIAL_SAMPLE_ADDRESSES;
  }, [isClient]);
  const [editedAddresses, setAddresses] = useState<SavedAddress[]>();
  const addresses = editedAddresses ?? storedAddresses;
  const [showAddressForm, setShowAddressForm] = useState(false);
  const addressFormRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (showAddressForm) addressFormRef.current?.querySelector("input")?.focus();
  }, [showAddressForm]);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<Omit<SavedAddress, "id">>({
    name: "",
    phone: "",
    pincode: "",
    address: "",
    locality: "",
    city: "",
    state: "",
    landmark: "",
    alternatePhone: "",
    addressType: "home",
    isDefault: false,
  });
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_ADDRESSES_KEY) === null) {
        localStorage.setItem(STORAGE_ADDRESSES_KEY, JSON.stringify(INITIAL_SAMPLE_ADDRESSES));
      }
    } catch {
      // Storage unavailable.
    }
  }, []);

  const handleOpenAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm({
      name: "",
      phone: "",
      pincode: "",
      address: "",
      locality: "",
      city: "",
      state: "",
      landmark: "",
      alternatePhone: "",
      addressType: "home",
      isDefault: addresses.length === 0,
    });
    setError(null);
    setShowAddressForm(true);
  };

  const handleEditAddress = (addr: SavedAddress) => {
    setEditingAddressId(addr.id);
    setAddressForm({
      name: addr.name,
      phone: addr.phone,
      pincode: addr.pincode,
      address: addr.address,
      locality: addr.locality,
      city: addr.city,
      state: addr.state,
      landmark: addr.landmark || "",
      alternatePhone: addr.alternatePhone || "",
      addressType: addr.addressType,
      isDefault: addr.isDefault || false,
    });
    setError(null);
    setShowAddressForm(true);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !addressForm.name.trim() ||
      !addressForm.phone.trim() ||
      !addressForm.pincode.trim() ||
      !addressForm.address.trim() ||
      !addressForm.locality.trim() ||
      !addressForm.city.trim() ||
      !addressForm.state.trim()
    ) {
      setError("Please fill in all mandatory address fields.");
      return;
    }

    let updated: SavedAddress[];
    if (editingAddressId) {
      updated = addresses.map((a) => {
        if (a.id === editingAddressId) {
          return { ...addressForm, id: editingAddressId };
        }
        return addressForm.isDefault ? { ...a, isDefault: false } : a;
      });
      setNotice("Address updated successfully!");
    } else {
      const newAddr: SavedAddress = {
        ...addressForm,
        id: `addr-${Date.now()}`,
        isDefault: addressForm.isDefault || addresses.length === 0,
      };
      updated =
        addressForm.isDefault || addresses.length === 0
          ? [...addresses.map((a) => ({ ...a, isDefault: false })), newAddr]
          : [...addresses, newAddr];
      setNotice("New address added successfully!");
    }

    setAddresses(updated);
    try {
      localStorage.setItem(STORAGE_ADDRESSES_KEY, JSON.stringify(updated));
    } catch {}

    setShowAddressForm(false);
    setEditingAddressId(null);
    setTimeout(() => setNotice(null), 3500);
  };

  const handleDeleteAddress = (id: string) => {
    const updated = addresses.filter((a) => a.id !== id);
    if (updated.length > 0 && !updated.some((a) => a.isDefault)) {
      updated[0].isDefault = true;
    }
    setAddresses(updated);
    try {
      localStorage.setItem(STORAGE_ADDRESSES_KEY, JSON.stringify(updated));
    } catch {}
    setNotice("Address removed.");
    setTimeout(() => setNotice(null), 3000);
  };

  const handleSetDefaultAddress = (id: string) => {
    const updated = addresses.map((a) => ({
      ...a,
      isDefault: a.id === id,
    }));
    setAddresses(updated);
    try {
      localStorage.setItem(STORAGE_ADDRESSES_KEY, JSON.stringify(updated));
    } catch {}
    setNotice("Default delivery address updated.");
    setTimeout(() => setNotice(null), 3000);
  };

  return (
    <div className="flex min-h-screen flex-col bg-store-canvas text-[#211b16]">
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 pt-32 pb-16 sm:px-8 sm:pt-36">
        <h1 className="font-serif-luxury text-3xl font-bold uppercase tracking-wide sm:text-4xl">My Account</h1>
        <Link href="/account" className="inline-flex items-center gap-2 text-sm text-[#57483b] hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> Back to account
        </Link>
        <h2 className="flex items-center gap-2 font-serif-luxury text-xl font-bold uppercase tracking-wide sm:text-2xl">
          <MapPin size={21} aria-hidden="true" /> Saved Addresses
        </h2>

        {notice && (
          <div className="p-4 rounded-[12px] bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
            <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
            <span>{notice}</span>
          </div>
        )}

        {/* Address Add / Edit Form Card */}
        {showAddressForm && (
          <div ref={addressFormRef} className="bg-[#f6ebdc] border border-[#b49a78]/55 rounded-[20px] p-6 sm:p-8 shadow-sm space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0ECE1] font-sans">
              <h3 className="font-sans text-lg font-bold uppercase tracking-tight text-black flex items-center gap-2">
                <MapPin size={18} className="text-[#8C7355]" />
                <span>{editingAddressId ? "Edit Saved Address" : "Add A New Delivery Address"}</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAddressForm(false);
                  setEditingAddressId(null);
                }}
                className="text-xs font-bold text-[#888888] hover:text-black uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSaveAddress} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={addressForm.name}
                    onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                    placeholder="e.g. Arjun Mehta"
                    required
                    className="w-full bg-[#FAF9F6] border border-[#D5D5D5] focus:border-black rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                    10-Digit Mobile Number *
                  </label>
                  <input
                    type="tel"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    placeholder="e.g. 9876543210"
                    required
                    className="w-full bg-[#FAF9F6] border border-[#D5D5D5] focus:border-black rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-black focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    value={addressForm.pincode}
                    onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                    placeholder="e.g. 110021"
                    required
                    className="w-full bg-[#FAF9F6] border border-[#D5D5D5] focus:border-black rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                    Locality / Area / Colony *
                  </label>
                  <input
                    type="text"
                    value={addressForm.locality}
                    onChange={(e) => setAddressForm({ ...addressForm, locality: e.target.value })}
                    placeholder="e.g. South Delhi, Shanti Niketan"
                    required
                    className="w-full bg-[#FAF9F6] border border-[#D5D5D5] focus:border-black rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-black focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                  Flat, House No., Building, Apartment *
                </label>
                <textarea
                  rows={2}
                  value={addressForm.address}
                  onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                  placeholder="e.g. Villa 4B, Shanti Niketan Luxury Enclave"
                  required
                  className="w-full bg-[#FAF9F6] border border-[#D5D5D5] focus:border-black rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-black focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                    City / District *
                  </label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    placeholder="e.g. New Delhi"
                    required
                    className="w-full bg-[#FAF9F6] border border-[#D5D5D5] focus:border-black rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    placeholder="e.g. Delhi"
                    required
                    className="w-full bg-[#FAF9F6] border border-[#D5D5D5] focus:border-black rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-black focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={addressForm.landmark || ""}
                    onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                    placeholder="e.g. Near Embassy Enclave"
                    className="w-full bg-[#FAF9F6] border border-[#D5D5D5] focus:border-black rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                    Alternate Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={addressForm.alternatePhone || ""}
                    onChange={(e) => setAddressForm({ ...addressForm, alternatePhone: e.target.value })}
                    placeholder="Optional backup number"
                    className="w-full bg-[#FAF9F6] border border-[#D5D5D5] focus:border-black rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-black focus:outline-none"
                  />
                </div>
              </div>

              {/* Address Type Selection */}
              <div className="space-y-1.5 pt-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                  Address Type
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAddressForm({ ...addressForm, addressType: "home" })}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border cursor-pointer transition ${
                      addressForm.addressType === "home"
                        ? "bg-black text-white border-black"
                        : "bg-[#FAF9F6] text-[#666666] border-[#D5D5D5] hover:text-black"
                    }`}
                  >
                    <Home size={14} />
                    <span>Home (All Day Delivery)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddressForm({ ...addressForm, addressType: "work" })}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border cursor-pointer transition ${
                      addressForm.addressType === "work"
                        ? "bg-black text-white border-black"
                        : "bg-[#FAF9F6] text-[#666666] border-[#D5D5D5] hover:text-black"
                    }`}
                  >
                    <Briefcase size={14} />
                    <span>Work (9 AM - 6 PM)</span>
                  </button>
                </div>
              </div>

              {/* Default Address Checkbox */}
              <div className="pt-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addressForm.isDefault}
                    onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black accent-black"
                  />
                  <span className="text-xs font-medium text-[#444444]">
                    Make this my default bespoke delivery address
                  </span>
                </label>
              </div>

              <div className="flex items-center gap-3 pt-3">
                <button
                  type="submit"
                  className="px-7 py-3 rounded-[8px] bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer"
                >
                  {editingAddressId ? "Save Changes" : "Save Address"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddressForm(false);
                    setEditingAddressId(null);
                  }}
                  className="px-6 py-3 rounded-[8px] border border-[#E5E3DD] hover:border-black text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <p role="status" className="text-sm text-[#57483b]">Loading saved addresses?</p>
        ) : (
          <>
            {addresses.length ? (
              <ul className="space-y-4">
                {addresses.map((addr) => (
                  <li key={addr.id} className="rounded-2xl border border-[#b49a78]/55 bg-[#f6ebdc] p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-base font-bold">{addr.name}</h3>
                      {addr.isDefault && <span className="rounded-full border border-[#b49a78]/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">Default</span>}
                    </div>
                    <address className="mt-2 text-sm leading-relaxed text-[#57483b] not-italic">
                      <div>{[addr.address, addr.locality].filter(Boolean).join(", ")}</div>
                      <div>{[addr.city, [addr.state, addr.pincode].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</div>
                      <div>India</div>
                    </address>
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold uppercase tracking-wide">
                      <button type="button" onClick={() => handleDeleteAddress(addr.id)} className="inline-flex items-center gap-1 text-red-800 hover:underline">
                        <Trash2 size={14} aria-hidden="true" /> Delete
                      </button>
                      <button type="button" onClick={() => handleEditAddress(addr)} className="inline-flex items-center gap-1 hover:underline">
                        <Edit2 size={14} aria-hidden="true" /> Edit
                      </button>
                      {!addr.isDefault && (
                        <button type="button" onClick={() => handleSetDefaultAddress(addr.id)} className="text-[#57483b] hover:underline">Set as default</button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : !showAddressForm && (
              <p className="rounded-2xl border border-[#b49a78]/55 bg-[#f6ebdc] p-5 text-sm text-[#57483b]">No saved addresses yet.</p>
            )}
            {!showAddressForm && (
              <button type="button" onClick={handleOpenAddAddress} className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-5 py-4 text-xs font-bold uppercase tracking-wider text-white hover:bg-neutral-800">
                <Plus size={16} aria-hidden="true" /> {addresses.length ? "Add Another Address" : "Add an Address"}
              </button>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
