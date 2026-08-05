"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CurrencyFlag } from "@/components/ui/CurrencyFlag";
import { Modal } from "@/components/ui/Modal";
import { formatMoney } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import type { ProductRate } from "@/lib/types";
import { useState } from "react";

export function ProductsPage() {
  const { productRates, toggleProductAssign, toggleProductStatus } =
    useAppStore();
  const [assignTarget, setAssignTarget] = useState<ProductRate | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Product rates</h1>
        <p className="mt-1 text-sm text-muted">
          Review product corridors, fees, and assign products to this account.
        </p>
      </div>

      <Card>
        <table className="w-full text-sm">
          <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              {[
                "Product",
                "Corridor",
                "Currency",
                "Rate type",
                "Rate",
                "Fee",
                "Status",
                "Assigned",
                "Actions",
              ].map((h) => (
                <th key={h} className="px-4 py-4 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {productRates.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-4 py-4 font-medium">{p.product}</td>
                <td className="px-4 py-4">{p.corridor}</td>
                <td className="px-4 py-4">
                  <span className="inline-flex items-center gap-2">
                    <CurrencyFlag code={p.currency} size={18} />
                    {p.currency}
                  </span>
                </td>
                <td className="px-4 py-4">{p.rateType}</td>
                <td className="px-4 py-4">
                  {p.rateType === "Fixed"
                    ? p.rate.toFixed(2)
                    : `${(p.rate * 100).toFixed(2)}%`}
                </td>
                <td className="px-4 py-4">
                  {formatMoney(p.fee, p.currency)}
                </td>
                <td className="px-4 py-4">
                  <button onClick={() => toggleProductStatus(p.id)}>
                    <Badge tone={p.status === "Active" ? "success" : "neutral"}>
                      {p.status}
                    </Badge>
                  </button>
                </td>
                <td className="px-4 py-4">
                  <Badge tone={p.assigned ? "info" : "neutral"}>
                    {p.assigned ? "Yes" : "No"}
                  </Badge>
                </td>
                <td className="px-4 py-4">
                  <Button
                    size="sm"
                    variant={p.assigned ? "outline" : "primary"}
                    onClick={() => setAssignTarget(p)}
                  >
                    {p.assigned ? "Unassign" : "Assign product"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title={
          assignTarget?.assigned ? "Unassign product" : "Assign product"
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setAssignTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!assignTarget) return;
                toggleProductAssign(assignTarget.id);
                showToast(
                  assignTarget.assigned
                    ? `${assignTarget.product} unassigned`
                    : `${assignTarget.product} assigned`,
                );
                setAssignTarget(null);
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        {assignTarget ? (
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-muted">Product: </span>
              <strong>{assignTarget.product}</strong>
            </p>
            <p>
              <span className="text-muted">Corridor: </span>
              {assignTarget.corridor}
            </p>
            <p>
              <span className="text-muted">Fee: </span>
              {formatMoney(assignTarget.fee, assignTarget.currency)}
            </p>
            <p className="pt-2 text-muted">
              {assignTarget.assigned
                ? "This product will no longer be available for new transactions."
                : "This product will become available for the current entity."}
            </p>
          </div>
        ) : null}
      </Modal>

      {toast ? (
        <div className="fixed bottom-6 right-6 z-[60] rounded-lg bg-[#363740] px-4 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
