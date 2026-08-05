"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Field, inputClass, selectClass } from "@/components/ui/Card";
import { CurrencyFlag } from "@/components/ui/CurrencyFlag";
import { Pagination } from "@/components/ui/Pagination";
import { formatMoney } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { useMemo, useState } from "react";

export function TransactionsPage() {
  const { transactions } = useAppStore();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (type !== "All" && t.type !== type) return false;
      if (status !== "All" && t.status !== status) return false;
      if (query) {
        const q = query.toLowerCase();
        return (
          t.counterparty.toLowerCase().includes(q) ||
          t.reference.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, query, type, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Transactions</h1>
        <p className="mt-1 text-sm text-muted">
          Cross-product activity: payments, conversions, collections, and fees.
        </p>
      </div>

      <Card>
        <div className="flex flex-wrap items-end gap-3 border-b border-border p-4">
          <Field label="Search" className="min-w-[220px] flex-1">
            <input
              className={inputClass}
              placeholder="Reference, counterparty, ID…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </Field>
          <Field label="Type" className="min-w-[150px]">
            <select
              className={selectClass}
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setPage(1);
              }}
            >
              {["All", "Pay in", "Pay out", "Conversion", "Collect", "Fee", "Transfer"].map(
                (t) => (
                  <option key={t}>{t}</option>
                ),
              )}
            </select>
          </Field>
          <Field label="Status" className="min-w-[140px]">
            <select
              className={selectClass}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              {["All", "Completed", "Pending", "Failed"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setType("All");
              setStatus("All");
              setPage(1);
            }}
          >
            Reset
          </Button>
        </div>

        <table className="w-full text-sm">
          <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              {[
                "Date",
                "Type",
                "Counterparty",
                "Reference",
                "Amount",
                "Status",
              ].map((h) => (
                <th key={h} className="px-4 py-4 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id} className="border-t border-border">
                <td className="px-4 py-4">{t.date}</td>
                <td className="px-4 py-4">{t.type}</td>
                <td className="px-4 py-4 font-medium">{t.counterparty}</td>
                <td className="px-4 py-4 text-primary">{t.reference}</td>
                <td
                  className={`px-4 py-4 ${t.amount < 0 ? "text-danger" : "text-success"}`}
                >
                  <span className="inline-flex items-center gap-2">
                    <CurrencyFlag code={t.currency} size={18} />
                    {formatMoney(t.amount, t.currency, { signed: true })}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <Badge
                    tone={
                      t.status === "Completed"
                        ? "success"
                        : t.status === "Failed"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {t.status}
                  </Badge>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted">
                  No transactions match your filters.
                </td>
              </tr>
            ) : null}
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
  );
}
