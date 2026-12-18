import type { Metadata } from "next";
import Link from "next/link";
import { Shield, ServerOff, Globe, Mail } from "lucide-react";
import { PROFILE, PROJECTS } from "@/lib/portfolio-data";
import ArcadeSubpageShell from "@/components/ArcadeSubpageShell";

export const metadata: Metadata = {
  title: "Privacy Policy — SHUBAN_OS | Shuban Shinde",
  description:
    "Privacy Policy for Shuban Shinde's interactive retro portfolio workstation (SHUBAN_OS): zero server databases, zero tracking analytics, and transparent external live-demo boundaries.",
};

export default function PrivacyPolicyPage() {
  return (
    <ArcadeSubpageShell
      windowTitle="PRIVACY_POLICY.TXT — Data Handling & Security Notice"
      activeRoute="/privacy-policy"
    >
      <div className="space-y-6">
        <header className="border-b border-[#25404a] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-cyan">
              C:\SHUBAN_OS\DOCS\PRIVACY.TXT
            </p>
            <h1 className="font-display font-bold text-2xl text-amber flex items-center gap-2 mt-0.5">
              <Shield size={22} /> Privacy Policy
            </h1>
            <p className="font-mono text-xs text-putty/80 mt-1">
              Last Updated: {PROFILE.copyrightYear} · Applies to SHUBAN_OS ({PROFILE.contact.portfolioUrl})
            </p>
          </div>
          <Link href="/cookie-policy" className="os-btn px-3 py-1.5 text-xs font-ui font-bold self-start">
            View Cookie Policy
          </Link>
        </header>

        {/* Core Architecture Guarantee */}
        <section className="p-4 bg-[#10232a] border border-[#26424d] space-y-2.5">
          <h2 className="font-display font-bold text-sm uppercase tracking-wider text-amber flex items-center gap-2">
            <ServerOff size={16} className="text-cyan" /> 1. Zero Personal Data Collection
          </h2>
          <p className="font-ui text-xs sm:text-[13px] leading-relaxed text-putty max-w-[58ch] text-pretty">
            This portfolio website is a purely client-side static workstation operated by {PROFILE.name}. It has no user registration system, runs no third-party advertising trackers, sets no behavioral analytics pixels, and stores no visitor personal data on any backend&nbsp;database.
          </p>
          <ul className="space-y-1.5 pt-1 font-ui text-xs text-putty/90">
            <li className="flex gap-2">
              <span className="text-cyan">&gt;</span>
              <span>The interactive Dev Roadmap (DEV_ROADMAP.EXE) and retro mini-game (PIXEL_PLANE.EXE) run 100% locally in browser memory.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-cyan">&gt;</span>
              <span>Synthesized retro audio effects are generated locally on-device using Web Audio API oscillators with zero microphone access or network uploads.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-cyan">&gt;</span>
              <span>Interface preferences (LCD mode, BGM/SFX volume sliders, selected music track, 12h/24h time format, and PIXEL_PLANE.EXE high score) stay strictly in your browser&apos;s localStorage. Browser geolocation (if granted) is used solely on-device to fetch live Open-Meteo weather and never stored on our servers.</span>
            </li>
          </ul>
        </section>

        {/* External Live Demo Frames */}
        <section className="p-4 bg-[#10232a] border border-[#26424d] space-y-3">
          <h2 className="font-display font-bold text-sm uppercase tracking-wider text-amber flex items-center gap-2">
            <Globe size={16} className="text-cyan" /> 2. Embedded Live Demos &amp; External Links
          </h2>
          <p className="font-ui text-xs sm:text-[13px] leading-relaxed text-putty max-w-[68ch] text-pretty">
            When you open a project&apos;s interactive demo window or follow external repository links, your browser connects directly to the respective hosted application or GitHub origin listed below. Standard hosting HTTP request headers are governed by those destination platforms:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PROJECTS.map((proj) => (
              <div
                key={proj.id}
                className="px-3 py-2 bg-[#0b181d] border border-[#243e49] flex items-center justify-between gap-2"
              >
                <span className="font-display font-bold text-xs text-putty-light truncate">
                  {proj.name}
                </span>
                <a
                  href={proj.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] text-cyan hover:underline truncate"
                >
                  {new URL(proj.liveUrl).hostname}
                </a>
              </div>
            ))}
          </div>
          <p className="font-ui text-xs text-putty/85 leading-relaxed">
            Note: Client-first tools like ConCom and Data Peel process files locally inside your browser via WebAssembly (FFmpeg / 7z-wasm / Canvas API) without uploading files to a backend server.
          </p>
        </section>

        {/* Direct Email Communications */}
        <section className="p-4 bg-[#10232a] border border-[#26424d] space-y-2.5">
          <h2 className="font-display font-bold text-sm uppercase tracking-wider text-amber flex items-center gap-2">
            <Mail size={16} className="text-cyan" /> 3. Direct Email &amp; Contact Inquiries
          </h2>
          <p className="font-ui text-xs sm:text-[13px] leading-relaxed text-putty max-w-[68ch] text-pretty">
            If you contact {PROFILE.name} voluntarily via email at{" "}
            <a
              href={`mailto:${PROFILE.contact.email}`}
              className="text-cyan font-mono hover:underline"
            >
              {PROFILE.contact.email}
            </a>
            , your message and email address are used solely to respond to your inquiry and are never sold, rented, or shared with third-party marketers.
          </p>
        </section>

        <footer className="pt-2 border-t border-[#25404a] flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-putty/75">
          <span>Questions? Contact {PROFILE.contact.email}</span>
          <span>© {PROFILE.copyrightYear} {PROFILE.name}</span>
        </footer>
      </div>
    </ArcadeSubpageShell>
  );
}
