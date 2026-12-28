import type { ComponentProps } from "react";
import { fieldStyles } from "./Input";

export function Textarea({
  className = "",
  ...props
}: ComponentProps<"textarea">) {
  return <textarea className={`${fieldStyles} py-2 ${className}`} {...props} />;
}
