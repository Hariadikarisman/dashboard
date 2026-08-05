"use client";

import { cn } from "@/lib/cn";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Building2,
  ChevronDown,
  ChevronUp,
  Code2,
  Home,
  KeyRound,
  Percent,
  Receipt,
  Send,
  UserRound,
  Users,
  Wallet,
  Webhook,
} from "lucide-react";
import { useState } from "react";
import { useAppStore } from "@/lib/store";

const nav = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/balance", label: "Balance", icon: Wallet },
  { href: "/pay", label: "Pay", icon: Send },
  { href: "/convert", label: "Convert", icon: ArrowLeftRight },
  { href: "/onboarding", label: "Onboarding", icon: Building2 },
  { href: "/beneficiary", label: "Beneficiary", icon: Users },
  { href: "/transactions", label: "Transaction", icon: Receipt },
  { href: "/transfer", label: "Transfer", icon: ArrowLeftRight },
];

export function Sidebar() {
  const pathname = usePathname();
  const { profile } = useAppStore();
  const [devOpen, setDevOpen] = useState(
    pathname.startsWith("/developer"),
  );

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-[274px] flex-col bg-sidebar text-white">
      <div className="flex h-[72px] items-center gap-2 px-6">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-sm font-bold text-white">
          D
        </div>
        <span className="text-lg font-bold tracking-tight text-white">
          Dizimon
        </span>
        <span className="text-sm font-bold text-white/80">Direct</span>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {nav.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold transition-colors",
                active
                  ? "bg-white text-[#121212]"
                  : "text-[#a4a6b3] hover:bg-sidebar-hover hover:text-white",
              )}
            >
              <Icon
                size={20}
                strokeWidth={1.75}
                className={active ? "text-[#121212]" : undefined}
              />
              <span
                className={cn(
                  "flex-1",
                  active ? "text-[#121212]" : "text-[#a4a6b3]",
                )}
                style={active ? { color: "#121212" } : undefined}
              >
                {item.label}
              </span>
            </Link>
          );
        })}

        <button
          onClick={() => setDevOpen((v) => !v)}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold transition-colors",
            pathname.startsWith("/developer")
              ? "bg-white/10 text-white"
              : "text-[#a4a6b3] hover:bg-sidebar-hover hover:text-white",
          )}
        >
          <Code2 size={20} strokeWidth={1.75} />
          <span className="flex-1 text-left">Developer</span>
          {devOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {devOpen ? (
          <div className="ml-4 space-y-0.5 border-l border-white/10 pl-3">
            <Link
              href="/developer/api-keys"
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                pathname.startsWith("/developer/api-keys")
                  ? "bg-white text-[#121212]"
                  : "text-[#a4a6b3] hover:bg-sidebar-hover hover:text-white",
              )}
            >
              <KeyRound
                size={16}
                className={
                  pathname.startsWith("/developer/api-keys")
                    ? "text-[#121212]"
                    : undefined
                }
              />
              <span
                className={
                  pathname.startsWith("/developer/api-keys")
                    ? "text-[#121212]"
                    : undefined
                }
                style={
                  pathname.startsWith("/developer/api-keys")
                    ? { color: "#121212" }
                    : undefined
                }
              >
                API Keys
              </span>
            </Link>
            <Link
              href="/developer/webhooks"
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                pathname.startsWith("/developer/webhooks")
                  ? "bg-white text-[#121212]"
                  : "text-[#a4a6b3] hover:bg-sidebar-hover hover:text-white",
              )}
            >
              <Webhook
                size={16}
                className={
                  pathname.startsWith("/developer/webhooks")
                    ? "text-[#121212]"
                    : undefined
                }
              />
              <span
                className={
                  pathname.startsWith("/developer/webhooks")
                    ? "text-[#121212]"
                    : undefined
                }
                style={
                  pathname.startsWith("/developer/webhooks")
                    ? { color: "#121212" }
                    : undefined
                }
              >
                Webhooks
              </span>
            </Link>
          </div>
        ) : null}

        <Link
          href="/products"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold transition-colors",
            pathname.startsWith("/products")
              ? "bg-white text-[#121212]"
              : "text-[#a4a6b3] hover:bg-sidebar-hover hover:text-white",
          )}
        >
          <Percent
            size={20}
            strokeWidth={1.75}
            className={
              pathname.startsWith("/products") ? "text-[#121212]" : undefined
            }
          />
          <span
            className={
              pathname.startsWith("/products") ? "text-[#121212]" : undefined
            }
            style={
              pathname.startsWith("/products") ? { color: "#121212" } : undefined
            }
          >
            Product rates
          </span>
        </Link>
      </nav>

      <Link
        href="/profile"
        className={cn(
          "m-3 flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-sidebar-hover",
          pathname.startsWith("/profile") && "bg-sidebar-hover",
        )}
      >
        <Image
          src="/assets/brand/avatar.png"
          alt=""
          width={40}
          height={40}
          className="rounded-full"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-white">
            {profile.fullName}
          </p>
          <p className="truncate text-sm text-[#a4a6b3]">{profile.company}</p>
        </div>
        <UserRound size={16} className="text-[#a4a6b3]" />
      </Link>
    </aside>
  );
}
