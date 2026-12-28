import type { SVGProps } from "react";
import { cn } from "@/components/ui/utils";

/** The metal contact plate on a payment card. */
export function PaymentChip({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 66 84" className={cn("block", className)} fill="none" aria-hidden="true">
      <rect width="66" height="84" rx="10" fill="#d8d7e2" />
      <rect x="1" y="1" width="64" height="82" rx="9" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2" />
      <path d="M0 30h22M0 56h22M44 30h22M44 56h22M22 0v84M44 0v84M22 42h22" stroke="#8b89a0" strokeWidth="2" />
    </svg>
  );
}

export function ContactlessIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" {...props}>
      <path d="M5.5 13.5a5 5 0 0 0 0-7M9 15.5a8.4 8.4 0 0 0 0-11M12.5 17.3a11.6 11.6 0 0 0 0-14.6" />
    </svg>
  );
}
