"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Field, SectionTitle, inputClass, selectClass } from "@/components/ui/Card";
import { CurrencyFlag } from "@/components/ui/CurrencyFlag";
import { formatMoney } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import type { CurrencyCode } from "@/lib/types";
import { Check, ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

const STEPS = ["Beneficiary", "Details", "Review", "Done"] as const;

export function PayListPage() {
  const { payments } = useAppStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Pay</h1>
          <p className="mt-1 text-sm text-muted">
            Create single or batch payments to saved beneficiaries.
          </p>
        </div>
        <Link href="/pay/new">
          <Button leftIcon={<Plus size={16} />}>New payment</Button>
        </Link>
      </div>

      <Card>
        <table className="w-full text-sm">
          <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              {[
                "Date",
                "Beneficiary",
                "Type",
                "Reference",
                "Amount",
                "Fee",
                "Status",
              ].map((h) => (
                <th key={h} className="px-4 py-4 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-4 py-4">{p.date}</td>
                <td className="px-4 py-4 font-medium">{p.beneficiary}</td>
                <td className="px-4 py-4">{p.paymentType}</td>
                <td className="px-4 py-4 text-primary">{p.reference}</td>
                <td className="px-4 py-4">
                  <span className="inline-flex items-center gap-2">
                    <CurrencyFlag code={p.currency} size={20} />
                    {formatMoney(p.amount, p.currency)}
                  </span>
                </td>
                <td className="px-4 py-4">{formatMoney(p.fee, p.currency)}</td>
                <td className="px-4 py-4">
                  <Badge
                    tone={
                      p.status === "Completed"
                        ? "success"
                        : p.status === "Failed"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {p.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export function PayWizardPage() {
  const router = useRouter();
  const { beneficiaries, balances, createPayment } = useAppStore();
  const [step, setStep] = useState(0);
  const [beneficiaryId, setBeneficiaryId] = useState(beneficiaries[0]?.id ?? "");
  const [paymentType, setPaymentType] = useState("Local payment");
  const [amount, setAmount] = useState("1000");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [reference, setReference] = useState("");
  const [purpose, setPurpose] = useState("Goods and services");
  const [error, setError] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);

  const beneficiary = beneficiaries.find((b) => b.id === beneficiaryId);
  const amountNum = Number(amount) || 0;
  const fee = paymentType === "SWIFT" ? 25 : 5;
  const available =
    balances.find((b) => b.currency === currency)?.available ?? 0;

  const canNext = useMemo(() => {
    if (step === 0) return Boolean(beneficiaryId);
    if (step === 1) return amountNum > 0 && amountNum + fee <= available;
    return true;
  }, [step, beneficiaryId, amountNum, fee, available]);

  function next() {
    setError(null);
    if (step === 1 && amountNum + fee > available) {
      setError(`Insufficient ${currency} balance including fee`);
      return;
    }
    if (step === 2) {
      const p = createPayment({
        beneficiaryId,
        paymentType,
        amount: amountNum,
        currency,
        reference,
        purpose,
      });
      setPaymentId(p.id);
      setStep(3);
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-in">
      <div>
        <button
          onClick={() => router.push("/pay")}
          className="mb-2 text-sm text-primary"
        >
          ← Back to payments
        </button>
        <h1 className="text-2xl font-bold">Create payment</h1>
      </div>

      <ol className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                i < step
                  ? "bg-success text-white"
                  : i === step
                    ? "bg-primary text-white"
                    : "bg-[#ececec] text-muted"
              }`}
            >
              {i < step ? <Check size={16} /> : i + 1}
            </div>
            <span
              className={`text-sm ${i === step ? "font-semibold text-ink" : "text-muted"}`}
            >
              {label}
            </span>
            {i < STEPS.length - 1 ? (
              <ChevronRight size={16} className="ml-auto text-subtle" />
            ) : null}
          </li>
        ))}
      </ol>

      <Card className="p-6">
        {step === 0 ? (
          <div className="space-y-3">
            <SectionTitle>Select beneficiary</SectionTitle>
            {beneficiaries.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  setBeneficiaryId(b.id);
                  setCurrency(b.currency);
                }}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                  beneficiaryId === b.id
                    ? "border-primary bg-[#eef6ff]"
                    : "border-border hover:bg-[#f7f8fc]"
                }`}
              >
                <div>
                  <p className="font-medium">{b.name}</p>
                  <p className="text-sm text-muted">
                    {b.bank} · {b.account} · {b.country}
                  </p>
                </div>
                <CurrencyFlag code={b.currency} />
              </button>
            ))}
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <SectionTitle>Payment details</SectionTitle>
            <Field label="Payment type">
              <select
                className={selectClass}
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
              >
                <option>Local payment</option>
                <option>SWIFT</option>
                <option>Batch payment</option>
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
                    <option key={b.currency} value={b.currency}>
                      {b.currency}
                    </option>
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
              Available: {formatMoney(available, currency)} · Fee:{" "}
              {formatMoney(fee, currency)}
            </p>
            <Field label="Reference">
              <input
                className={inputClass}
                placeholder="Invoice / PO number"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </Field>
            <Field label="Purpose of payment">
              <select
                className={selectClass}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              >
                <option>Goods and services</option>
                <option>Salary</option>
                <option>Intercompany</option>
                <option>Other</option>
              </select>
            </Field>
            {error ? <p className="text-sm text-danger">{error}</p> : null}
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-3 text-sm">
            <SectionTitle>Review</SectionTitle>
            <Row label="Beneficiary" value={beneficiary?.name ?? "—"} />
            <Row label="Bank" value={beneficiary?.bank ?? "—"} />
            <Row label="Type" value={paymentType} />
            <Row label="Amount" value={formatMoney(amountNum, currency)} />
            <Row label="Fee" value={formatMoney(fee, currency)} />
            <Row
              label="Total debit"
              value={formatMoney(amountNum + fee, currency)}
            />
            <Row label="Reference" value={reference || "(auto)"} />
            <Row label="Purpose" value={purpose} />
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-3 py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ebf6eb] text-2xl text-success">
              ✓
            </div>
            <p className="text-lg font-semibold">Payment submitted</p>
            <p className="text-sm text-muted">
              {formatMoney(amountNum, currency)} to {beneficiary?.name}
            </p>
            <p className="text-xs text-subtle">Payment ID: {paymentId}</p>
            <p className="text-xs text-muted">
              Status starts as Processing and becomes Completed shortly.
            </p>
          </div>
        ) : null}

        <div className="mt-6 flex justify-between border-t border-border pt-4">
          {step < 3 ? (
            <>
              <Button
                variant="outline"
                onClick={() =>
                  step === 0 ? router.push("/pay") : setStep((s) => s - 1)
                }
              >
                {step === 0 ? "Cancel" : "Back"}
              </Button>
              <Button onClick={next} disabled={!canNext && step < 2}>
                {step === 2 ? "Submit payment" : "Continue"}
              </Button>
            </>
          ) : (
            <div className="ml-auto flex gap-3">
              <Button variant="outline" onClick={() => router.push("/pay")}>
                View payments
              </Button>
              <Button onClick={() => router.push("/transactions")}>
                View transactions
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2.5">
      <span className="text-muted">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
