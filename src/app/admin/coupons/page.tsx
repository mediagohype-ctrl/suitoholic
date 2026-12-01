"use client";

import { useState } from "react";
import { Plus, Tags, Trash2 } from "lucide-react";
import { useAdminApi, useAdminQuery } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";
import { useConfirm, useToast } from "@/components/admin/feedback";
import { inputClass } from "@/components/admin/fields";
import { Badge, Button, Card, EmptyState, ErrorState, IconButton, PageHeader, SkeletonRows, TableWrap, Td, Th } from "@/components/admin/ui";

interface Coupon {
  id: number;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrder: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
}

export default function CouponsPage() {
  const request = useAdminApi();
  const toast = useToast();
  const confirm = useConfirm();
  const { data, error, reload, setData } = useAdminQuery<{ items: Coupon[] }>("/coupons");

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrder, setMinOrder] = useState("0");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [creating, setCreating] = useState(false);

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setCreating(true);
    try {
      const created = await request<Coupon>("/coupons", {
        method: "POST",
        body: {
          code: code.trim().toUpperCase(),
          discountType,
          discountValue: Number(discountValue) || 10,
          minOrder: Number(minOrder) || 0,
          maxUses: maxUses ? Number(maxUses) : null,
          expiresAt: expiresAt || null,
          active: true,
        },
      });
      setData((prev) => ({ items: [created, ...(prev?.items ?? [])] }));
      setCode("");
      setMaxUses("");
      setExpiresAt("");
      toast.success(`Coupon ${created.code} created`);
    } catch (err) {
      toast.error(err);
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (coupon: Coupon) => {
    try {
      const updated = await request<Coupon>(`/coupons/${coupon.id}`, {
        method: "PATCH",
        body: { active: !coupon.active },
      });
      setData((prev) => ({ items: (prev?.items ?? []).map((c) => (c.id === coupon.id ? updated : c)) }));
      toast.success(`${coupon.code} ${updated.active ? "activated" : "paused"}`);
    } catch (err) {
      toast.error(err);
    }
  };

  const removeCoupon = async (coupon: Coupon) => {
    const ok = await confirm({ title: `Delete ${coupon.code}?`, message: "Customers will no longer be able to apply this code.", confirmLabel: "Delete", danger: true });
    if (!ok) return;
    try {
      await request(`/coupons/${coupon.id}`, { method: "DELETE" });
      setData((prev) => ({ items: (prev?.items ?? []).filter((c) => c.id !== coupon.id) }));
      toast.success("Coupon deleted");
    } catch (err) {
      toast.error(err);
    }
  };

  const items = data?.items ?? [];

  return (
    <>
      <PageHeader title="Coupons" description="Create, expire, and limit promotional discount codes." />

      <div className="space-y-6">
        <Card className="p-4 sm:p-5">
          <form onSubmit={createCoupon} className="grid grid-cols-1 gap-3 sm:grid-cols-6 items-end">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B7280]">Code</label>
              <input className={inputClass} placeholder="WELCOME10" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B7280]">Type</label>
              <select className={inputClass} value={discountType} onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")}>
                <option value="percent">Percent (%)</option>
                <option value="fixed">Fixed (₹)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B7280]">Value</label>
              <input type="number" min="1" className={inputClass} value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B7280]">Max Uses</label>
              <input type="number" min="1" className={inputClass} placeholder="Unlimited" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#6B7280]">Expires</label>
              <input type="date" className={inputClass} value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            </div>
            <Button type="submit" loading={creating} icon={<Plus className="h-4 w-4" />}>
              Create
            </Button>
          </form>
        </Card>

        <Card>
          {error && !data ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : !data ? (
            <SkeletonRows rows={4} />
          ) : items.length === 0 ? (
            <EmptyState icon={<Tags className="h-5 w-5" />} title="No coupons yet" description="Create your first discount code above." />
          ) : (
            <TableWrap>
              <thead>
                <tr>
                  <Th>Code</Th>
                  <Th>Discount</Th>
                  <Th>Usage</Th>
                  <Th>Expires</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.id}>
                    <Td className="font-mono font-bold text-[#14110E]">{c.code}</Td>
                    <Td>{c.discountType === "percent" ? `${c.discountValue}% off` : `₹${c.discountValue} off`}</Td>
                    <Td className="tabular-nums">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : " / ∞"}</Td>
                    <Td className="text-xs text-[#6B7280]">{c.expiresAt ? formatDate(c.expiresAt) : "Never"}</Td>
                    <Td>
                      <button type="button" onClick={() => toggleActive(c)} className="cursor-pointer">
                        <Badge tone={c.active ? "green" : "neutral"}>{c.active ? "Active" : "Paused"}</Badge>
                      </button>
                    </Td>
                    <Td className="text-right">
                      <IconButton label={`Delete ${c.code}`} onClick={() => removeCoupon(c)}>
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </IconButton>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </Card>
      </div>
    </>
  );
}
