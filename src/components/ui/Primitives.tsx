import { cn } from "@/lib/utils";

const AVATAR_SIZES = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  xl: "size-24 text-2xl",
} as const;

export function Avatar({
  src,
  name,
  size = "md",
  className,
}: {
  src?: string | null | undefined;
  name?: string | null | undefined;
  size?: keyof typeof AVATAR_SIZES | undefined;
  className?: string | undefined;
}) {
  const initials = (name ?? "?")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft font-medium text-accent",
        AVATAR_SIZES[size],
        className,
      )}
    >
      {src ? <img src={src} alt={name ?? "Avatar"} className="size-full object-cover" /> : initials || "?"}
    </div>
  );
}

export function Spinner({ className }: { className?: string | undefined }) {
  return (
    <svg
      className={cn("size-5 animate-spin", className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      role="status"
      aria-label="Loading"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

export function LoadingState({ fullScreen = false }: { fullScreen?: boolean | undefined }) {
  return (
    <div className={cn("flex items-center justify-center", fullScreen ? "min-h-svh" : "min-h-[50vh]")}>
      <Spinner className="size-6 text-accent" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function ProgressBar({
  value,
  label,
  className,
}: {
  value: number;
  label?: string | undefined;
  className?: string | undefined;
}) {
  const percentage = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <div className="flex items-center justify-between text-xs text-muted">
          <span>{label}</span>
          <span className="tabular-nums">{Math.round(percentage)}%</span>
        </div>
      )}
      <div
        className="h-1.5 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress"}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
