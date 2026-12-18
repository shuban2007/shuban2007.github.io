"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Plane } from "lucide-react";
import { PixelPlaneGame } from "@/lib/pixel-plane-game";
import {
  WindowMinimizeGlyph,
  WindowMaximizeGlyph,
  WindowCloseGlyph,
} from "@/components/OsIcons";

interface PixelPlaneWindowProps {
  isActive: boolean;
  isMaximized: boolean;
  zIndex: number;
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  style?: React.CSSProperties;
}

export default function PixelPlaneWindow({
  isActive,
  isMaximized,
  zIndex,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  style,
}: PixelPlaneWindowProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<ReturnType<typeof PixelPlaneGame.init> | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const game = PixelPlaneGame.init(el);
    instanceRef.current = game;
    return () => {
      game.destroy();
      instanceRef.current = null;
    };
  }, []);

  return (
    <motion.section
      aria-label="PIXEL_PLANE.EXE — 3-Stage Retro Arcade"
      data-region="win-pixel-plane"
      initial={{ opacity: 0, y: 6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      onMouseDown={onFocus}
      style={{
        zIndex,
        ...(isMaximized
          ? { left: "14%", top: "18.5%", width: "72%", height: "70%" }
          : style ?? { left: "36%", top: "19.2%", width: "26.5%", height: "69%" }),
      }}
      className="absolute os-bevel flex flex-col overflow-hidden text-ink"
    >
      {/* Window Title Bar */}
      <div
        className={`mx-[2px] mt-[2px] h-[23px] px-1.5 relative flex items-center justify-between select-none shrink-0 ${
          isActive ? "bg-[#343d48] text-[#ecf2ea]" : "bg-[#565b5f] text-[#f4f5f0]"
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Plane size={12} className="text-cyan shrink-0" />
          <h2 className="font-ui font-medium text-[12px] tracking-[0.02em] truncate">
            PIXEL_PLANE.EXE — SKY STRIKER
          </h2>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            aria-label="Minimize Pixel Plane"
            className="os-btn w-[15px] h-[15px] flex items-center justify-center"
          >
            <WindowMinimizeGlyph />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMaximize();
            }}
            aria-label="Maximize Pixel Plane"
            className="os-btn w-[15px] h-[15px] flex items-center justify-center"
          >
            <WindowMaximizeGlyph />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close Pixel Plane"
            className="os-btn w-[15px] h-[15px] flex items-center justify-center"
          >
            <WindowCloseGlyph />
          </button>
        </div>
      </div>

      {/* Playable 9:16 Game Mount */}
      <div className="m-[6px] mt-[4px] flex-1 min-h-0 bg-[#050b0e] border border-[#2a454f] flex flex-col items-center justify-center overflow-hidden p-1.5">
        <div
          id="pixel-plane-game"
          ref={containerRef}
          className="h-full max-w-full max-h-full flex items-center justify-center"
          style={{ aspectRatio: "9 / 16", userSelect: "none", touchAction: "none" }}
        />
      </div>

      {/* Compact Control Strip */}
      <div className="mx-[6px] mb-[5px] px-2 py-1 bg-[#081318] border border-[#2a454f] flex items-center justify-between gap-2 font-mono text-[11px] text-putty-light shrink-0">
        <span className="truncate">WASD / ARROWS · SPACE/Z · P PAUSE</span>
        <button
          type="button"
          onClick={() => instanceRef.current?.pause()}
          className="os-btn px-1.5 py-[1px] text-[11px] font-ui font-bold shrink-0"
        >
          Pause
        </button>
      </div>
    </motion.section>
  );
}
