import { Metadata } from "next";
import RegisterClient from "./RegisterClient";
import { Suspense } from "react";
import ClerkAuth from "@/components/auth/ClerkAuth";

export const metadata: Metadata = {
  robots: { index: false },
  title: "Register",
  description:
    "Create your free aurabio.app account, claim your username and build your own profile page.",
  alternates: {
    canonical: "/register",
  },
};

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <ClerkAuth mode="sign-up" fallback={<RegisterClient />} /> : <RegisterClient />}
    </Suspense>
  );
}
