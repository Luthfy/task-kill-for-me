import type { ComponentProps } from "react";

export const fieldStyles =
  "w-full min-w-0 rounded-lg border border-field bg-surface px-3 text-base text-ink placeholder:text-muted aria-invalid:border-strike";

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input className={`${fieldStyles} min-h-11 ${className}`} {...props} />
  );
}
