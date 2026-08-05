import { FLAG_SRC } from "@/lib/mock-data";
import { cn } from "@/lib/cn";
import Image from "next/image";

export function CurrencyFlag({
  code,
  size = 28,
  className,
}: {
  code: string;
  size?: number;
  className?: string;
}) {
  const src = FLAG_SRC[code] ?? FLAG_SRC.USD;
  return (
    <span
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-full",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt={code}
        width={size}
        height={size}
        className="h-full w-full object-cover"
      />
    </span>
  );
}
