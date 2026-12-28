"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ClerkProvider, SignIn, SignUp, useAuth, useClerk } from "@clerk/react";
import dynamic from "next/dynamic";

const Grainient = dynamic(() => import("@/components/reactbits/Grainient"), { ssr: false });

/** Once Clerk has a session, swaps it for this site's own and signs out of Clerk again. */
function Exchange({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const clerk = useClerk();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (!isSignedIn || started.current) return;
    started.current = true;
    (async () => {
      const response = await fetch("/api/auth/clerk", {
        method: "POST",
        headers: { authorization: `Bearer ${await getToken()}`, "content-type": "application/json" },
        body: JSON.stringify({ username: params.get("username"), next: params.get("next") }),
      });
      const result = (await response.json().catch(() => ({}))) as { next?: string; error?: string };
      await clerk.signOut({ redirectUrl: result.next ?? window.location.pathname });
      if (!result.next) setError(result.error ?? "Sign in failed. Please try again.");
    })().catch(() => setError("Sign in failed. Please try again."));
  }, [isSignedIn, getToken, clerk, params]);

  if (error) return <p role="alert" className="text-sm text-red-400">{error}</p>;
  if (!isLoaded || isSignedIn) {
    return (
      <p role="status" className="flex items-center gap-3 text-sm text-white/80">
        <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none" />
        {isSignedIn ? "Signing you in…" : "Loading sign in…"}
      </p>
    );
  }
  return children;
}

// Matches the home page. The development label is hidden with Clerk's own switch for it.
const APPEARANCE = {
  options: { unsafe_disableDevelopmentModeWarnings: true, elevation: "flush" },
  variables: {
    colorPrimary: "#2563eb",
    colorBackground: "#0b1437",
    colorForeground: "#ffffff",
    colorMutedForeground: "#cbd5e1",
    colorInput: "#ffffff",
    colorInputForeground: "#0b1437",
    colorNeutral: "#ffffff",
    fontFamily: "var(--font-comfortaa)",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: { width: "100%" },
    cardBox: { width: "100%", background: "transparent" },
    card: { background: "transparent", paddingInline: 0 },
    footer: { background: "transparent" },
    socialButtonsIconButton: { minHeight: "2.75rem", background: "rgba(255,255,255,0.07)" },
    formFieldInput: { minHeight: "2.75rem", "&::placeholder": { color: "#64748b" } },
    footerActionLink: { color: "#7dd3fc" },
    formButtonPrimary: { minHeight: "2.75rem", fontSize: "0.95rem" },
  },
} as const;

export default function ClerkAuth({ mode, fallback }: { mode: "sign-in" | "sign-up"; fallback: ReactNode }) {
  const params = useSearchParams();
  // The second step of two-factor sign in happens in the site's own form.
  if (mode === "sign-in" && params.get("2fa")) return fallback;
  const query = params.toString() ? `?${params}` : "";
  const name = params.get("username");

  return (
    <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!} appearance={APPEARANCE}>
      <main className="home-bright relative flex min-h-[100svh] flex-col items-center justify-center overflow-x-clip px-5 py-10">
        <div aria-hidden className="pointer-events-none fixed inset-0">
          <Grainient colors={["#0b1437", "#1e3a8a", "#1d4ed8", "#2563eb", "#38bdf8"]} speed={0.5} />
          <div className="absolute inset-0 bg-[#060c28]/60" />
        </div>

        <div className="hero-in relative z-10 flex w-full max-w-sm flex-col items-center">
          <Link href="/" className="text-2xl text-white">AuraBio<span className="text-[#7dd3fc]">.app</span></Link>
          {mode === "sign-up" && name && <p className="mt-3 text-sm break-all text-[#bae6fd]">Claiming aurabio.app/{name}</p>}
          <div className="mt-6 flex min-h-[20rem] w-full flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#0b1437]/80 px-5 py-4 backdrop-blur-xl sm:px-7">
            <Exchange>
              {mode === "sign-in" ? (
                <SignIn routing="hash" signUpUrl="/register" forceRedirectUrl={`/signin${query}`} signUpForceRedirectUrl={`/register${query}`} />
              ) : (
                <SignUp routing="hash" signInUrl="/signin" forceRedirectUrl={`/register${query}`} signInForceRedirectUrl={`/signin${query}`} />
              )}
            </Exchange>
          </div>
        </div>
      </main>
    </ClerkProvider>
  );
}
