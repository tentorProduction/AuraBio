import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SharedBackground from "@/components/SharedBackground";
import { isAuthenticated } from "@/lib/auth/session";
import downloads from "@/lib/downloads.json";

export const metadata: Metadata = {
  title: "Download for Windows and your browser",
  description: "Show the app, game, song or video you have open on your AuraBio page. A small Windows app and a browser extension.",
  alternates: { canonical: "/download" },
};

const kb = (bytes: number) => `${Math.ceil(bytes / 1024)} KB`;
const BUTTON = "press inline-flex min-h-12 items-center justify-center rounded-full px-7 text-[15px] font-medium";

function Steps({ children }: { children: ReactNode }) {
  return <ol className="mt-8 flex list-decimal flex-col gap-5 pl-6 text-[16px] leading-relaxed text-white/85 marker:text-[#7dd3fc]">{children}</ol>;
}

function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-b border-white/15 py-5">
      <summary className="cursor-pointer text-[17px] text-white marker:text-[#7dd3fc]">{title}</summary>
      <div className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/80">{children}</div>
    </details>
  );
}

const H2 = "text-balance text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl";

export default async function DownloadPage() {
  const auth = await isAuthenticated();
  return (
    <div className="home-bright relative min-h-screen overflow-x-clip text-white">
      <SharedBackground />
      <Navbar isAuthenticated={auth} />

      <main className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-6">
        <section className="grid grid-cols-1 items-center gap-12 pb-24 pt-36 md:grid-cols-[1.1fr_0.9fr] md:pt-44">
          <div className="hero-in">
            <h1 className="text-balance text-[clamp(2.5rem,6.5vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.035em]">Show what you&apos;re doing, live.</h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/85">Your page shows the app, game, song or video you have open. You pick which ones.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/downloads/AuraBio.exe" download className={`${BUTTON} bg-white text-[#0b1437] hover:bg-[#e0f2fe]`}>Download for Windows</a>
              <a href="#browser" className={`${BUTTON} border border-white/30 hover:bg-white/10`}>Browser extension</a>
            </div>
            <p className="mt-4 text-sm text-white/75">Free. Windows 10 and 11, {kb(downloads.windows.bytes)}, nothing to install.</p>
          </div>
          <div className="hero-in [animation-delay:120ms] mx-auto w-full max-w-[22rem]">
            <Image src="/showcase/windows-app.png" alt="The AuraBio Windows app, with the activity it shows and a Pause button" width={394} height={591} priority unoptimized className="h-auto w-full rounded-2xl shadow-[0_40px_90px_-30px_rgb(2_6_23/0.9)] ring-1 ring-white/20" />
          </div>
        </section>

        <section id="windows" className="scroll-mt-28 border-t border-white/15 py-20">
          <h2 className={H2}>Set up the Windows app</h2>
          <Steps>
            <li><a href="/downloads/AuraBio.exe" download className="text-[#7dd3fc] underline underline-offset-4">Download AuraBio.exe</a> and open it.</li>
            <li>Windows may say it protected your PC, because the app is new and not signed yet. If you downloaded it from this page, choose <b>More info</b>, then <b>Run anyway</b>.</li>
            <li>Press <b>Connect to AuraBio</b>. Your browser opens. Sign in if it asks.</li>
            <li>Check that both show the same code, then press <b>Yes, connect</b>.</li>
            <li>Open your page. The card changes within half a minute.</li>
          </Steps>
          <p className="mt-8 max-w-2xl text-[15px] leading-relaxed text-white/80">Close the window and it keeps running near the clock. Switch on <b>Start with Windows</b> to never open it by hand.</p>
        </section>

        <section id="browser" className="scroll-mt-28 border-t border-white/15 py-20">
          <h2 className={H2}>Set up the browser extension</h2>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-white/85">
            It adds the title of the video or song. It works with YouTube, YouTube Music, Spotify, SoundCloud, Twitch, Netflix, Prime Video and Crunchyroll, in Chrome, Edge, Brave and Opera.
          </p>
          <Steps>
            <li><a href="/downloads/aurabio-extension.zip" download className="text-[#7dd3fc] underline underline-offset-4">Download the extension</a> ({kb(downloads.extension.bytes)}). Right-click the file and choose <b>Extract All</b>. Keep the folder.</li>
            <li>Type <code className="rounded bg-black/30 px-1.5 py-0.5 text-[14px]">chrome://extensions</code> in the address bar. In Edge, type <code className="rounded bg-black/30 px-1.5 py-0.5 text-[14px]">edge://extensions</code>.</li>
            <li>Switch on <b>Developer mode</b>. It is needed because the extension is not in the Chrome Web Store yet.</li>
            <li>Press <b>Load unpacked</b> and choose the <b>aurabio-extension</b> folder that has the files in it.</li>
            <li>Open the extension from the puzzle icon, press <b>Connect to AuraBio</b> and say yes.</li>
          </Steps>
        </section>

        <section id="privacy" className="scroll-mt-28 border-t border-white/15 py-20">
          <h2 className={H2}>What it sends, and what it never does</h2>
          <div className="mt-8 grid gap-10 text-[16px] leading-relaxed text-white/85 md:grid-cols-2">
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
          <p className="mt-10 max-w-2xl text-[15px] leading-relaxed text-white/80">Anyone who opens your page can see your activity. We keep only the latest one, with no history. Press Pause to hide it at once, or remove the device in your <Link href="/dashboard/activity" className="text-[#7dd3fc] underline underline-offset-4">dashboard</Link>.</p>
        </section>

        <section id="help" className="scroll-mt-28 border-t border-white/15 pb-28 pt-20">
          <h2 className={H2}>If something is wrong</h2>
          <div className="mt-6 border-t border-white/15">
            <Question title="My page says I am away">You are away after five minutes without mouse or keyboard. Check too that the app is not paused, and that the switch for the app you use is on.</Question>
            <Question title="A game or app is missing">Open it once with AuraBio running. It then appears under Apps, where you can switch it on. Steam and Epic games show by themselves.</Question>
            <Question title="The code in my browser is different">Press Cancel in both places and connect again. Never say yes to a code that you did not start yourself.</Question>
            <Question title="How do I remove it?">Switch off Start with Windows, press Disconnect this PC, then right-click the icon near the clock, choose Quit and delete the file. For the extension, press Disconnect, then remove it on the extensions page.</Question>
            <Question title="How do I check that my download is genuine?">
              In PowerShell, run <code className="rounded bg-black/30 px-1.5 py-0.5 text-[13px]">Get-FileHash AuraBio.exe</code> in the download folder. The result must be this:
              <code className="mt-2 block break-all rounded-lg bg-black/30 p-3 text-[13px]">{downloads.windows.sha256.toUpperCase()}</code>
            </Question>
            <Question title="Is there a Mac, Linux or phone app?">Not yet. The browser extension works on Mac and Linux.</Question>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
