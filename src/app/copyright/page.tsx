import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LegalLayout, { LegalSection } from "@/components/legal/LegalLayout";
import { isAuthenticated } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Copyright Policy",
  description: "How to report copyright infringement on AuraBio.",
  alternates: {
    canonical: "/copyright",
  },
};

export default async function CopyrightPage() {
  const auth = await isAuthenticated();
  return (
    <>
      <Navbar isAuthenticated={auth} />
      <LegalLayout
        eyebrow="Legal"
        title="Copyright Policy"
        updated="December 22, 2026"
        intro="AuraBio respects creators. This policy explains how to report content that infringes your rights and how we respond."
      >
        <LegalSection heading="1. Ownership">
          <p>
            You keep ownership of your content. Upload only work that you created or have permission to use.
          </p>
        </LegalSection>

        <LegalSection heading="2. Sending a report">
          <p>
            Email support@aurabio.app with COPYRIGHT in the subject line. Include a description of your work, the address of the infringing page or file, your contact details, a statement that you believe in good faith the use is not authorized, and a statement that your report is accurate.
          </p>
        </LegalSection>

        <LegalSection heading="3. Our response">
          <p>
            We remove or restrict content named in a valid report and notify the account holder. Accounts that repeatedly infringe are closed. We may reject abusive reports.
          </p>
        </LegalSection>

        <LegalSection heading="4. Counter notices">
          <p>
            If you think your content was removed by mistake, reply to our notice and explain why you have the right to use it. We will review it and restore the content where appropriate.
          </p>
        </LegalSection>

        <LegalSection heading="5. Badges and brand assets">
          <p>
            Custom badges must be original. Badges that copy official AuraBio marks or another party&apos;s work are removed.
          </p>
        </LegalSection>
      </LegalLayout>
      <Footer />
    </>
  );
}
