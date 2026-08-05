"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Field, SectionTitle, inputClass, selectClass } from "@/components/ui/Card";
import { CurrencyFlag } from "@/components/ui/CurrencyFlag";
import { Modal } from "@/components/ui/Modal";
import { formatAmount, formatMoney } from "@/lib/format";
import { getFxRate } from "@/lib/mock-data";
import { useAppStore } from "@/lib/store";
import type { CurrencyCode } from "@/lib/types";
import { ArrowLeftRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";

const CURRENCIES: CurrencyCode[] = [
  "USD",
  "EUR",
  "GBP",
  "SGD",
  "JPY",
  "CAD",
  "AUD",
];

export function ConvertPage() {
  const { conversions, balances, createConversion } = useAppStore();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"form" | "confirm" | "done">("form");
  const [sellCurrency, setSellCurrency] = useState<CurrencyCode>("USD");
  const [buyCurrency, setBuyCurrency] = useState<CurrencyCode>("EUR");
  const [sellAmount, setSellAmount] = useState("1000");
  const [lastId, setLastId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rate = useMemo(
    () => getFxRate(sellCurrency, buyCurrency),
    [sellCurrency, buyCurrency],
  );
  const amountNum = Number(sellAmount) || 0;
  const buyAmount = Number((amountNum * rate).toFixed(2));
  const available =
    balances.find((b) => b.currency === sellCurrency)?.available ?? 0;

  function reset() {
    setStep("form");
    setError(null);
    setSellAmount("1000");
  }

  function openModal() {
    reset();
    setOpen(true);
  }

  function swap() {
    setSellCurrency(buyCurrency);
    setBuyCurrency(sellCurrency);
  }

  function goConfirm() {
    if (amountNum <= 0) {
      setError("Enter a valid amount");
      return;
    }
    if (amountNum > available) {
      setError(`Insufficient ${sellCurrency} balance`);
      return;
    }
    if (sellCurrency === buyCurrency) {
      setError("Choose different currencies");
      return;
    }
    setError(null);
    setStep("confirm");
  }

  function submit() {
    const c = createConversion({
      sellCurrency,
      buyCurrency,
      sellAmount: amountNum,
    });
    setLastId(c.id);
    setStep("done");
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Conversions</h1>
          <p className="mt-1 text-sm text-muted">
            Convert between balances at live mock FX rates.
          </p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={openModal}>
          New conversion
        </Button>
      </div>

      <div>
        <SectionTitle>History</SectionTitle>
        <Card>
          <table className="w-full text-sm">
            <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
              <tr>
                {["Date", "Sold", "Bought", "Rate", "Status"].map((h) => (
                  <th key={h} className="px-4 py-4 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {conversions.map((c) => (
                <tr key={c.id} className="border-t border-border">
                  <td className="px-4 py-4">{c.date}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-2">
                      <CurrencyFlag code={c.sellCurrency} size={22} />
                      {formatMoney(c.sellAmount, c.sellCurrency)}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-2">
                      <CurrencyFlag code={c.buyCurrency} size={22} />
                      {formatMoney(c.buyAmount, c.buyCurrency)}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    1 {c.sellCurrency} = {c.rate.toFixed(4)} {c.buyCurrency}
                  </td>
                  <td className="px-4 py-4">
                    <Badge
                      tone={
                        c.status === "Completed"
                          ? "success"
                          : c.status === "Cancelled"
                            ? "neutral"
                            : "warning"
                      }
                    >
                      {c.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={
          step === "form"
            ? "Convert"
            : step === "confirm"
              ? "Confirm Conversion"
              : "Conversion complete"
        }
        width="md"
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
              <Button onClick={submit}>Confirm conversion</Button>
            </>
          ) : (
            <Button
              onClick={() => {
                setOpen(false);
                reset();
              }}
            >
              Done
            </Button>
          )
        }
      >
        {step === "form" ? (
          <div className="space-y-4">
            <Field label="You sell">
              <div className="flex gap-2">
                <select
                  className={`${selectClass} max-w-[120px]`}
                  value={sellCurrency}
                  onChange={(e) =>
                    setSellCurrency(e.target.value as CurrencyCode)
                  }
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  step="0.01"
                  value={sellAmount}
                  onChange={(e) => setSellAmount(e.target.value)}
                />
              </div>
              <p className="mt-1 text-xs text-muted">
                Available: {formatMoney(available, sellCurrency)}
              </p>
            </Field>

            <div className="flex justify-center">
              <button
                onClick={swap}
                className="rounded-full border border-border p-2 text-primary hover:bg-[#eef6ff]"
                aria-label="Swap currencies"
              >
                <ArrowLeftRight size={18} />
              </button>
            </div>

            <Field label="You buy">
              <div className="flex gap-2">
                <select
                  className={`${selectClass} max-w-[120px]`}
                  value={buyCurrency}
                  onChange={(e) =>
                    setBuyCurrency(e.target.value as CurrencyCode)
                  }
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  className={inputClass}
                  readOnly
                  value={formatAmount(buyAmount)}
                />
              </div>
            </Field>

            <div className="rounded-lg bg-[#f7f8fc] px-4 py-3 text-sm text-muted">
              Indicative rate:{" "}
              <strong className="text-ink">
                1 {sellCurrency} = {rate.toFixed(4)} {buyCurrency}
              </strong>
            </div>
            {error ? <p className="text-sm text-danger">{error}</p> : null}
          </div>
        ) : null}

        {step === "confirm" ? (
          <div className="space-y-3 text-sm">
            <Row label="Sell" value={formatMoney(amountNum, sellCurrency)} />
            <Row label="Buy" value={formatMoney(buyAmount, buyCurrency)} />
            <Row
              label="Rate"
              value={`1 ${sellCurrency} = ${rate.toFixed(4)} ${buyCurrency}`}
            />
            <Row label="Fee" value="USD 0.00 (mock)" />
            <p className="pt-2 text-xs text-muted">
              This is a mock conversion. Balances update immediately in this
              demo.
            </p>
          </div>
        ) : null}

        {step === "done" ? (
          <div className="space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ebf6eb] text-success">
              ✓
            </div>
            <p className="text-lg font-semibold">Conversion successful</p>
            <p className="text-sm text-muted">
              {formatMoney(amountNum, sellCurrency)} →{" "}
              {formatMoney(buyAmount, buyCurrency)}
            </p>
            <p className="text-xs text-subtle">Reference: {lastId}</p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2">
      <span className="text-muted">{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}
