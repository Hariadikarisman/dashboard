"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Field, inputClass, selectClass } from "@/components/ui/Card";
import { CurrencyFlag } from "@/components/ui/CurrencyFlag";
import { Modal } from "@/components/ui/Modal";
import { useAppStore } from "@/lib/store";
import type { Beneficiary, CurrencyCode } from "@/lib/types";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

const emptyForm = {
  type: "Individual" as Beneficiary["type"],
  name: "",
  email: "",
  phone: "",
  bank: "",
  account: "",
  accountName: "",
  routingNumber: "",
  swift: "",
  currency: "USD" as CurrencyCode,
  country: "United States",
  address: "",
};

export function BeneficiaryPage() {
  const {
    beneficiaries,
    addBeneficiary,
    updateBeneficiary,
    toggleBeneficiaryStatus,
    deleteBeneficiary,
  } = useAppStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const rows = useMemo(() => {
    return beneficiaries.filter((b) => {
      if (statusFilter !== "All" && b.status !== statusFilter) return false;
      if (!query) return true;
      const q = query.toLowerCase();
      return (
        b.name.toLowerCase().includes(q) ||
        b.bank.toLowerCase().includes(q) ||
        b.country.toLowerCase().includes(q)
      );
    });
  }, [beneficiaries, query, statusFilter]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(b: Beneficiary) {
    setEditingId(b.id);
    setForm({
      type: b.type,
      name: b.name,
      email: b.email ?? "",
      phone: b.phone ?? "",
      bank: b.bank,
      account: b.account,
      accountName: b.accountName ?? "",
      routingNumber: b.routingNumber ?? "",
      swift: b.swift ?? "",
      currency: b.currency,
      country: b.country,
      address: b.address ?? "",
    });
    setOpen(true);
  }

  function save() {
    if (!form.name.trim() || !form.bank.trim() || !form.account.trim()) return;
    if (editingId) {
      updateBeneficiary(editingId, form);
      setToast("Beneficiary updated");
    } else {
      addBeneficiary(form);
      setToast("Beneficiary created");
    }
    setOpen(false);
    window.setTimeout(() => setToast(null), 2000);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Beneficiaries</h1>
          <p className="mt-1 text-sm text-muted">
            Manage payout recipients for local and SWIFT payments.
          </p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={openCreate}>
          New beneficiary
        </Button>
      </div>

      <Card>
        <div className="flex flex-wrap gap-3 border-b border-border p-4">
          <input
            className={`${inputClass} max-w-xs`}
            placeholder="Search name, bank, country…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className={`${selectClass} max-w-[160px]`}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {["All", "Active", "Inactive"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              {[
                "Type",
                "Name",
                "Currency",
                "Bank details",
                "Country",
                "Status",
                "Actions",
              ].map((h) => (
                <th key={h} className="px-4 py-4 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className="border-t border-border">
                <td className="px-4 py-4">{b.type}</td>
                <td className="px-4 py-4 font-medium">{b.name}</td>
                <td className="px-4 py-4">
                  <span className="inline-flex items-center gap-2">
                    <CurrencyFlag code={b.currency} size={20} />
                    {b.currency}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <p>{b.bank}</p>
                  <p className="text-xs text-muted">{b.account}</p>
                </td>
                <td className="px-4 py-4">{b.country}</td>
                <td className="px-4 py-4">
                  <button onClick={() => toggleBeneficiaryStatus(b.id)}>
                    <Badge tone={b.status === "Active" ? "success" : "neutral"}>
                      {b.status}
                    </Badge>
                  </button>
                </td>
                <td className="px-4 py-4">
                  <div className="flex gap-2">
                    <button
                      className="rounded-md p-1.5 text-muted hover:bg-[#f1f1f1] hover:text-primary"
                      onClick={() => openEdit(b)}
                      aria-label="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      className="rounded-md p-1.5 text-muted hover:bg-[#ffe9e4] hover:text-danger"
                      onClick={() => setDeleteId(b.id)}
                      aria-label="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted">
                  No beneficiaries found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit beneficiary" : "New beneficiary"}
        width="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>
              {editingId ? "Save changes" : "Create"}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="Type">
            <select
              className={selectClass}
              value={form.type}
              onChange={(e) =>
                setForm({
                  ...form,
                  type: e.target.value as Beneficiary["type"],
                })
              }
            >
              <option>Individual</option>
              <option>Company</option>
            </select>
          </Field>
          <Field label="Currency">
            <select
              className={selectClass}
              value={form.currency}
              onChange={(e) =>
                setForm({ ...form, currency: e.target.value as CurrencyCode })
              }
            >
              {["USD", "EUR", "GBP", "SGD", "JPY", "CAD", "AUD"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Name" className="col-span-2">
            <input
              className={inputClass}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Email">
            <input
              className={inputClass}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
          <Field label="Phone">
            <input
              className={inputClass}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </Field>
          <Field label="Bank name">
            <input
              className={inputClass}
              value={form.bank}
              onChange={(e) => setForm({ ...form, bank: e.target.value })}
            />
          </Field>
          <Field label="Account number">
            <input
              className={inputClass}
              value={form.account}
              onChange={(e) => setForm({ ...form, account: e.target.value })}
            />
          </Field>
          <Field label="Account name">
            <input
              className={inputClass}
              value={form.accountName}
              onChange={(e) =>
                setForm({ ...form, accountName: e.target.value })
              }
            />
          </Field>
          <Field label="Country">
            <input
              className={inputClass}
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
          </Field>
          <Field label="Routing number">
            <input
              className={inputClass}
              value={form.routingNumber}
              onChange={(e) =>
                setForm({ ...form, routingNumber: e.target.value })
              }
            />
          </Field>
          <Field label="SWIFT / BIC">
            <input
              className={inputClass}
              value={form.swift}
              onChange={(e) => setForm({ ...form, swift: e.target.value })}
            />
          </Field>
          <Field label="Address" className="col-span-2">
            <input
              className={inputClass}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title="Delete beneficiary"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteId) deleteBeneficiary(deleteId);
                setDeleteId(null);
                setToast("Beneficiary deleted");
                window.setTimeout(() => setToast(null), 2000);
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          This action cannot be undone in this demo session.
        </p>
      </Modal>

      {toast ? (
        <div className="fixed bottom-6 right-6 z-[60] rounded-lg bg-[#363740] px-4 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
