"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { formatMoney } from "@/lib/api";
import { downloadFile, qs, useAdminQuery } from "@/lib/admin/api";
import { useAdminAuth } from "@/lib/admin/auth";
import type { DashboardData } from "@/lib/admin/types";
import { useToast } from "@/components/admin/feedback";
import { inputClass } from "@/components/admin/fields";
import { Button, Card, ErrorState, PageHeader, Skeleton } from "@/components/admin/ui";

export default function ReportsPage() {
  const { token } = useAdminAuth();
  const toast = useToast();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [exporting, setExporting] = useState(false);

  const { data, error, reload } = useAdminQuery<DashboardData>(`/dashboard${qs({ from: from || undefined, to: to || undefined })}`);

  const exportOrdersCsv = async () => {
    setExporting(true);
    try {
      await downloadFile(`/orders/export${qs({ from: from || undefined, to: to || undefined })}`, token, `suitoholic-orders-report.csv`);
    } catch (err) {
      toast.error(err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Sales Reports"
        description="Filter revenue and order volume by custom date range."
        actions={
          <Button size="sm" variant="secondary" onClick={exportOrdersCsv} loading={exporting} icon={<Download className="h-4 w-4" />}>
            Export Orders CSV
          </Button>
        }
      />

      <Card className="mb-6 p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#6B7280]">From Date</label>
            <input type="date" className={inputClass} value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#6B7280]">To Date</label>
            <input type="date" className={inputClass} value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          {(from || to) && (
            <Button size="sm" variant="ghost" onClick={() => { setFrom(""); setTo(""); }}>
              Clear Filter
            </Button>
          )}
        </div>
      </Card>

      {error && !data ? (
        <Card><ErrorState message={error.message} onRetry={reload} /></Card>
      ) : !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">Filtered Revenue</p>
            <p className="mt-2 text-2xl font-bold text-[#14110E]">{formatMoney(data.revenue, data.currencySymbol)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">Filtered Orders</p>
            <p className="mt-2 text-2xl font-bold text-[#14110E]">{data.orders.toLocaleString("en-IN")}</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">Average Order Value</p>
            <p className="mt-2 text-2xl font-bold text-[#14110E]">{formatMoney(data.averageOrderValue, data.currencySymbol)}</p>
          </Card>
        </div>
      )}
    </>
  );
}
