"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, SectionTitle } from "@/components/ui/Card";
import { CurrencyFlag } from "@/components/ui/CurrencyFlag";
import { Pagination } from "@/components/ui/Pagination";
import { formatMoney } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  PlusCircle,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";

export function DashboardPage() {
  const { ribbon, balances, disputes, uploadDisputeEvidence } = useAppStore();
  const scroller = useRef<HTMLDivElement>(null);
  const [showAllBalances, setShowAllBalances] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const visibleBalances = showAllBalances ? balances : balances.slice(0, 5);
  const totalPages = Math.max(1, Math.ceil(disputes.length / pageSize));
  const pageDisputes = useMemo(
    () => disputes.slice((page - 1) * pageSize, page * pageSize),
    [disputes, page, pageSize],
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Currency ribbon */}
      <div className="relative overflow-hidden rounded-none">
        <button
          aria-label="Scroll left"
          className="absolute left-0 top-0 z-10 flex h-full w-10 items-center justify-center bg-primary/90 text-white"
          onClick={() =>
            scroller.current?.scrollBy({ left: -280, behavior: "smooth" })
          }
        >
          <ChevronLeft size={20} />
        </button>
        <div
          ref={scroller}
          className="no-scrollbar flex overflow-x-auto bg-primary"
        >
          {ribbon.map((item) => (
            <Link
              key={item.currency}
              href={`/balance/${item.currency}`}
              className="flex h-[74px] min-w-[220px] shrink-0 items-center gap-2.5 border-r border-white/20 px-6 transition hover:bg-primary-hover"
            >
              <span className="text-xl font-medium text-white">
                {item.currency}
              </span>
              <span className="text-xl font-bold text-white">
                {formatMoney(item.amount)}
              </span>
            </Link>
          ))}
        </div>
        <button
          aria-label="Scroll right"
          className="absolute right-0 top-0 z-10 flex h-full w-10 items-center justify-center bg-primary/90 text-white"
          onClick={() =>
            scroller.current?.scrollBy({ left: 280, behavior: "smooth" })
          }
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-5">
        <QuickAction
          href="/convert"
          icon={<RefreshCw size={22} className="text-primary" />}
          label="Convert and pay"
        />
        <QuickAction
          href="/balance"
          icon={<FolderPlus size={22} className="text-primary" />}
          label="Collect or add funds"
        />
        <QuickAction
          href="/pay/new"
          icon={<PlusCircle size={22} className="text-primary" />}
          label="Create batch payment"
        />
      </div>

      {/* Balances */}
      <div>
        <SectionTitle>Balances</SectionTitle>
        <Card>
          <table className="w-full text-sm">
            <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
              <tr>
                {[
                  "Currency",
                  "Available funds",
                  "Required funds",
                  "Outgoing funds",
                  "Incoming funds",
                  "Margin funds",
                ].map((h) => (
                  <th key={h} className="px-4 py-4 font-medium">
                    <span className="inline-flex items-center gap-1">
                      {h}
                      <ChevronDown size={14} className="text-subtle" />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleBalances.map((row) => (
                <tr
                  key={row.currency}
                  className="border-t border-border hover:bg-[#fafbff]"
                >
                  <td className="px-4 py-4">
                    <Link
                      href={`/balance/${row.currency}`}
                      className="inline-flex items-center gap-2.5 font-medium hover:text-primary"
                    >
                      <CurrencyFlag code={row.currency} />
                      {row.currency}
                    </Link>
                  </td>
                  <td className="px-4 py-4">
                    {formatMoney(row.available, row.currency)}
                  </td>
                  <td
                    className={`px-4 py-4 ${row.required > 0 ? "text-[#e49824]" : ""}`}
                  >
                    {formatMoney(row.required, row.currency)}
                  </td>
                  <td className="px-4 py-4">
                    {formatMoney(row.outgoing, row.currency)}
                  </td>
                  <td className="px-4 py-4">
                    {formatMoney(row.incoming, row.currency)}
                  </td>
                  <td className="px-4 py-4">
                    {formatMoney(row.margin, row.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {balances.length > 5 ? (
            <button
              onClick={() => setShowAllBalances((v) => !v)}
              className="flex w-full items-center justify-center gap-1 border-t border-border py-3 text-sm text-primary"
            >
              {showAllBalances ? "Show less" : "Show more"}
              <ChevronDown
                size={16}
                className={showAllBalances ? "rotate-180" : ""}
              />
            </button>
          ) : null}
        </Card>
      </div>

      {/* Disputes */}
      <div>
        <SectionTitle>Dispute</SectionTitle>
        <Card>
          <table className="w-full text-sm">
            <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
              <tr>
                {[
                  "Date",
                  "Dispute ID",
                  "Payment type",
                  "Reference ID",
                  "Amount",
                  "Status",
                  "Action",
                ].map((h) => (
                  <th key={h} className="px-4 py-4 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageDisputes.map((d) => (
                <tr key={d.id} className="border-t border-border">
                  <td className="px-4 py-4">{d.date}</td>
                  <td className="px-4 py-4">{d.disputeId}</td>
                  <td className="px-4 py-4">
                    <button className="text-primary underline">{d.paymentType}</button>
                  </td>
                  <td className="px-4 py-4">
                    <button className="text-[#1ca4ff] underline">
                      {d.referenceId}
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    {formatMoney(d.amount, d.currency)}
                  </td>
                  <td className="px-4 py-4">
                    <Badge
                      tone="success"
                      icon={<CheckCircle2 size={12} />}
                    >
                      {d.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-4">
                    <Button
                      variant="warning"
                      size="sm"
                      disabled={d.action === "Evidence uploaded"}
                      onClick={() => uploadDisputeEvidence(d.id)}
                    >
                      {d.action}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={page}
            totalPages={totalPages}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(n) => {
              setPageSize(n);
              setPage(1);
            }}
          />
        </Card>
      </div>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group relative flex h-[84px] items-center gap-4 rounded-xl border border-border bg-white px-6 transition hover:border-primary/40 hover:shadow-sm"
    >
      {icon}
      <span className="text-lg font-medium text-ink">{label}</span>
      <ArrowUpRight
        size={22}
        className="absolute right-4 top-1/2 -translate-y-1/2 rotate-45 text-subtle transition group-hover:text-primary"
      />
    </Link>
  );
}
