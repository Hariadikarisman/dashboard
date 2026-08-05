"use client";

import { cn } from "@/lib/cn";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "danger" | "ghost" | "outline" | "warning" | "soft";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover border border-transparent",
  danger: "bg-danger text-white hover:opacity-90 border border-transparent",
  warning:
    "bg-transparent text-[#d89b00] border border-[#d89b00] hover:bg-[#fff8e8]",
  ghost: "bg-transparent text-ink hover:bg-[#f1f1f1] border border-transparent",
  outline:
    "bg-white text-ink border border-border hover:border-[#d0d0d0] hover:bg-[#fafafa]",
  soft: "bg-[#eef6ff] text-primary border border-transparent hover:bg-[#e0efff]",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" && "h-8 px-3 text-sm",
        size === "md" && "h-9 px-4 text-sm",
        size === "lg" && "h-11 px-5 text-base",
        variants[variant],
        className,
      )}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
}
