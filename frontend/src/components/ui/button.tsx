import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "./utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "light";
type ButtonSize = "sm" | "md";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "text-canvas [--btn-bg:var(--nc-ink)] [--btn-bg-hover:var(--nc-accent-hover)]",
  secondary: "text-ink [--btn-line:var(--nc-rule-strong)] [--btn-line-hover:var(--nc-ink)] [--btn-bg:var(--nc-surface)]",
  ghost: "text-muted hover:text-ink [--btn-bg-hover:var(--nc-sand)]",
  light: "text-[#0a1016] [--btn-bg:#f3f5f7] [--btn-bg-hover:#ffffff]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-8 px-3.5 py-1.5 text-[11px] gap-1.5",
  md: "min-h-10 px-5 py-2.5 text-[12px] gap-2",
};

const base = "nc-btn inline-flex items-center justify-center whitespace-nowrap font-medium uppercase tracking-[0.08em]";

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant = "primary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(base, variantClasses[variant], sizeClasses[size], className)} {...props} />;
}

export interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function ButtonLink({ variant = "primary", size = "md", className, ...props }: ButtonLinkProps) {
  return <Link className={cn(base, "no-underline", variantClasses[variant], sizeClasses[size], className)} {...props} />;
}
