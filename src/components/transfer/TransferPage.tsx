"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Field, inputClass, selectClass } from "@/components/ui/Card";
import { CurrencyFlag } from "@/components/ui/CurrencyFlag";
import { Modal } from "@/components/ui/Modal";
import { formatMoney } from "@/lib/format";
import { TRANSFER_ACCOUNTS } from "@/lib/mock-data";
import { useAppStore } from "@/lib/store";
import type { CurrencyCode } from "@/lib/types";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";

export function TransferPage() {
  const { transfers, balances, createTransfer } = useAppStore();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"form" | "confirm" | "done">("form");
  const [fromAccount, setFromAccount] = useState(TRANSFER_ACCOUNTS[0]);
  const [toAccount, setToAccount] = useState(TRANSFER_ACCOUNTS[1]);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [amount, setAmount] = useState("1000");
  const [reference, setReference] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [lastId, setLastId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("All");

  const amountNum = Number(amount) || 0;
  const available =
    balances.find((b) => b.currency === currency)?.available ?? 0;

  const rows = useMemo(
    () =>
      transfers.filter(
        (t) => statusFilter === "All" || t.status === statusFilter,
      ),
    [transfers, statusFilter],
  );

  function reset() {
    setStep("form");
    setError(null);
    setAmount("1000");
    setReference("");
  }

  function goConfirm() {
    if (fromAccount === toAccount) {
      setError("Choose different accounts");
      return;
    }
    if (amountNum <= 0) {
      setError("Enter a valid amount");
      return;
    }
    if (amountNum > available) {
      setError(`Insufficient ${currency} balance`);
      return;
    }
    setError(null);
    setStep("confirm");
  }

  function submit() {
    const t = createTransfer({
      fromAccount,
      toAccount,
      amount: amountNum,
      currency,
      reference,
    });
    setLastId(t.id);
    setStep("done");
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Transfers</h1>
          <p className="mt-1 text-sm text-muted">
            Intra-account transfers between your wallets.
          </p>
        </div>
        <Button
          leftIcon={<Plus size={16} />}
          onClick={() => {
            reset();
            setOpen(true);
          }}
        >
          Create transfer
        </Button>
      </div>

      <Card>
        <div className="border-b border-border p-4">
          <select
            className={`${selectClass} max-w-[180px]`}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {["All", "Completed", "Processing", "Failed"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              {[
                "Date",
                "From",
                "To",
                "Amount",
                "Reference",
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
                <td className="px-4 py-4">{t.fromAccount}</td>
                <td className="px-4 py-4">{t.toAccount}</td>
                <td className="px-4 py-4">
                  <span className="inline-flex items-center gap-2">
                    <CurrencyFlag code={t.currency} size={18} />
                    {formatMoney(t.amount, t.currency)}
                  </span>
                </td>
                <td className="px-4 py-4 text-primary">{t.reference}</td>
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
          </tbody>
        </table>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={
          step === "form"
            ? "Create transfer"
            : step === "confirm"
              ? "Confirm transfer"
              : "Transfer submitted"
        }
        footer={
          step === "form" ? (
            <>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={goConfirm}>Continue</Button>
            </>
          ) : step === "confirm" ? (
            <>
              <Button variant="outline" onClick={() => setStep("form")}>
                Back
              </Button>
              <Button onClick={submit}>Confirm</Button>
            </>
          ) : (
            <Button onClick={() => setOpen(false)}>Done</Button>
          )
        }
      >
        {step === "form" ? (
          <div className="space-y-4">
            <Field label="From account">
              <select
                className={selectClass}
                value={fromAccount}
                onChange={(e) => setFromAccount(e.target.value)}
              >
                {TRANSFER_ACCOUNTS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </Field>
            <Field label="To account">
              <select
                className={selectClass}
                value={toAccount}
                onChange={(e) => setToAccount(e.target.value)}
              >
                {TRANSFER_ACCOUNTS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Currency">
                <select
                  className={selectClass}
                  value={currency}
                  onChange={(e) =>
                    setCurrency(e.target.value as CurrencyCode)
                  }
                >
                  {balances.map((b) => (
                    <option key={b.currency}>{b.currency}</option>
                  ))}
                </select>
              </Field>
              <Field label="Amount">
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </Field>
            </div>
            <p className="text-xs text-muted">
              Available: {formatMoney(available, currency)}
            </p>
            <Field label="Reference">
              <input
                className={inputClass}
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Optional"
              />
            </Field>
            {error ? <p className="text-sm text-danger">{error}</p> : null}
          </div>
        ) : null}

        {step === "confirm" ? (
          <div className="space-y-2 text-sm">
            <Row label="From" value={fromAccount} />
            <Row label="To" value={toAccount} />
            <Row label="Amount" value={formatMoney(amountNum, currency)} />
            <Row label="Reference" value={reference || "(auto)"} />
          </div>
        ) : null}

        {step === "done" ? (
          <div className="space-y-2 py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ebf6eb] text-2xl text-success">
              ✓
            </div>
            <p className="font-semibold">Transfer submitted</p>
            <p className="text-sm text-muted">
              {formatMoney(amountNum, currency)}
            </p>
            <p className="text-xs text-subtle">ID: {lastId}</p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-border py-2">
      <span className="text-muted">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
