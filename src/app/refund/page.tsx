import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LegalLayout, { LegalSection } from "@/components/legal/LegalLayout";
import { isAuthenticated } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "When AuraBio purchases can be refunded.",
  alternates: {
    canonical: "/refund",
  },
};

export default async function RefundPage() {
  const auth = await isAuthenticated();
  return (
    <>
      <Navbar isAuthenticated={auth} />
      <LegalLayout
        eyebrow="Legal"
        title="Refund Policy"
        updated="December 22, 2026"
        intro="All AuraBio purchases are one-time payments. This policy explains when we return money."
      >
        <LegalSection heading="1. General rule">
          <p>
            Purchases are final. We do not refund a change of mind, unused features or partial use. Please check what is included before you buy.
          </p>
        </LegalSection>

        <LegalSection heading="2. Exceptions">
          <p>
            We will refund or credit you if you were charged the wrong amount, charged more than once for the same item, or did not receive the feature you paid for.
          </p>
        </LegalSection>

        <LegalSection heading="3. How to ask">
          <p>
            Email support@aurabio.app with REFUND in the subject line. Include your account email, the date and amount of the charge and a short description of the problem. We will reply with our decision.
          </p>
        </LegalSection>

        <LegalSection heading="4. Payment disputes">
          <p>
            Please contact us before disputing a charge with your bank. If a valid charge is disputed, we may suspend the account and the purchased features until the dispute is resolved.
          </p>
        </LegalSection>
      </LegalLayout>
      <Footer />
    </>
  );
}
