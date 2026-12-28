import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginPage } from "@/components/auth/login";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to record analyst reviews in the Needlecast audit trail.",
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginPage />
    </Suspense>
  );
}
