import JsonLd from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { breadcrumbs, ORGANIZATION, pageMeta } from "@/lib/seo";
import Link from "next/link";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SetupTutorial from "@/components/SetupTutorial";
import BrightBackground from "@/components/home/BrightBackground";
import LiveScreens from "@/components/LiveScreens";
import { isAuthenticated } from "@/lib/auth/session";
import downloads from "@/lib/downloads.json";

export const metadata = pageMeta("/download", "Show the game or app you have open on your bio", "A free Windows app and browser extension that show the game, app, song or video you have open on your AuraBio page.");

const kb = (bytes: number) => `${Math.ceil(bytes / 1024)} KB`;
const BUTTON = "press inline-flex min-h-12 items-center justify-center rounded-full px-7 text-[0.9375rem] font-medium";

function Steps({ children }: { children: ReactNode }) {
  return <ol className="mt-8 flex list-decimal flex-col gap-5 pl-6 text-[1rem] leading-relaxed text-white/85 marker:text-[#7dd3fc]">{children}</ol>;
}

function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-b border-white/15 py-5">
      <summary className="cursor-pointer text-[1.0625rem] text-white marker:text-[#7dd3fc]">{title}</summary>
      <div className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-white/80">{children}</div>
    </details>
  );
}

const H2 = "text-balance text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl";

