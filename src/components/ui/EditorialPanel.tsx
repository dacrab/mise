import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EditorialPanel({
  label,
  children,
  footer,
  className,
}: {
  label: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-3xl bg-accent p-8 text-canvas lg:aspect-[4/5]",
        className,
      )}
    >
      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-canvas/60">{label}</span>
      {children}
      {footer}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full border border-canvas/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full border border-canvas/10"
      />
    </div>
  );
}
