"use client";

import { cn } from "@/lib/cn";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

export function Pagination({
  page,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
  className,
}: {
  page: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (p: number) => void;
  onPageSizeChange?: (n: number) => void;
  className?: string;
}) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5);

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 border-t border-border px-4 py-3 text-sm text-muted",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span>Show</span>
        <select
          value={pageSize}
          onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
          className="h-8 rounded-md border border-border bg-white px-2"
        >
          {[5, 10, 20, 50].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-1">
        <IconBtn
          onClick={() => onPageChange(1)}
          disabled={page <= 1}
          label="First"
        >
          <ChevronsLeft size={16} />
        </IconBtn>
        <IconBtn
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          label="Prev"
        >
          <ChevronLeft size={16} />
        </IconBtn>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-md text-sm",
              p === page
                ? "bg-primary text-white"
                : "text-ink hover:bg-[#f1f1f1]",
            )}
          >
            {p}
          </button>
        ))}
        <IconBtn
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          label="Next"
        >
          <ChevronRight size={16} />
        </IconBtn>
        <IconBtn
          onClick={() => onPageChange(totalPages)}
          disabled={page >= totalPages}
          label="Last"
        >
          <ChevronsRight size={16} />
        </IconBtn>
      </div>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  disabled,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-[#f1f1f1] disabled:opacity-40"
    >
      {children}
    </button>
  );
}