export default async function DownloadPage() {
  const auth = await isAuthenticated();
  return (
    <div className="home-bright relative min-h-screen overflow-x-clip text-white">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          breadcrumbs(["Download", "/download"]),
          {
            "@type": "SoftwareApplication", name: "AuraBio for Windows", operatingSystem: "Windows 10, Windows 11", applicationCategory: "UtilitiesApplication",
            description: "Shows the game, app or song you have open on your AuraBio page.", url: `${SITE_CONFIG.url}/download`, downloadUrl: `${SITE_CONFIG.url}/downloads/AuraBio.exe`,
            image: `${SITE_CONFIG.url}/showcase/windows-app.png`, fileSize: kb(downloads.windows.bytes), offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: ORGANIZATION,
          },
        ],
      }} />
      <BrightBackground />
      <Navbar isAuthenticated={auth} />

      <section className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 pb-16 pt-32 sm:px-6 lg:min-h-[88svh] lg:grid-cols-[1fr_1.3fr] lg:gap-12 lg:pt-28">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <h1 className="hero-in text-balance text-[clamp(2.75rem,5.6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.035em]">Show what you&apos;re doing, live.</h1>
          <p className="hero-in mt-5 max-w-md text-balance text-lg leading-relaxed text-white/90 [animation-delay:80ms]">Open a game and your page says so. You pick what it may show.</p>
          <div className="hero-in mt-9 flex w-full max-w-sm flex-col gap-3 [animation-delay:160ms] sm:max-w-none sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
            <a href="/downloads/AuraBio.exe" download className={`${BUTTON} bg-white text-[#0b1437] hover:bg-[#e0f2fe]`}>Download for Windows</a>
            <a href="/downloads/aurabio-extension.zip" download className={`${BUTTON} border border-white/40 hover:bg-white/10`}>Browser extension</a>
          </div>
          <p className="hero-in mt-4 text-[0.9375rem] text-white/85 [animation-delay:220ms]">Free. {kb(downloads.windows.bytes)}, for Windows 10 and 11.</p>
        </div>
        <LiveScreens />
      </section>

      <main className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-6">
        <section className="mx-auto max-w-5xl pb-16">
          <h2 className={`${H2} mb-6 text-center`}>Watch how to set it up</h2>
          <SetupTutorial />
        </section>

        <section id="windows" className="scroll-mt-28 border-t border-white/15 py-14">
          <h2 className={H2}>Set up the Windows app</h2>
          <Steps>
            <li><a href="/downloads/AuraBio.exe" download className="text-[#7dd3fc] underline underline-offset-4">Download AuraBio.exe</a> and open it.</li>
            <li>Windows may say it protected your PC, because the app is new and not signed yet. If you downloaded it from this page, choose <b>More info</b>, then <b>Run anyway</b>.</li>
            <li>Press <b>Connect to AuraBio</b>. Your browser opens. Sign in if it asks.</li>
            <li>Check that both show the same code, then press <b>Yes, connect</b>.</li>
            <li>Open your page. The card changes within half a minute.</li>
          </Steps>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-[#0b1437]/40 p-5">
              <h3 className="font-medium text-white">It keeps running</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/80">Close the window and AuraBio stays near the clock and keeps your page up to date. It also starts with Windows. You can switch that off in its settings.</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-[#0b1437]/40 p-5">
              <h3 className="font-medium text-white">Your page, from the app</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/80">See today&apos;s views, your total views and likes, and open your links, music, look or templates with one click.</p>
            </div>
          </div>
        </section>

        <section id="browser" className="scroll-mt-28 border-t border-white/15 py-14">
          <h2 className={H2}>Set up the browser extension</h2>
          <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-white/85">
            It adds the title of the video or song. It works with YouTube, YouTube Music, Spotify, SoundCloud, Twitch, Netflix, Prime Video and Crunchyroll, in Chrome, Edge, Brave and Opera.
          </p>
          <Steps>
            <li><a href="/downloads/aurabio-extension.zip" download className="text-[#7dd3fc] underline underline-offset-4">Download the extension</a> ({kb(downloads.extension.bytes)}). Right-click the file and choose <b>Extract All</b>. Keep the folder.</li>
            <li>Type <code className="rounded bg-black/30 px-1.5 py-0.5 text-[0.875rem]">chrome://extensions</code> in the address bar. In Edge, type <code className="rounded bg-black/30 px-1.5 py-0.5 text-[0.875rem]">edge://extensions</code>.</li>
            <li>Switch on <b>Developer mode</b>. It is needed because the extension is not in the Chrome Web Store yet.</li>
            <li>Press <b>Load unpacked</b> and choose the <b>aurabio-extension</b> folder that has the files in it.</li>
            <li>Open the extension from the puzzle icon, press <b>Connect to AuraBio</b> and say yes.</li>
          </Steps>
        </section>

        <section id="privacy" className="scroll-mt-28 border-t border-white/15 py-14">
          <h2 className={H2}>What it sends, and what it never does</h2>
          <div className="mt-8 grid gap-10 text-[1rem] leading-relaxed text-white/85 md:grid-cols-2">
            <div>
              <h3 className="text-lg font-medium text-white">Sends</h3>
              <ul className="mt-3 flex flex-col gap-2.5">
                <li>The name of the app or game in front</li>
                <li>Your Spotify song</li>
                <li>The title of a video or song that plays on the sites above</li>
                <li>The project name in VS Code or Cursor, only if you switch it on</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-medium text-white">Never</h3>
              <ul className="mt-3 flex flex-col gap-2.5">
                <li>Takes screenshots or reads your keys</li>
                <li>Sends other window titles, files, messages or web addresses</li>
                <li>Shows an app it does not know, until you switch it on</li>
                <li>Runs in private browser windows</li>
              </ul>
            </div>
          </div>
          <p className="mt-10 max-w-2xl text-[0.9375rem] leading-relaxed text-white/80">Anyone who opens your page can see your activity. We keep only the latest one, with no history. Press Pause to hide it at once, or remove the device in your <Link href="/dashboard/activity" className="text-[#7dd3fc] underline underline-offset-4">dashboard</Link>.</p>
        </section>

        <section id="help" className="scroll-mt-28 border-t border-white/15 pb-16 pt-14">
          <h2 className={H2}>If something is wrong</h2>
          <div className="mt-6 border-t border-white/15">
            <Question title="My page says I am away">You are away after five minutes without mouse or keyboard. Check too that the app is not paused, and that the switch for the app you use is on.</Question>
            <Question title="A game or app is missing">Open it once with AuraBio running. It then appears under Apps, where you can switch it on. Steam and Epic games show by themselves.</Question>
            <Question title="The code in my browser is different">Press Cancel in both places and connect again. Never say yes to a code that you did not start yourself.</Question>
            <Question title="How do I remove it?">Switch off Start with Windows, press Disconnect this PC, then right-click the icon near the clock, choose Quit and delete the file. For the extension, press Disconnect, then remove it on the extensions page.</Question>
            <Question title="How do I check that my download is genuine?">
              In PowerShell, run <code className="rounded bg-black/30 px-1.5 py-0.5 text-[0.8125rem]">Get-FileHash AuraBio.exe</code> in the download folder. The result must be this:
              <code className="mt-2 block break-all rounded-lg bg-black/30 p-3 text-[0.8125rem]">{downloads.windows.sha256.toUpperCase()}</code>
            </Question>
            <Question title="Who made the Minecraft picture?"><a href="https://commons.wikimedia.org/wiki/File:Minecraft_-_Taiga.jpg" target="_blank" rel="noreferrer" className="underline underline-offset-4">Minecraft - Taiga</a> by Xbox México, cropped, under <a href="https://creativecommons.org/licenses/by/3.0" target="_blank" rel="noreferrer" className="underline underline-offset-4">CC BY 3.0</a>. AuraBio is not part of Minecraft, Mojang or Microsoft.</Question>
            <Question title="Is there a Mac, Linux or phone app?">Not yet. The browser extension works on Mac and Linux.</Question>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
