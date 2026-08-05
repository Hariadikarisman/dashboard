"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Field, SectionTitle, inputClass, selectClass } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { useAppStore } from "@/lib/store";
import { CheckCircle2, FileText, Plus, Upload } from "lucide-react";
import { useRef, useState } from "react";

export function OnboardingPage() {
  const {
    onboarding,
    updateOnboarding,
    uploadDocument,
    addDirector,
    submitKyb,
  } = useAppStore();
  const [tab, setTab] = useState<"documents" | "kyb" | "kyc">("documents");
  const [directorOpen, setDirectorOpen] = useState(false);
  const [dirName, setDirName] = useState("");
  const [dirRole, setDirRole] = useState("Director");
  const [dirNationality, setDirNationality] = useState("Singapore");
  const [dirId, setDirId] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadTarget, setUploadTarget] = useState<string | null>(null);

  const requiredMissing = onboarding.documents.filter(
    (d) => d.required && d.status === "Missing",
  ).length;

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2500);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Onboarding</h1>
          <p className="mt-1 text-sm text-muted">
            Complete KYB / KYC verification to unlock full product access.
          </p>
        </div>
        <div className="flex gap-2">
          <Badge
            tone={
              onboarding.kybStatus === "Approved"
                ? "success"
                : onboarding.kybStatus === "Under review"
                  ? "warning"
                  : "info"
            }
          >
            KYB: {onboarding.kybStatus}
          </Badge>
          <Badge tone="neutral">KYC: {onboarding.kycStatus}</Badge>
        </div>
      </div>

      <div className="flex gap-6 border-b border-border">
        {(
          [
            ["documents", "Required documents"],
            ["kyb", "Company (KYB)"],
            ["kyc", "Directors (KYC)"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`border-b-2 px-1 pb-3 text-sm font-medium ${
              tab === key
                ? "border-primary text-primary"
                : "border-transparent text-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "documents" ? (
        <Card>
          <div className="border-b border-border px-5 py-4">
            <SectionTitle className="mb-0">
              Document checklist
            </SectionTitle>
            <p className="mt-1 text-sm text-muted">
              {requiredMissing === 0
                ? "All required documents uploaded."
                : `${requiredMissing} required document(s) still missing.`}
            </p>
          </div>
          <ul className="divide-y divide-border">
            {onboarding.documents.map((doc) => (
              <li
                key={doc.id}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex items-center gap-3">
                  <FileText className="text-primary" size={20} />
                  <div>
                    <p className="font-medium">
                      {doc.name}
                      {doc.required ? (
                        <span className="ml-1 text-danger">*</span>
                      ) : null}
                    </p>
                    {doc.fileName ? (
                      <p className="text-xs text-muted">
                        {doc.fileName} · {doc.uploadedAt}
                      </p>
                    ) : (
                      <p className="text-xs text-muted">Not uploaded</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    tone={
                      doc.status === "Approved"
                        ? "success"
                        : doc.status === "Uploaded"
                          ? "info"
                          : doc.status === "Rejected"
                            ? "danger"
                            : "neutral"
                    }
                    icon={
                      doc.status === "Approved" ? (
                        <CheckCircle2 size={12} />
                      ) : undefined
                    }
                  >
                    {doc.status}
                  </Badge>
                  {doc.status === "Missing" || doc.status === "Rejected" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Upload size={14} />}
                      onClick={() => {
                        setUploadTarget(doc.id);
                        fileRef.current?.click();
                      }}
                    >
                      Upload
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && uploadTarget) {
                uploadDocument(uploadTarget, file.name);
                showToast(`Uploaded ${file.name}`);
              }
              e.target.value = "";
              setUploadTarget(null);
            }}
          />
          <div className="flex justify-end border-t border-border px-5 py-4">
            <Button
              disabled={requiredMissing > 0 || onboarding.kybStatus === "Under review" || onboarding.kybStatus === "Approved"}
              onClick={() => {
                submitKyb();
                showToast("KYB submitted for review");
              }}
            >
              Submit for review
            </Button>
          </div>
        </Card>
      ) : null}

      {tab === "kyb" ? (
        <Card className="p-6">
          <SectionTitle>Company information</SectionTitle>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Legal company name">
              <input
                className={inputClass}
                value={onboarding.companyName}
                onChange={(e) =>
                  updateOnboarding({ companyName: e.target.value })
                }
              />
            </Field>
            <Field label="Registration number">
              <input
                className={inputClass}
                value={onboarding.registrationNumber}
                onChange={(e) =>
                  updateOnboarding({ registrationNumber: e.target.value })
                }
              />
            </Field>
            <Field label="Incorporation date">
              <input
                type="date"
                className={inputClass}
                value={onboarding.incorporationDate}
                onChange={(e) =>
                  updateOnboarding({ incorporationDate: e.target.value })
                }
              />
            </Field>
            <Field label="Country of incorporation">
              <select
                className={selectClass}
                value={onboarding.country}
                onChange={(e) => updateOnboarding({ country: e.target.value })}
              >
                {["Singapore", "United States", "United Kingdom", "Germany"].map(
                  (c) => (
                    <option key={c}>{c}</option>
                  ),
                )}
              </select>
            </Field>
            <Field label="Business type" className="col-span-2">
              <input
                className={inputClass}
                value={onboarding.businessType}
                onChange={(e) =>
                  updateOnboarding({ businessType: e.target.value })
                }
              />
            </Field>
            <Field label="Registered address" className="col-span-2">
              <input
                className={inputClass}
                value={onboarding.address}
                onChange={(e) => updateOnboarding({ address: e.target.value })}
              />
            </Field>
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={() => showToast("Company details saved")}>
              Save
            </Button>
          </div>
        </Card>
      ) : null}

      {tab === "kyc" ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              leftIcon={<Plus size={16} />}
              onClick={() => setDirectorOpen(true)}
            >
              Add director
            </Button>
          </div>
          <Card>
            <table className="w-full text-sm">
              <thead className="bg-[#fcfcfc] text-left text-[11px] uppercase tracking-wide text-muted">
                <tr>
                  {["Name", "Role", "Nationality", "ID number"].map((h) => (
                    <th key={h} className="px-4 py-4 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {onboarding.directors.map((d) => (
                  <tr key={d.id} className="border-t border-border">
                    <td className="px-4 py-4 font-medium">{d.name}</td>
                    <td className="px-4 py-4">{d.role}</td>
                    <td className="px-4 py-4">{d.nationality}</td>
                    <td className="px-4 py-4">{d.idNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <p className="text-sm text-muted">
            KYC identity verification is mocked — add directors to complete the
            checklist.
          </p>
        </div>
      ) : null}

      <Modal
        open={directorOpen}
        onClose={() => setDirectorOpen(false)}
        title="Add director"
        footer={
          <>
            <Button variant="outline" onClick={() => setDirectorOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!dirName.trim()) return;
                addDirector({
                  name: dirName,
                  role: dirRole,
                  nationality: dirNationality,
                  idNumber: dirId || "—",
                });
                setDirectorOpen(false);
                setDirName("");
                setDirId("");
                showToast("Director added");
              }}
            >
              Add
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full name" className="col-span-2">
            <input
              className={inputClass}
              value={dirName}
              onChange={(e) => setDirName(e.target.value)}
            />
          </Field>
          <Field label="Role">
            <select
              className={selectClass}
              value={dirRole}
              onChange={(e) => setDirRole(e.target.value)}
            >
              {["Director", "Shareholder", "UBO"].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </Field>
          <Field label="Nationality">
            <input
              className={inputClass}
              value={dirNationality}
              onChange={(e) => setDirNationality(e.target.value)}
            />
          </Field>
          <Field label="ID / Passport number" className="col-span-2">
            <input
              className={inputClass}
              value={dirId}
              onChange={(e) => setDirId(e.target.value)}
            />
          </Field>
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
