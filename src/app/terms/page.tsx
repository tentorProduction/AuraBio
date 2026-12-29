import { pageMeta } from "@/lib/seo";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LegalLayout, { LegalSection } from "@/components/legal/LegalLayout";
import { isAuthenticated } from "@/lib/auth/session";

export const metadata = pageMeta("/terms", "Terms of Service", "The rules for using AuraBio: your account, your content, what is not allowed, plans, payments and how to stop.");

export default async function TermsPage() {
  const auth = await isAuthenticated();
  return (
    <>
      <Navbar isAuthenticated={auth} />
      <LegalLayout
        eyebrow="Legal"
        title="Terms of Service"
        updated="December 22, 2026"
        intro="These terms are an agreement between you and AuraBio. By creating an account or using aurabio.app, you agree to them."
      >
        <LegalSection heading="1. The service">
          <p>
            AuraBio lets you publish a personal page with links, media and widgets. A public page can be viewed by anyone, so share only what you want others to see.
          </p>
          <p>
            We may update these terms. The updated version applies from its publication date, and continued use of the service means you accept it.
          </p>
        </LegalSection>

        <LegalSection heading="2. Your account">
          <p>
            You are responsible for your account and for keeping your sign-in methods secure. Do not share or sell access to it. If you suspect unauthorized use, contact support@aurabio.app promptly.
          </p>
          <p>
            Usernames are assigned in the order they are claimed. We may reclaim a username that is misleading, offensive, unlawful, impersonates someone or appears to be an official AuraBio account.
          </p>
        </LegalSection>

        <LegalSection heading="3. Your content">
          <p>
            You keep ownership of everything you upload. You give us permission to store and display it only as needed to run the service.
          </p>
          <p>
            You confirm that you have the right to use every link, file, track and image you add to your page.
          </p>
        </LegalSection>

        <LegalSection heading="4. Acceptable use">
          <p>
            You may not post unlawful content, content that infringes the rights of others, harassment or hate, any sexual content involving minors, scams, impersonation, spam or malicious software.
          </p>
          <p>
            You may not bypass security measures or rate limits, access other people&apos;s private data, or automate access without our written permission. We may warn, restrict or remove accounts and content that break these rules.
          </p>
        </LegalSection>

        <LegalSection heading="5. Plans and payments">
          <p>
            The free plan includes a username and page, 1 background, 1 track, 3 widgets and the core customization features.
          </p>
          <p>
            Premium is a one-time payment of $4.49. It raises the limits to 5 backgrounds, 10 tracks and 10 widgets and adds all effects, 4 aliases instead of 1 for each Alias Token, browser tab settings and the Premium badge. It also removes the AuraBio link from your page. Badges, badge slots, additional aliases and Image Host storage are sold separately. No purchase renews automatically.
          </p>
          <p>
            Prices are shown before tax. Taxes and processing fees are added at checkout where they apply. Refunds are covered by our Refund Policy.
          </p>
        </LegalSection>

        <LegalSection heading="6. Uploads">
          <p>
            Image Host is meant for content you share personally. It may not be used as a content delivery network for applications, as automated storage or for bulk hotlinking.
          </p>
          <p>
            Tracks may be MP3, M4A, OGG, FLAC or WAV files up to 15 MB. Pictures are made smaller before they are stored. Background GIFs may be up to 10 MB, or up to 24 MB on Premium. Videos cannot be uploaded.
          </p>
        </LegalSection>

        <LegalSection heading="7. Third-party services">
          <p>
            Connecting Discord or another service is optional, and that service&apos;s own terms apply to it. We are not responsible for websites that pages link to.
          </p>
        </LegalSection>

        <LegalSection heading="8. Ending use">
          <p>
            You may delete your account at any time. We may suspend or remove an account for breaking these terms, fraud, unpaid charges or legal reasons.
          </p>
        </LegalSection>

        <LegalSection heading="9. Contact">
          <p>
            Questions and legal notices can be sent to support@aurabio.app. Please put LEGAL in the subject line for legal matters.
          </p>
        </LegalSection>
      </LegalLayout>
      <Footer />
    </>
  );
}
