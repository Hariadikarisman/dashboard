"use client";

import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/lib/store";
import { Bell, ChevronDown } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";

const USERS = [
  "Dizimon TECHNOLOGY (SG) PTE. LTD.",
  "ACME HOLDINGS LTD.",
  "NORDIC PAYMENTS AB",
];

export function Header() {
  const { actingAs, isActing, setActing, profile } = useAppStore();
  const [userModal, setUserModal] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [lang, setLang] = useState("EN");
  const [toast, setToast] = useState<string | null>(null);

  return (
    <>
      <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[#f1f1f1] bg-white px-8">
        <p className="text-lg text-ink">
          <span className="text-muted">Acting on Behalf of - </span>
          <span className="font-semibold">{actingAs}</span>
        </p>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <Button size="md" onClick={() => setUserModal(true)}>
              Select user
            </Button>
            <Button
              size="md"
              variant="danger"
              disabled={!isActing}
              onClick={() => {
                setActing(null);
                setToast("Reverted to your own account");
                window.setTimeout(() => setToast(null), 2500);
              }}
            >
              Revert to self
            </Button>
          </div>

          <div className="h-8 w-px bg-border" />

          <button
            className="relative text-ink hover:text-primary"
            aria-label="Notifications"
            onClick={() => {
              setToast("No new notifications");
              window.setTimeout(() => setToast(null), 2000);
            }}
          >
            <Bell size={22} />
          </button>

          <div className="relative">
            <button
              className="flex items-center gap-2"
              onClick={() => setLangOpen((v) => !v)}
            >
              <Image
                src="/assets/flags/uk-lang.png"
                alt=""
                width={32}
                height={21}
                className="rounded-[2px] object-cover"
              />
              <span className="text-lg">{lang}</span>
              <ChevronDown size={16} />
            </button>
            {langOpen ? (
              <div className="absolute right-0 top-full mt-2 w-28 overflow-hidden rounded-lg border border-border bg-white shadow-lg">
                {["EN", "ZH", "ID"].map((l) => (
                  <button
                    key={l}
                    className="block w-full px-3 py-2 text-left text-sm hover:bg-[#f7f8fc]"
                    onClick={() => {
                      setLang(l);
                      setLangOpen(false);
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <Modal
        open={userModal}
        onClose={() => setUserModal(false)}
        title="Select user / entity"
        width="md"
      >
        <div className="space-y-2">
          {USERS.map((u) => (
            <button
              key={u}
              className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition ${
                actingAs === u
                  ? "border-primary bg-[#eef6ff]"
                  : "border-border hover:bg-[#f7f8fc]"
              }`}
              onClick={() => {
                setActing(u);
                setUserModal(false);
                setToast(`Now acting as ${u}`);
                window.setTimeout(() => setToast(null), 2500);
              }}
            >
              <span>{u}</span>
              {actingAs === u ? (
                <span className="text-xs font-semibold text-primary">Active</span>
              ) : null}
            </button>
          ))}
          <p className="pt-2 text-xs text-muted">
            Signed in as {profile.fullName} ({profile.email})
          </p>
        </div>
      </Modal>

      {toast ? (
        <div className="fixed bottom-6 right-6 z-[60] rounded-lg bg-[#363740] px-4 py-3 text-sm text-white shadow-lg animate-fade-in">
          {toast}
        </div>
      ) : null}
    </>
  );
}
