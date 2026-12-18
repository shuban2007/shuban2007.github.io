"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie, Trash2, RefreshCw, CheckCircle2 } from "lucide-react";
import { PROFILE } from "@/lib/portfolio-data";
import ArcadeSubpageShell from "@/components/ArcadeSubpageShell";

interface StorageEntry {
  key: string;
  purpose: string;
  defaultVal: string;
  currentVal: string;
}

const STORAGE_SCHEMA = [
  {
    key: "shuban_os_lcd",
    purpose: "Remembers your preferred CRT/LCD scanline & glitch display mode (glitch, low, or clean).",
    defaultVal: "glitch",
  },
  {
    key: "shuban_os_sound_muted",
    purpose: "Saves whether SHUBAN_OS master audio output is muted or unmuted.",
    defaultVal: "false",
  },
  {
    key: "shuban_os_game_muted",
    purpose: "Saves whether in-game PIXEL_PLANE.EXE audio is muted independently without muting OS background music.",
    defaultVal: "false",
  },
  {
    key: "shuban_os_bgm_vol",
    purpose: "Stores your background music deck volume percentage (25% subtle default so roadmaps stay legible).",
    defaultVal: "25",
  },
  {
    key: "shuban_os_sfx_vol",
    purpose: "Stores your UI button click and mini-game sound effects volume percentage.",
    defaultVal: "50",
  },
  {
    key: "shuban_os_track",
    purpose: "Remembers your selected Core or Seasonal Music Player track (Default BGM, Techno, Beach, Summer, Winter, Rain).",
    defaultVal: "default",
  },
  {
    key: "shuban_os_time_fmt",
    purpose: "Saves whether the taskbar clock & calendar display 12-hour or 24-hour time.",
    defaultVal: "24h",
  },
  {
    key: "pixel_plane_highscore",
    purpose: "Stores your local high score achieved in PIXEL_PLANE.EXE (3-stage arcade shooter) on this device only.",
    defaultVal: "0",
  },
];

export default function CookieSubpageContent() {
  const [entries, setEntries] = useState<StorageEntry[]>([]);
  const [clearedBanner, setClearedBanner] = useState(false);

  const inspectStorage = () => {
    try {
      const next = STORAGE_SCHEMA.map((item) => ({
        ...item,
        currentVal: window.localStorage.getItem(item.key) ?? "(not set, using default)",
      }));
      setEntries(next);
    } catch {
      setEntries(
        STORAGE_SCHEMA.map((item) => ({
          ...item,
          currentVal: "(storage unavailable)",
        }))
      );
    }
  };

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      inspectStorage();
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const clearLocalPreferences = () => {
    try {
      STORAGE_SCHEMA.forEach((item) => window.localStorage.removeItem(item.key));
      setClearedBanner(true);
      inspectStorage();
      window.setTimeout(() => setClearedBanner(false), 3000);
    } catch {
      // ignore
    }
  };

  return (
    <ArcadeSubpageShell
      windowTitle="COOKIE_POLICY.TXT — Cookies & Browser Storage Registry"
      activeRoute="/cookie-policy"
    >
      <div className="space-y-6">
        <header className="border-b border-[#25404a] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-cyan">
              C:\SHUBAN_OS\DOCS\COOKIES.TXT
            </p>
            <h1 className="font-display font-bold text-2xl text-amber flex items-center gap-2 mt-0.5">
              <Cookie size={22} /> Cookie &amp; Local Storage Policy
            </h1>
            <p className="font-mono text-xs text-putty/80 mt-1">
              Updated {PROFILE.copyrightYear} · Strict Zero-Ad-Cookie Architecture
            </p>
          </div>
          <Link href="/privacy-policy" className="os-btn px-3 py-1.5 text-xs font-ui font-bold self-start">
            Privacy Policy
          </Link>
        </header>

        <section className="p-4 bg-[#10232a] border border-[#26424d] space-y-2.5">
          <h2 className="font-display font-bold text-sm uppercase tracking-wider text-amber">
            1. HTTP Cookies Used
          </h2>
          <p className="font-ui text-xs sm:text-[13px] leading-relaxed text-putty">
            <strong className="text-putty-light">None.</strong> SHUBAN_OS does not set advertising cookies, cross-site tracking cookies, Google Analytics identifiers, or session fingerprinting tokens.
          </p>
        </section>

        <section className="p-4 bg-[#10232a] border border-[#26424d] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-sm uppercase tracking-wider text-amber">
              2. Strictly Functional Browser localStorage Keys
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={inspectStorage}
                className="os-btn px-2.5 py-1 text-[11px] font-ui font-semibold flex items-center gap-1"
              >
                <RefreshCw size={11} /> Refresh
              </button>
              <button
                type="button"
                onClick={clearLocalPreferences}
                className="os-btn px-2.5 py-1 text-[11px] font-ui font-bold flex items-center gap-1 text-[#991b1b]"
              >
                <Trash2 size={11} /> Reset All Keys
              </button>
            </div>
          </div>

          <p className="font-ui text-xs text-putty/90">
            Instead of server cookies, only these strictly functional client-side keys are saved in your browser&apos;s localStorage so the retro console remembers your audio, clock, and arcade preferences locally:
          </p>

          {clearedBanner && (
            <div className="p-2.5 bg-[#0f2b22] border border-emerald text-emerald font-mono text-xs flex items-center gap-2">
              <CheckCircle2 size={14} /> All local SHUBAN_OS keys have been cleared from your browser.
            </div>
          )}

          <div className="space-y-2">
            {entries.map((entry) => (
              <div
                key={entry.key}
                className="p-3 bg-[#0b181d] border border-[#243e49] space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <code className="font-mono text-xs font-bold text-amber">
                    {entry.key}
                  </code>
                  <span className="font-mono text-xs text-cyan">
                    Current: {entry.currentVal}
                  </span>
                </div>
                <p className="font-ui text-xs text-putty/90 leading-snug">
                  {entry.purpose}
                </p>
                <p className="font-mono text-xs text-putty/70">
                  Default value: {entry.defaultVal} · Never transmitted off your device
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="pt-2 border-t border-[#25404a] flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-putty/75">
          <span>Contact: {PROFILE.contact.email}</span>
          <span>© {PROFILE.copyrightYear} {PROFILE.name}</span>
        </footer>
      </div>
    </ArcadeSubpageShell>
  );
}
