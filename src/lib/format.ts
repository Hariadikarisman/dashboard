import type { CurrencyCode } from "./types";

export function formatMoney(
  amount: number,
  currency?: CurrencyCode | string,
  opts?: { signed?: boolean },
): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: amount % 1 === 0 && abs >= 1000 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(abs);

  const sign = opts?.signed
    ? amount < 0
      ? "-"
      : amount > 0
        ? "+"
        : ""
    : amount < 0
      ? "-"
      : "";

  if (currency) {
    return `${currency} ${sign}${formatted}`;
  }
  return `${sign}${formatted}`;
}

export function formatAmount(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export function todayLabel(): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
}

export function nowLabel(): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}
