"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, Cpu, Volume2 } from "lucide-react";
import { assetUrl } from "@/lib/asset-path";

export const BOOT_DURATION_MS = 6000;

interface BootScreenOverlayProps {
  elapsedMs: number;
  audioBlocked?: boolean;
  onUnlockAudio?: () => void;
  className?: string;
}

const POST_CHECKS = [
  {
    atMs: 800,
    label: "Loading kernel audio buses & non-overlap channels",
    target: "AUDIO_SYS",
  },
  {
    atMs: 1450,
    label: "Verifying builder profile & VISTA 2026 credential",
    target: "SHUBAN_SHINDE",
  },
  {
    atMs: 2150,
    label: "Mounting local zero-upload WASM codecs & 3D sandbox",
    target: "CONCOM / ASTRA",
  },
  {
    atMs: 2850,
    label: "Indexing interactive 2024–2026 journey track",
    target: "DEV_ROADMAP.EXE",
  },
  {
    atMs: 3550,
    label: "Staging 3-stage pixel plane & seasonal soundtrack",
    target: "PIXEL_PLANE / BGM",
  },
  {
    atMs: 4250,
    label: "Attaching OS_Wallpaper & live telemetry tray",
    target: "SHUBAN_OS 2.6",
  },
] as const;

export default function BootScreenOverlay({
  elapsedMs,
  audioBlocked = false,
  onUnlockAudio,
  className = "",
}: BootScreenOverlayProps) {
  const clampedMs = Math.max(0, Math.min(BOOT_DURATION_MS, elapsedMs));
  const progressPct = Math.round((clampedMs / BOOT_DURATION_MS) * 100);
  const secondsLeft = Math.max(0, (BOOT_DURATION_MS - clampedMs) / 1000).toFixed(1);
  const elapsedSec = (clampedMs / 1000).toFixed(1);
  const isSystemReady = clampedMs >= 5000;
  const isFadingOut = clampedMs >= 5750;
  const fadeOpacity = isFadingOut
    ? Math.max(0, 1 - (clampedMs - 5750) / (BOOT_DURATION_MS - 5750))
    : 1;

  const totalSegments = 24;
  const litSegments = Math.min(
    totalSegments,
    Math.floor((clampedMs / BOOT_DURATION_MS) * totalSegments)
  );

  return (
    <motion.section
      aria-label="SHUBAN_OS 6-Second System Boot Sequence"
      data-region="boot-screen"
      onClick={onUnlockAudio}
      initial={{ opacity: 1 }}
      animate={{ opacity: fadeOpacity }}
      transition={{ duration: 0.12, ease: "linear" }}
      className={`bg-[#000000] text-putty-light flex flex-col justify-between p-3 sm:p-5 md:p-7 overflow-hidden select-none ${className}`}
    >
      {/* CRT Phosphor Power-On Aperture Expansion */}
      <motion.div
        initial={{ scaleX: 0.14, scaleY: 0.03, opacity: 0.45 }}
        animate={{ scaleX: 1, scaleY: 1, opacity: 1 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="w-full h-full max-w-[820px] mx-auto flex flex-col justify-between gap-2.5 sm:gap-4 border border-[#1a333c] bg-[#040a0d] p-3.5 sm:p-5 overflow-hidden"
      >
        {/* Top BIOS Header (No Skip button — authentic retro OS cold startup) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#193038] pb-2.5 sm:pb-3.5 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#0b1b21] border border-cyan/70 flex items-center justify-center shrink-0 p-1">
              <img
                src={assetUrl("/logo.png")}
                alt="SHUBAN_OS logo"
                className="w-full h-full object-contain [image-rendering:pixelated]"
              />
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="font-display font-bold text-xs sm:text-base tracking-wide text-amber leading-tight uppercase truncate">
                SHUBAN BIOS v2.6 // PHOSPHOR WORKSTATION
              </p>
              <p className="font-mono text-[12px] text-cyan leading-snug truncate">
                COLD BOOT POST · LOCAL PRIVACY · TCET AI &amp; DS
              </p>
            </div>
          </div>

          <div className="px-2.5 py-1 bg-[#08151a] border border-amber/50 font-mono text-[11px] text-amber uppercase shrink-0">
            INIT // 6.0S
          </div>
        </div>

        {/* Hardware & Environment Spec Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-2 font-mono text-[12px] shrink-0">
          <div className="px-2.5 py-1 bg-[#081418] border border-[#19323c] flex items-center gap-2 text-putty-light">
            <Cpu size={13} className="text-amber shrink-0" />
            <span className="truncate">ARCH: CLIENT-FIRST OS</span>
          </div>
          <div className="px-2.5 py-1 bg-[#081418] border border-[#19323c] text-cyan truncate">
            DISPLAY: AUTO-FIT CRT PORT
          </div>
          <div className="px-2.5 py-1 bg-[#081418] border border-[#19323c] text-emerald truncate">
            AUDIO: BGM 25% · SFX 50%
          </div>
        </div>

        {/* Sequential POST Diagnostic Log */}
        <div className="flex-1 min-h-0 flex flex-col justify-center space-y-1.5 sm:space-y-2 py-1 overflow-y-auto">
          {POST_CHECKS.map((item) => {
            const unlocked = clampedMs >= item.atMs;
            return (
              <div
                key={item.target}
                className={`px-2.5 py-1 sm:py-1.5 border flex items-center justify-between gap-2 font-mono text-[12px] transition-opacity duration-150 ${
                  unlocked
                    ? "opacity-100 bg-[#09161b] border-[#20404b] text-putty-light"
                    : "opacity-30 bg-[#050c0f] border-[#13262d] text-putty"
                }`}
              >
                <span className="truncate min-w-0">
                  <span className="text-cyan mr-1.5">&gt;</span>
                  {item.label}
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <span className="hidden sm:inline text-amber">{item.target}</span>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#0f2924] border border-emerald text-emerald text-[11px] font-bold">
                      <Check size={11} /> OK
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 bg-[#0c1a1f] border border-[#223d48] text-putty text-[11px]">
                      WAIT
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom Boot Progress Bar & Ready State */}
        <div className="border-t border-[#193038] pt-2.5 sm:pt-3.5 space-y-2 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px]">
            <span className={isSystemReady ? "text-emerald font-bold" : "text-amber"}>
              {isSystemReady
                ? "SYSTEM READY // MOUNTING SHUBAN_OS DESKTOP"
                : "LOADING OS MODULES & PHOSPHOR DESKTOP..."}
            </span>
            <span className="text-cyan tabular-nums">
              {elapsedSec}s / 6.0s ({progressPct}% · -{secondsLeft}s)
            </span>
          </div>

          {/* Segmented Retro Phosphor Progress Gauge */}
          <div
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="SHUBAN_OS boot progress"
            className="w-full p-1.5 bg-[#020709] border border-[#22414e] grid gap-1"
            style={{ gridTemplateColumns: `repeat(${totalSegments}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: totalSegments }).map((_, idx) => {
              const lit = idx < litSegments;
              const barColor = !lit
                ? "bg-[#0e1d23]"
                : idx >= totalSegments - 4
                ? "bg-amber"
                : idx >= totalSegments / 2
                ? "bg-cyan"
                : "bg-emerald";
              return <span key={idx} className={`h-2.5 ${barColor}`} />;
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-putty">
            <span className="inline-flex items-center gap-1.5 text-cyan">
              <Volume2 size={12} className="shrink-0" />
              {audioBlocked
                ? "Tap anywhere to unlock browser boot & music audio"
                : "Booting Retro Arcade Workstation 2.6..."}
            </span>
            <span className="text-putty-light">CLEAN DESKTOP · ALL APPS IN TASKBAR</span>
          </div>
        </div>
      </motion.div>
    </motion.section>
  );
}
