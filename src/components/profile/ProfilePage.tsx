"use client";

import { Button } from "@/components/ui/Button";
import { Card, Field, SectionTitle, inputClass, selectClass } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { formatMoney } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import type { CurrencyCode } from "@/lib/types";
import { useState } from "react";

const TABS = [
  "Profile information",
  "Account information",
  "Approval settings",
] as const;

export function ProfilePage() {
  const { profile, updateProfile } = useAppStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Profile information");
  const [draft, setDraft] = useState(profile);
  const [approvalOpen, setApprovalOpen] = useState(false);
  const [limit, setLimit] = useState(String(profile.approvalLimit));
  const [currency, setCurrency] = useState<CurrencyCode>(
    profile.approvalCurrency,
  );
  const [saved, setSaved] = useState(false);

  function saveProfile() {
    updateProfile(draft);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="mt-1 text-sm text-muted">
          Manage personal details, company info, and approval limits.
        </p>
      </div>

      <div className="flex gap-6 border-b border-border">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-1 pb-3 text-sm font-medium transition ${
              tab === t
                ? "border-primary text-primary"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Profile information" ? (
        <Card className="p-6">
          <SectionTitle>Profile information</SectionTitle>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Full name">
              <input
                className={inputClass}
                value={draft.fullName}
                onChange={(e) =>
                  setDraft({ ...draft, fullName: e.target.value })
                }
              />
            </Field>
            <Field label="Email">
              <input
                className={inputClass}
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              />
            </Field>
            <Field label="Phone">
              <input
                className={inputClass}
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              />
            </Field>
            <Field label="Role">
              <input
                className={inputClass}
                value={draft.role}
                onChange={(e) => setDraft({ ...draft, role: e.target.value })}
              />
            </Field>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDraft(profile)}>
              Reset
            </Button>
            <Button onClick={saveProfile}>
              {saved ? "Saved" : "Save changes"}
            </Button>
          </div>
        </Card>
      ) : null}

      {tab === "Account information" ? (
        <Card className="p-6">
          <SectionTitle>Account information</SectionTitle>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Company">
              <input
                className={inputClass}
                value={draft.company}
                onChange={(e) =>
                  setDraft({ ...draft, company: e.target.value })
                }
              />
            </Field>
            <Field label="Legal name">
              <input
                className={inputClass}
                value={draft.companyFull}
                onChange={(e) =>
                  setDraft({ ...draft, companyFull: e.target.value })
                }
              />
            </Field>
            <Field label="Address">
              <input
                className={inputClass}
                value={draft.address}
                onChange={(e) =>
                  setDraft({ ...draft, address: e.target.value })
                }
              />
            </Field>
            <Field label="Country">
              <input
                className={inputClass}
                value={draft.country}
                onChange={(e) =>
                  setDraft({ ...draft, country: e.target.value })
                }
              />
            </Field>
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={saveProfile}>
              {saved ? "Saved" : "Save changes"}
            </Button>
          </div>
        </Card>
      ) : null}

      {tab === "Approval settings" ? (
        <Card className="p-6">
          <SectionTitle
            action={
              <Button size="sm" onClick={() => setApprovalOpen(true)}>
                Change approval
              </Button>
            }
          >
            Approval settings
          </SectionTitle>
          <div className="rounded-xl border border-border bg-[#f7f8fc] p-5">
            <p className="text-sm text-muted">Payment approval limit</p>
            <p className="mt-2 text-2xl font-bold">
              {formatMoney(profile.approvalLimit, profile.approvalCurrency)}
            </p>
            <p className="mt-2 text-sm text-muted">
              Payments above this limit require secondary approval (mock rule).
            </p>
          </div>
        </Card>
      ) : null}

      <Modal
        open={approvalOpen}
        onClose={() => setApprovalOpen(false)}
        title="Change approval limit"
        footer={
          <>
            <Button variant="outline" onClick={() => setApprovalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                updateProfile({
                  approvalLimit: Number(limit) || 0,
                  approvalCurrency: currency,
                });
                setApprovalOpen(false);
                setSaved(true);
                window.setTimeout(() => setSaved(false), 2000);
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="Currency">
            <select
              className={selectClass}
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            >
              {["USD", "EUR", "GBP", "SGD"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Limit">
            <input
              className={inputClass}
              type="number"
              min={0}
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
            />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
