import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

const tones = {
  success: "bg-[#ebf6eb] text-[#31aa27]",
  warning: "bg-[#fff6e0] text-[#d89b00]",
  danger: "bg-[#ffe9e4] text-[#e22d05]",
  info: "bg-[#e8f5ff] text-[#0177fd]",
  neutral: "bg-[#f1f1f1] text-[#5b5b5b]",
} as const;

export function Badge({
  children,
  tone = "neutral",
  className,
  icon,
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
