import SiteStatusProvider from "@/components/SiteStatusProvider";
import { getAdmin } from "@/lib/auth/admin";
import { siteStatus } from "@/lib/server/site-status";

/** Lets an admin try the checkout while payments are still in test mode. */
export default async function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return <SiteStatusProvider status={siteStatus(Boolean(await getAdmin()))}>{children}</SiteStatusProvider>;
}
