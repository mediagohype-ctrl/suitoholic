"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { formatMoney } from "@/lib/api";
import { qs, useAdminQuery } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";
import { inputClass } from "@/components/admin/fields";
import { Card, EmptyState, ErrorState, PageHeader, SkeletonRows, TableWrap, Td, Th, cn } from "@/components/admin/ui";

interface CustomerRow {
  email: string;
  name: string;
  phone: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const { data, error, loading, reload } = useAdminQuery<{ items: CustomerRow[] }>(`/customers${qs({ search: term })}`);

  useEffect(() => {
    const t = setTimeout(() => setTerm(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const items = data?.items ?? [];

  return (
    <>
      <PageHeader
        title="Customers"
        description="Registered storefront customers and their order history."
      />
      <Card>
        <div className="border-b border-[#EEF0F3] p-3 sm:p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              className={cn(inputClass, "pl-9")}
              placeholder="Search customer name, email, phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        {error && !data ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows rows={6} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title={term ? "No matching customers" : "No customers yet"}
            description="Customers appear here automatically once they place an order."
          />
        ) : (
          <TableWrap className={cn(loading && "opacity-60")}>
            <thead>
              <tr>
                <Th>Customer</Th>
                <Th>Phone</Th>
                <Th className="text-right">Orders</Th>
                <Th className="text-right">Total Spent</Th>
                <Th>Last Order</Th>
                <Th className="text-right">History</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.email} className="hover:bg-[#F9FAFB]">
                  <Td>
                    <p className="font-medium text-[#14110E]">{c.name}</p>
                    <p className="text-xs text-[#6B7280]">{c.email}</p>
                  </Td>
                  <Td className="text-sm text-[#4B5563]">{c.phone || "—"}</Td>
                  <Td className="text-right tabular-nums font-medium">{c.orderCount}</Td>
                  <Td className="text-right tabular-nums font-medium">{formatMoney(c.totalSpent)}</Td>
                  <Td className="text-xs text-[#6B7280]">{c.lastOrderAt ? formatDate(c.lastOrderAt, true) : "—"}</Td>
                  <Td className="text-right">
                    <Link
                      href={`/admin/orders?search=${encodeURIComponent(c.email)}`}
                      className="text-xs font-semibold text-[#9E774C] hover:underline"
                    >
                      View Orders →
                    </Link>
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
