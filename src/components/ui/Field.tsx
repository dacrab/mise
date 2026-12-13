import type { FieldError as RHFFieldError } from "react-hook-form";
import { cn } from "@/lib/utils";

export function FieldError({ id, error }: { id: string; error?: RHFFieldError | { message?: string } }) {
  if (!error?.message) return null;
  return (
    <p id={id} className="field-error" role="alert">
      {error.message}
    </p>
  );
}

export function TextField({
  id,
  label,
  error,
  labelClassName,
  className = "input",
  ...props
}: React.ComponentPropsWithRef<"input"> & {
  id: string;
  label: string;
  error?: string;
  labelClassName?: string;
}) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className={cn("label", labelClassName)}>
        {label}
      </label>
      <input
        id={id}
        className={className}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      <FieldError id={errorId} error={error ? { message: error } : undefined} />
    </div>
  );
}
