"use client";

import React from "react";

export type LcdMode = "glitch" | "low" | "clean";

interface RetroLcdOverlayProps {
  mode: LcdMode;
  positioning?: "absolute" | "fixed";
  className?: string;
}

/**
 * Animated retro LCD/CRT display overlay featuring fine phosphor subpixel grille,
 * a slow continuous V-sync rolling bar across the full screen height, and independent
 * wandering horizontal sync-tear bands.
 */
export default function RetroLcdOverlay({
  mode,
  positioning = "absolute",
  className = "inset-[16.8%_10.6%_5.0%_10.6%] z-[68]",
}: RetroLcdOverlayProps) {
  if (mode === "clean") return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${positioning} overflow-hidden ${className}`}
    >
      {/* Fine LCD/CRT scanline lattice with subtle horizontal sync micro-pulse */}
      <div
        className={`absolute inset-0 crt-scanlines lcd-hhold-pulse ${
          mode === "glitch" ? "opacity-75" : "opacity-35"
        }`}
      />

      {/* Slow continuous vertical sync rolling refresh bar sweeping full CRT height */}
      <div
        className={`absolute left-0 right-0 h-[16%] lcd-vsync-roll ${
          mode === "glitch" ? "opacity-90" : "opacity-45"
        }`}
      />

      {/* Dual slowly wandering chromatic horizontal tear bands in glitch mode */}
      {mode === "glitch" && (
        <>
          <div className="absolute left-0 right-0 h-[4px] lcd-tear-a" />
          <div className="absolute left-0 right-0 h-[2px] lcd-tear-b" />
        </>
      )}

      {/* Subtle peripheral glass vignette */}
      <div className="absolute inset-0 shadow-[inset_0_0_26px_rgba(0,0,0,0.42)]" />
    </div>
  );
}
