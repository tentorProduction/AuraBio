import { Metadata } from "next";
import SignInClient from "./SignInClient";
import { Suspense } from "react";
import ClerkAuth from "@/components/auth/ClerkAuth";

export const metadata: Metadata = {
  robots: { index: false },
  title: "Sign In",
  description: "Sign in to your aurabio.app account",
  alternates: {
    canonical: "/signin",
  },
};

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <ClerkAuth mode="sign-in" fallback={<SignInClient />} /> : <SignInClient />}
    </Suspense>
  );
}
