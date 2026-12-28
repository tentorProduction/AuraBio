import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LegalLayout, { LegalSection } from "@/components/legal/LegalLayout";
import { isAuthenticated } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How AuraBio collects, uses and protects your information.",
  alternates: {
    canonical: "/privacy",
  },
};

export default async function PrivacyPage() {
  const auth = await isAuthenticated();
  return (
    <>
      <Navbar isAuthenticated={auth} />
      <LegalLayout
        eyebrow="Legal"
        title="Privacy Policy"
        updated="December 28, 2026"
        intro="This policy explains what information AuraBio handles, why we need it and what you can do about it."
      >
        <LegalSection heading="1. Information we collect">
          <p>
            <strong>Account details:</strong> username, email address, a password hash or passkey credentials, and your Discord ID if you connect Discord.
          </p>
          <p>
            <strong>Page content:</strong> the name, bio, links, widgets, media, badges and settings you add.
          </p>
          <p>
            <strong>Activity:</strong> page views, likes, comments and totals by device type and country.
          </p>
          <p>
            <strong>Live activity (optional):</strong> if you connect the Windows app or browser extension, it sends the name of the app, game, song or video you chose to share. Your page shows it to anyone. We keep only the latest one, and it stops showing within five minutes of the last update.
          </p>
          <p>
            <strong>Messages:</strong> anything you send to our support address.
          </p>
        </LegalSection>

        <LegalSection heading="2. How we use it">
          <p>
            We use this information to run your account and page, show the leaderboard, secure sign-in, prevent abuse, understand which features are used, and send verification, password and billing emails. Where the law allows, we may send occasional product news, which you can unsubscribe from.
          </p>
        </LegalSection>

        <LegalSection heading="3. Cookies and local storage">
          <p>
            They keep you signed in, remember your preferences, count each visitor to a page only once and help prevent abuse. If you block essential cookies, sign-in and core features will not work.
          </p>
        </LegalSection>

        <LegalSection heading="4. Sharing">
          <p>
            We do not sell personal data. Payment providers receive the details needed to process a purchase. Services you connect share only what you approve. We may disclose information when the law requires it or to protect people and the service.
          </p>
        </LegalSection>

        <LegalSection heading="5. Public information">
          <p>
            Content on a public page, including your username and view counts, is visible to anyone and may appear on the leaderboard and in link previews.
          </p>
        </LegalSection>

        <LegalSection heading="6. Keeping and deleting data">
          <p>
            You can delete your account in Settings. Your account data and content are then removed from our active systems and cannot be recovered. Some logs and backups remain for a limited time for security and legal reasons.
          </p>
        </LegalSection>

        <LegalSection heading="7. Your choices">
          <p>
            You can edit or remove page content, disconnect Discord, remove live activity devices, change your password and manage passkeys from your dashboard. To request access to or a copy of your data, email support@aurabio.app.
          </p>
        </LegalSection>

        <LegalSection heading="8. Children">
          <p>
            AuraBio is not intended for children under 13. If you believe a child has created an account, contact us and we will remove it.
          </p>
        </LegalSection>

        <LegalSection heading="9. Contact">
          <p>
            Send privacy questions to support@aurabio.app with PRIVACY in the subject line.
          </p>
        </LegalSection>
      </LegalLayout>
      <Footer />
    </>
  );
}
