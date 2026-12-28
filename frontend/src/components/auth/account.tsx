"use client";

import { usePathname } from "next/navigation";
import { ClerkUser, clerkEnabled } from "@/components/auth/clerk";
import { Button, ButtonLink } from "@/components/ui/button";
import { useCredentialKind } from "@/lib/audit";
import { accountsEnabled, signOut, useSession } from "@/lib/session";

/** Without either kind of sign-in the site works as before and shows no button. */
export const signInEnabled = clerkEnabled || accountsEnabled;

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return ((words[0]?.[0] ?? "?") + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
};

export function AccountControl() {
  const kind = useCredentialKind();
  const session = useSession();
  const path = usePathname();
  if (!signInEnabled) return null;
  if (kind === "clerk") return <ClerkUser />;
  if (kind === "account" && session) {
    const { name, email } = session.account;
    return (
      <details className="relative">
        <summary
          aria-label={`Account: ${name}`}
          className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full bg-ink text-[12px] font-medium text-canvas [&::-webkit-details-marker]:hidden"
        >
          {initials(name)}
        </summary>
        <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-rule-strong bg-surface p-4 text-ink shadow-[var(--nc-shadow-lg)]">
          <p className="m-0 truncate text-[14px] font-medium">{name}</p>
          <p className="m-0 mb-3 truncate text-[13px] text-subtle">{email}</p>
          <Button size="sm" variant="secondary" onClick={() => void signOut()}>Sign out</Button>
        </div>
      </details>
    );
  }
  const next = path && path !== "/" ? `?next=${path}` : "";
  return <ButtonLink size="sm" variant="secondary" href={`/login${next}`}>Sign in</ButtonLink>;
}
