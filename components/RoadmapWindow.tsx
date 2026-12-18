"use client";

import React, { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { GitBranch, GripHorizontal } from "lucide-react";
import InteractiveRoadmap from "@/components/InteractiveRoadmap";
import {
  WindowMinimizeGlyph,
  WindowMaximizeGlyph,
  WindowCloseGlyph,
} from "@/components/OsIcons";

interface RoadmapWindowProps {
  isActive: boolean;
  isMaximized: boolean;
  zIndex: number;
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onOpenWindow: (win: "projects" | "skills" | "about") => void;
}

const DEFAULT_RECT = {
  left: 20,
  top: 18.5,
  width: 65.5,
  height: 68.5,
};

export default function RoadmapWindow({
  isActive,
  isMaximized,
  zIndex,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onOpenWindow,
}: RoadmapWindowProps) {
  const [rect, setRect] = useState(DEFAULT_RECT);
  const sectionRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startClientX: number;
    startClientY: number;
    originLeft: number;
    originTop: number;
    parentW: number;
    parentH: number;
  } | null>(null);

  const handleTitlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isMaximized) return;
      // Do not start window move when clicking control buttons
      if ((e.target as HTMLElement).closest("button")) return;

      onFocus();
      const parentEl = sectionRef.current?.offsetParent as HTMLElement | null;
      const parentRect = parentEl?.getBoundingClientRect();
      if (!parentRect || parentRect.width <= 0 || parentRect.height <= 0) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        active: true,
        startClientX: e.clientX,
        startClientY: e.clientY,
        originLeft: rect.left,
        originTop: rect.top,
        parentW: parentRect.width,
        parentH: parentRect.height,
      };
    },
    [isMaximized, onFocus, rect.left, rect.top]
  );

  const handleTitlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || !drag.active) return;
      const dxPct = ((e.clientX - drag.startClientX) / drag.parentW) * 100;
      const dyPct = ((e.clientY - drag.startClientY) / drag.parentH) * 100;

      // Keep the entire draggable window neatly inside the CRT glass aperture above taskbar
      const minLeft = 11.2;
      const maxLeft = 88.8 - rect.width;
      const minTop = 17.4;
      const maxTop = 89.2 - rect.height;

      const nextLeft = Math.max(minLeft, Math.min(maxLeft, drag.originLeft + dxPct));
      const nextTop = Math.max(minTop, Math.min(maxTop, drag.originTop + dyPct));
      setRect((prev) => ({ ...prev, left: nextLeft, top: nextTop }));
    },
    [rect.height, rect.width]
  );

  const handleTitlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (dragRef.current?.active) {
        dragRef.current.active = false;
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // ignore if capture already released
        }
      }
    },
    []
  );

  return (
    <motion.section
      ref={sectionRef}
      aria-label="DEV_ROADMAP.EXE — Interactive Learning & Journey Roadmap"
      data-region="win-roadmap"
      initial={{ opacity: 0, y: 8, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      onMouseDown={onFocus}
      style={
        isMaximized
          ? {
              left: "11.3%",
              top: "17.2%",
              width: "77.4%",
              height: "72%",
              zIndex,
            }
          : {
              left: `${rect.left}%`,
              top: `${rect.top}%`,
              width: `${rect.width}%`,
              height: `${rect.height}%`,
              zIndex,
            }
      }
      className="absolute os-bevel flex flex-col overflow-hidden text-ink transition-[width,height] duration-150"
    >
      {/* Draggable Title Bar (Double-click or click Maximize to inspect full 7-stage network) */}
      <div
        data-region="win-roadmap-titlebar"
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onPointerCancel={handleTitlePointerUp}
        onDoubleClick={onToggleMaximize}
        className={`mx-[2px] mt-[2px] h-[24px] px-2 flex items-center justify-between gap-2 select-none shrink-0 ${
          isMaximized ? "cursor-default" : "cursor-grab active:cursor-grabbing"
        } ${
          isActive
            ? "bg-[#343d48] text-[#ecf2ea]"
            : "bg-[#565b5f] text-[#f4f5f0]"
        }`}
        title={
          isMaximized
            ? "Double-click to restore compact size"
            : "Drag titlebar to move window · Double-click to maximize"
        }
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <GitBranch size={12} className="text-amber shrink-0" />
          <h2
            data-region="win-roadmap-title"
            className="font-ui font-bold text-[12px] leading-none tracking-[0.02em] truncate"
          >
            DEV_ROADMAP.EXE — LEARNING &amp; ENGINEERING JOURNEY
          </h2>
          {!isMaximized && (
            <span className="hidden xl:inline-flex items-center gap-1 px-1.5 py-[1px] bg-[#1c2630] border border-cyan/30 font-mono text-[11px] text-cyan shrink-0">
              <GripHorizontal size={11} /> MOVABLE
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            aria-label="Minimize Roadmap"
            className="os-btn w-[16px] h-[16px] flex items-center justify-center"
          >
            <WindowMinimizeGlyph />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMaximize();
            }}
            aria-label={isMaximized ? "Restore Roadmap" : "Maximize Roadmap"}
            className="os-btn w-[16px] h-[16px] flex items-center justify-center"
          >
            <WindowMaximizeGlyph />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close Roadmap"
            className="os-btn w-[16px] h-[16px] flex items-center justify-center"
          >
            <WindowCloseGlyph />
          </button>
        </div>
      </div>

      {/* Inner Dark CRT Phosphor Roadmap Frame */}
      <div className="m-[8px] mt-[5px] flex-1 min-h-0 flex flex-col border border-[#595852] bg-[#081318] overflow-hidden">
        <InteractiveRoadmap
          variant="desktop"
          isMaximized={isMaximized}
          onToggleMaximize={onToggleMaximize}
          onOpenWindow={onOpenWindow}
        />
      </div>
    </motion.section>
  );
}
