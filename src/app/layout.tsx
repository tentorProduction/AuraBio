import type { Metadata } from "next";
import { Geist_Mono, Inter, Outfit } from "next/font/google";
import localFont from "next/font/local";
import "./tailwind.css";
import { Toaster } from "@/components/ui/toast";
import ConditionalBackground from "@/components/ConditionalBackground";
import JsonLd from "@/components/seo/JsonLd";
import ViewTracker from "@/components/profile/ProfileViewTracker";
import SiteStatusProvider from "@/components/SiteStatusProvider";
import { siteStatus } from "@/lib/server/site-status";
import { SITE_CONFIG } from "@/lib/config";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", preload: false });

// Main site font. The CSS variable keeps its old name because many components read it.
const comfortaa = Outfit({ subsets: ["latin"], variable: "--font-comfortaa", display: "swap" });

const caviarDreams = localFont({
  src: [{ path: "../../fonts/caviar-dreams.ttf", weight: "400", style: "normal" }],
  variable: "--font-caviar-dreams",
  display: "swap",
  preload: false,
});

const poppins = localFont({
  src: [
    { path: "../../fonts/Poppins-Light.ttf", weight: "300", style: "normal" },
    { path: "../../fonts/Poppins-Regular.ttf", weight: "400", style: "normal" },
    { path: "../../fonts/Poppins-Medium.ttf", weight: "500", style: "normal" },
    { path: "../../fonts/Poppins-SemiBold.ttf", weight: "600", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: SITE_CONFIG.name,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: SITE_CONFIG.name,
    images: [
      {
        url: "/showcase.jpg",
        width: 1200,
        height: 630,
        alt: "AuraBio - Your links, your look, one page",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: "/showcase.jpg",
        alt: "AuraBio - Your links, your look, one page",
      },
    ],
  },
};

const organization = {
  "@type": "Organization",
  "@id": `${SITE_CONFIG.url}/#organization`,
  name: SITE_CONFIG.name,
  url: SITE_CONFIG.url,
  description: SITE_CONFIG.description,
  email: "support@aurabio.app",
  logo: {
    "@type": "ImageObject",
    url: `${SITE_CONFIG.url}/Favicon.png`,
    width: 512,
    height: 512,
  },
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    organization,
    {
      "@type": "WebSite",
      "@id": `${SITE_CONFIG.url}/#website`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
      description: SITE_CONFIG.description,
      publisher: { "@id": `${SITE_CONFIG.url}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistMono.variable} ${poppins.variable} ${inter.variable} ${comfortaa.variable} ${caviarDreams.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){if(typeof Node!=="function")return;var r=Node.prototype.removeChild;Node.prototype.removeChild=function(c){if(c.parentNode!==this)return c;return r.apply(this,arguments)};var i=Node.prototype.insertBefore;Node.prototype.insertBefore=function(n,ref){if(ref&&ref.parentNode!==this)return n;return i.apply(this,arguments)}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#080808] text-white relative" style={{ fontFamily: "var(--font-comfortaa)" }}>
        <JsonLd data={siteJsonLd} />
        <ConditionalBackground />
        <Toaster />
        <ViewTracker />
        <div className="relative z-10 flex-1 flex flex-col">
          <SiteStatusProvider status={siteStatus()}>{children}</SiteStatusProvider>
        </div>
      </body>
    </html>
  );
}
