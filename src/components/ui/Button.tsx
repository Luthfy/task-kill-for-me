import type { ComponentProps } from "react";

const variants = {
  primary: "bg-action px-5 text-on-action hover:opacity-90",
  secondary: "border border-field px-4 hover:bg-canvas",
  danger: "bg-danger px-4 text-surface hover:opacity-90",
  quiet: "px-3 text-muted hover:bg-canvas hover:text-ink",
  onBrand: "border border-on-brand-muted px-4 hover:bg-on-brand/10",
  onBrandSolid: "bg-on-brand px-5 text-brand hover:opacity-90",
};

interface ButtonProps extends ComponentProps<"button"> {
  variant?: keyof typeof variants;
}

export function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg whitespace-nowrap text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
