import type { ComponentProps } from "react";
import { fieldStyles } from "./Input";

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return (
    <select className={`${fieldStyles} min-h-11 ${className}`} {...props} />
  );
}
