"use client";

import { Check, EyeOff, MessageSquare, Trash2 } from "lucide-react";
import { useAdminApi, useAdminQuery } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";
import { useConfirm, useToast } from "@/components/admin/feedback";
import { Badge, Card, EmptyState, ErrorState, IconButton, PageHeader, SkeletonRows, TableWrap, Td, Th } from "@/components/admin/ui";

interface Review {
  id: number;
  productId: number | null;
  productName?: string;
  customerName: string;
  rating: number;
  comment: string;
  status: "pending" | "approved" | "hidden";
  createdAt: string;
}

export default function ReviewsPage() {
  const request = useAdminApi();
  const toast = useToast();
  const confirm = useConfirm();
  const { data, error, reload, setData } = useAdminQuery<{ items: Review[] }>("/reviews");

  const setStatus = async (r: Review, status: "approved" | "hidden") => {
    try {
      await request(`/reviews/${r.id}`, { method: "PATCH", body: { status } });
      setData((prev) => ({ items: (prev?.items ?? []).map((item) => (item.id === r.id ? { ...item, status } : item)) }));
      toast.success(`Review ${status}`);
    } catch (err) {
      toast.error(err);
    }
  };

  const remove = async (r: Review) => {
    const ok = await confirm({ title: "Delete review?", message: "This permanently removes the review.", confirmLabel: "Delete", danger: true });
    if (!ok) return;
    try {
      await request(`/reviews/${r.id}`, { method: "DELETE" });
      setData((prev) => ({ items: (prev?.items ?? []).filter((item) => item.id !== r.id) }));
      toast.success("Review deleted");
    } catch (err) {
      toast.error(err);
    }
  };

  const items = data?.items ?? [];

  return (
    <>
      <PageHeader title="Reviews Moderation" description="Approve, hide, or remove verified customer reviews." />
      <Card>
        {error && !data ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows rows={5} />
        ) : items.length === 0 ? (
          <EmptyState icon={<MessageSquare className="h-5 w-5" />} title="No customer reviews yet" description="Submitted product reviews will appear here for moderation." />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Customer</Th>
                <Th>Rating</Th>
                <Th>Comment</Th>
                <Th>Date</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id}>
                  <Td className="font-medium">{r.customerName}</Td>
                  <Td className="font-semibold text-[#9E774C]">{"★".repeat(r.rating)}</Td>
                  <Td className="max-w-md text-sm text-[#4B5563]">{r.comment}</Td>
                  <Td className="text-xs text-[#6B7280]">{formatDate(r.createdAt)}</Td>
                  <Td>
                    <Badge tone={r.status === "approved" ? "green" : r.status === "hidden" ? "neutral" : "amber"}>
                      {r.status}
                    </Badge>
                  </Td>
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <IconButton label="Approve" onClick={() => setStatus(r, "approved")}><Check className="h-4 w-4" /></IconButton>
                      <IconButton label="Hide" onClick={() => setStatus(r, "hidden")}><EyeOff className="h-4 w-4" /></IconButton>
                      <IconButton label="Delete" onClick={() => remove(r)}><Trash2 className="h-4 w-4 text-red-600" /></IconButton>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>
    </>
  );
}
