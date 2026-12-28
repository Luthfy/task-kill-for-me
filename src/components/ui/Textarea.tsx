import type { ComponentProps } from "react";

export function Textarea({
  className = "",
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      className={`w-full rounded-md border border-neutral-400 bg-transparent px-3 py-2 focus-visible:outline-2 focus-visible:outline-teal-600 dark:border-neutral-600 ${className}`}
      {...props}
    />
  );
}
