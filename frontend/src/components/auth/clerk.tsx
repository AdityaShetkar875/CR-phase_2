"use client";

import { ClerkProvider, SignInButton, useAuth, UserButton } from "@clerk/react";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { setSignedInUser } from "@/lib/audit";

const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

/** Without a key the dashboard works as before and shows no sign-in. */
export const clerkEnabled = Boolean(publishableKey);

function TokenBridge() {
  const { isSignedIn, userId, getToken } = useAuth();
  useEffect(() => {
    setSignedInUser(isSignedIn && userId ? { userId, getToken: () => getToken() } : undefined);
  }, [isSignedIn, userId, getToken]);
  return null;
}

export function ClerkSession({ children }: { children: ReactNode }) {
  if (!publishableKey) return children;
  return (
    <ClerkProvider publishableKey={publishableKey}>
      <TokenBridge />
      {children}
    </ClerkProvider>
  );
}

/** Opens Clerk's own window, which offers Google and email. */
export function ClerkButton({ next }: { next: string }) {
  return (
    <SignInButton mode="modal" forceRedirectUrl={next} signUpForceRedirectUrl={next}>
      <Button variant="secondary" className="w-full rounded-md py-3.5">Continue with Clerk</Button>
    </SignInButton>
  );
}

export { UserButton as ClerkUser };
