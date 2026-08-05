"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Field, SectionTitle, inputClass, selectClass } from "@/components/ui/Card";
import { CurrencyFlag } from "@/components/ui/CurrencyFlag";
import { Modal } from "@/components/ui/Modal";
import { formatMoney } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import type { CurrencyCode } from "@/lib/types";
import {
  ArrowLeftRight,
  FolderPlus,
  PlusCircle,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export function BalanceListPage() {
  const { balances } = useAppStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Balances</h1>
        <p className="mt-1 text-sm text-muted">
          Multi-currency wallet overview. Open a currency for detail and funding.
        </p>
      </div>
      <Card>
        <table className="w-full text-sm">
          <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              {[
                "Currency",
                "Available",
                "Required",
                "Outgoing",
                "Incoming",
                "Margin",
                "",
              ].map((h) => (
                <th key={h || "a"} className="px-4 py-4 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {balances.map((b) => (
              <tr key={b.currency} className="border-t border-border">
                <td className="px-4 py-4">
                  <span className="inline-flex items-center gap-2.5 font-medium">
                    <CurrencyFlag code={b.currency} />
                    {b.currency}
                  </span>
                </td>
                <td className="px-4 py-4">
                  {formatMoney(b.available, b.currency)}
                </td>
                <td
                  className={`px-4 py-4 ${b.required > 0 ? "text-[#e49824]" : ""}`}
                >
                  {formatMoney(b.required, b.currency)}
                </td>
                <td className="px-4 py-4">
                  {formatMoney(b.outgoing, b.currency)}
                </td>
                <td className="px-4 py-4">
                  {formatMoney(b.incoming, b.currency)}
                </td>
                <td className="px-4 py-4">
                  {formatMoney(b.margin, b.currency)}
                </td>
                <td className="px-4 py-4 text-right">
                  <Link
                    href={`/balance/${b.currency}`}
                    className="text-sm font-medium text-primary"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export function BalanceDetailPage({ currency }: { currency: string }) {
  const code = currency.toUpperCase() as CurrencyCode;
  const { balances, ledger, addFunds } = useAppStore();
  const row = balances.find((b) => b.currency === code);
  const [fundOpen, setFundOpen] = useState(false);
  const [fundMode, setFundMode] = useState<"add" | "collect">("add");
  const [amount, setAmount] = useState("1000");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [toast, setToast] = useState<string | null>(null);

  const entries = useMemo(() => {
    return ledger.filter((e) => {
      if (e.currency !== code) return false;
      if (typeFilter !== "All" && e.type !== typeFilter) return false;
      // Date filters are UI-ready; mock ledger uses display strings so we keep them optional.
      void dateFrom;
      void dateTo;
      return true;
    });
  }, [ledger, code, typeFilter, dateFrom, dateTo]);

  if (!row) {
    return (
      <div className="animate-fade-in">
        <p className="text-muted">Currency {code} not found.</p>
        <Link href="/balance" className="text-primary">
          ← Back to balances
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <Link href="/balance" className="text-sm text-primary">
          ← Balances
        </Link>
        <div className="mt-2 flex items-center gap-3">
          <CurrencyFlag code={code} size={36} />
          <div>
            <h1 className="text-2xl font-bold">{code} balance</h1>
            <p className="text-sm text-muted">
              Available {formatMoney(row.available, code)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <ActionTile
          icon={<PlusCircle className="text-primary" size={22} />}
          title="Add funds"
          subtitle="Top up this currency wallet"
          onClick={() => {
            setFundMode("add");
            setFundOpen(true);
          }}
        />
        <ActionTile
          icon={<FolderPlus className="text-primary" size={22} />}
          title="Collect funds"
          subtitle="Generate collection details"
          onClick={() => {
            setFundMode("collect");
            setFundOpen(true);
          }}
        />
        <Link href="/convert">
          <div className="flex h-full cursor-pointer flex-col gap-2 rounded-xl border border-border bg-white p-5 transition hover:border-primary/40">
            <RefreshCw className="text-primary" size={22} />
            <p className="font-medium">Convert</p>
            <p className="text-sm text-muted">Swap into another currency</p>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          ["Available", row.available],
          ["Required", row.required],
          ["Outgoing", row.outgoing],
          ["Incoming", row.incoming],
        ].map(([label, value]) => (
          <Card key={label as string} className="p-4">
            <p className="text-xs uppercase tracking-wide text-muted">
              {label as string}
            </p>
            <p className="mt-2 text-lg font-semibold">
              {formatMoney(value as number, code)}
            </p>
          </Card>
        ))}
      </div>

      <div>
        <SectionTitle>Transactions</SectionTitle>
        <Card>
          <div className="flex flex-wrap items-end gap-3 border-b border-border p-4">
            <Field label="Type" className="min-w-[140px]">
              <select
                className={selectClass}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                {["All", "Pay in", "Pay out", "Conversion", "Fee"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="From" className="min-w-[160px]">
              <input
                type="date"
                className={inputClass}
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </Field>
            <Field label="To" className="min-w-[160px]">
              <input
                type="date"
                className={inputClass}
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </Field>
            <Button
              variant="outline"
              onClick={() => {
                setTypeFilter("All");
                setDateFrom("");
                setDateTo("");
              }}
            >
              Reset
            </Button>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
              <tr>
                {["Date", "Type", "Description", "Reference", "Amount", "Status"].map(
                  (h) => (
                    <th key={h} className="px-4 py-4 font-medium">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-muted"
                  >
                    No ledger entries for this currency yet.
                  </td>
                </tr>
              ) : (
                entries.map((e) => (
                  <tr key={e.id} className="border-t border-border">
                    <td className="px-4 py-4">{e.date}</td>
                    <td className="px-4 py-4">{e.type}</td>
                    <td className="px-4 py-4">{e.description}</td>
                    <td className="px-4 py-4 text-primary">{e.reference}</td>
                    <td
                      className={`px-4 py-4 font-medium ${e.amount < 0 ? "text-danger" : "text-success"}`}
                    >
                      {formatMoney(e.amount, e.currency, { signed: true })}
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        tone={
                          e.status === "Completed"
                            ? "success"
                            : e.status === "Failed"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {e.status}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      </div>

      <Modal
        open={fundOpen}
        onClose={() => setFundOpen(false)}
        title={fundMode === "add" ? "Add funds" : "Collect funds"}
        footer={
          <>
            <Button variant="outline" onClick={() => setFundOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const n = Number(amount);
                if (!n || n <= 0) return;
                addFunds(code, n);
                setFundOpen(false);
                setToast(
                  fundMode === "add"
                    ? `Added ${formatMoney(n, code)}`
                    : `Collected ${formatMoney(n, code)}`,
                );
                window.setTimeout(() => setToast(null), 2500);
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {fundMode === "collect" ? (
            <div className="rounded-lg bg-[#f7f8fc] p-4 text-sm">
              <p className="font-medium">Virtual account (mock)</p>
              <p className="mt-2 text-muted">Bank: Dizimon Partner Bank</p>
              <p className="text-muted">Account: 001-2291-{code}-88421</p>
              <p className="text-muted">Reference: COL-{code}-DEMO</p>
            </div>
          ) : null}
          <Field label="Amount">
            <div className="flex gap-2">
              <div className="flex h-11 items-center gap-2 rounded-lg border border-border px-3">
                <CurrencyFlag code={code} size={20} />
                {code}
              </div>
              <input
                className={inputClass}
                type="number"
                min={0}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </Field>
          <p className="text-xs text-muted inline-flex items-center gap-1">
            <ArrowLeftRight size={12} /> Funds update balances & transaction
            history instantly in this demo.
          </p>
        </div>
      </Modal>

      {toast ? (
        <div className="fixed bottom-6 right-6 z-[60] rounded-lg bg-[#363740] px-4 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

function ActionTile({
  icon,
  title,
  subtitle,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col gap-2 rounded-xl border border-border bg-white p-5 text-left transition hover:border-primary/40"
    >
      {icon}
      <p className="font-medium">{title}</p>
      <p className="text-sm text-muted">{subtitle}</p>
    </button>
  );
}
