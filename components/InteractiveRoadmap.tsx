"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Move,
  Award,
  Sparkles,
  FolderGit2,
  Wrench,
  GitBranch,
  Play,
  Pause,
} from "lucide-react";
import { TIMELINE_PHASES, PROFILE } from "@/lib/portfolio-data";

interface InteractiveRoadmapProps {
  isMaximized?: boolean;
  onToggleMaximize?: () => void;
  onOpenWindow?: (win: "projects" | "skills" | "about") => void;
  onSelectPhase?: (phaseId: number) => void;
  variant?: "desktop" | "mobile";
}

const NODE_POSITIONS = [
  { xPct: 7.5, tier: "top" as const },
  { xPct: 21.5, tier: "bottom" as const },
  { xPct: 35.8, tier: "top" as const },
  { xPct: 50.0, tier: "bottom" as const },
  { xPct: 64.2, tier: "top" as const },
  { xPct: 78.5, tier: "bottom" as const },
  { xPct: 92.5, tier: "top" as const },
];

export default function InteractiveRoadmap({
  isMaximized = false,
  onToggleMaximize,
  onOpenWindow,
  onSelectPhase,
  variant = "desktop",
}: InteractiveRoadmapProps) {
  const [activeIdx, setActiveIdx] = useState<number>(6);
  const [direction, setDirection] = useState<number>(1);
  const [fitAll, setFitAll] = useState<boolean>(false);
  const [autoTour, setAutoTour] = useState<boolean>(false);
  const [containerWidth, setContainerWidth] = useState<number>(760);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    scrollLeft: number;
    moved: boolean;
  }>({ dragging: false, startX: 0, scrollLeft: 0, moved: false });

  // Adapt layout dynamically when resized across compact, maximized, or mobile viewports
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const updateSize = () => {
      setContainerWidth(el.clientWidth || 760);
    };
    updateSize();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const isPanoramicFit =
    variant === "desktop" && (isMaximized || fitAll || containerWidth >= 820);

  const trackMinWidth = isPanoramicFit
    ? undefined
    : variant === "mobile"
    ? 920
    : Math.max(980, containerWidth * 1.38);

  const activePhase = TIMELINE_PHASES[activeIdx] ?? TIMELINE_PHASES[6];
  const progressPct = Math.round(((activeIdx + 1) / TIMELINE_PHASES.length) * 100);

  const selectStage = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(TIMELINE_PHASES.length - 1, nextIdx));
      setDirection(clamped >= activeIdx ? 1 : -1);
      setActiveIdx(clamped);
      onSelectPhase?.(TIMELINE_PHASES[clamped].id);
    },
    [activeIdx, onSelectPhase]
  );

  // Smoothly pan the track viewport when active milestone changes in movable pan mode
  useEffect(() => {
    if (isPanoramicFit) return;
    const vp = viewportRef.current;
    if (!vp || !trackMinWidth) return;
    const targetNodeX = (NODE_POSITIONS[activeIdx].xPct / 100) * trackMinWidth;
    const desiredScroll = Math.max(0, targetNodeX - vp.clientWidth / 2);
    vp.scrollTo({ left: desiredScroll, behavior: "smooth" });
  }, [activeIdx, isPanoramicFit, trackMinWidth]);

  // Guided milestone sweep across stages 01 -> 07
  useEffect(() => {
    if (!autoTour) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setActiveIdx((prev) => (prev + 1) % TIMELINE_PHASES.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [autoTour]);

  const onPointerDownTrack = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPanoramicFit) return;
    const vp = viewportRef.current;
    if (!vp) return;
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      scrollLeft: vp.scrollLeft,
      moved: false,
    };
  };

  const onPointerMoveTrack = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging) return;
    const vp = viewportRef.current;
    if (!vp) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 4) {
      dragStateRef.current.moved = true;
    }
    vp.scrollLeft = dragStateRef.current.scrollLeft - dx;
  };

  const stopDraggingTrack = () => {
    dragStateRef.current.dragging = false;
  };

  const svgPoints = NODE_POSITIONS.map((p) => ({
    x: p.xPct * 10,
    y: p.tier === "top" ? 56 : 112,
  }));

  const fullPathD = svgPoints
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = svgPoints[i - 1];
      const midX = (prev.x + pt.x) / 2;
      return `C ${midX} ${prev.y}, ${midX} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(" ");

  const activePathD = svgPoints
    .slice(0, activeIdx + 1)
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = svgPoints[i - 1];
      const midX = (prev.x + pt.x) / 2;
      return `C ${midX} ${prev.y}, ${midX} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(" ");

  const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setAutoTour(false);
      selectStage(activeIdx + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setAutoTour(false);
      selectStage(activeIdx - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      setAutoTour(false);
      selectStage(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setAutoTour(false);
      selectStage(TIMELINE_PHASES.length - 1);
    }
  };

  return (
    <div
      data-region="interactive-roadmap"
      tabIndex={0}
      onKeyDown={handleTrackKeyDown}
      className="flex-1 min-h-0 flex flex-col bg-[#081318] text-putty-light outline-none focus-visible:ring-1 focus-visible:ring-cyan"
    >
      {/* Top Toolbar */}
      <div className="px-3 py-2 bg-[#0e1f26] border-b border-[#25404a] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <GitBranch size={13} className="text-cyan shrink-0" />
          <span className="font-mono text-[11px] font-bold tracking-wider uppercase text-amber truncate">
            7-STAGE EVOLUTION // 2024 – 2026
          </span>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 bg-[#081318] border border-[#24434f] font-mono text-[11px] text-cyan">
            {progressPct}% REACHED
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setAutoTour(false);
              selectStage(activeIdx - 1);
            }}
            disabled={activeIdx === 0}
            aria-label="Previous roadmap stage"
            className="os-btn px-2 py-0.5 text-[11px] font-ui font-semibold flex items-center gap-1 disabled:opacity-45"
          >
            <ChevronLeft size={12} /> Prev
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoTour(false);
              selectStage(activeIdx + 1);
            }}
            disabled={activeIdx === TIMELINE_PHASES.length - 1}
            aria-label="Next roadmap stage"
            className="os-btn px-2 py-0.5 text-[11px] font-ui font-semibold flex items-center gap-1 disabled:opacity-45"
          >
            Next <ChevronRight size={12} />
          </button>
          <button
            type="button"
            data-region="roadmap-tour-btn"
            data-active={autoTour}
            onClick={() => setAutoTour((v) => !v)}
            className="os-btn px-2 py-0.5 text-[11px] font-ui font-semibold flex items-center gap-1"
            title={autoTour ? "Pause guided milestone sweep" : "Play animated journey sweep"}
          >
            {autoTour ? <Pause size={11} /> : <Play size={11} />}
            <span>{autoTour ? "Pause" : "Sweep"}</span>
          </button>

          {variant === "desktop" && !isMaximized && (
            <button
              type="button"
              data-region="roadmap-fit-btn"
              data-active={fitAll}
              onClick={() => setFitAll((v) => !v)}
              className="os-btn px-2 py-0.5 text-[11px] font-ui font-semibold flex items-center gap-1"
              title="Toggle between Movable Pan Track and Fit All 7 Stages"
            >
              <Move size={11} />
              <span>{fitAll ? "Pan Mode" : "Fit All"}</span>
            </button>
          )}

          {onToggleMaximize && (
            <button
              type="button"
              data-region="roadmap-maximize-btn"
              onClick={onToggleMaximize}
              className="os-btn px-2 py-0.5 text-[11px] font-ui font-bold flex items-center gap-1"
              title={isMaximized ? "Restore compact window" : "Maximize full roadmap view"}
            >
              {isMaximized ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
              <span>{isMaximized ? "Restore" : "Maximize"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Movable / Interactive Telemetry Circuit Track */}
      <div
        ref={viewportRef}
        data-region="roadmap-track-viewport"
        onPointerDown={onPointerDownTrack}
        onPointerMove={onPointerMoveTrack}
        onPointerUp={stopDraggingTrack}
        onPointerLeave={stopDraggingTrack}
        onPointerCancel={stopDraggingTrack}
        className={`relative border-b border-[#25404a] bg-[#09151a] overflow-x-auto overflow-y-hidden select-none shrink-0 ${
          isPanoramicFit ? "cursor-default" : "cursor-grab active:cursor-grabbing"
        }`}
        style={{
          height:
            variant === "mobile"
              ? "204px"
              : isMaximized
              ? "clamp(150px, 41%, 212px)"
              : "clamp(146px, 43%, 200px)",
        }}
      >
        {!isPanoramicFit && (
          <div className="sticky left-2.5 top-2 z-20 inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#061014]/95 border border-[#284a57] font-mono text-[11px] text-cyan pointer-events-none">
            <Move size={11} />
            <span>DRAG TRACK TO PAN</span>
          </div>
        )}

        <div
          className="relative h-full mx-auto"
          style={{
            width: isPanoramicFit ? "100%" : `${trackMinWidth}px`,
            minWidth: isPanoramicFit ? "100%" : `${trackMinWidth}px`,
          }}
        >
          {/* Vector Telemetry Calibration Spine & Animated Signal Path */}
          <svg
            viewBox="0 0 1000 180"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <defs>
              <linearGradient id="roadmap-signal-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="55%" stopColor="#38D5D8" />
                <stop offset="100%" stopColor="#E59F28" />
              </linearGradient>
            </defs>

            {/* Meridian Reference Horizon */}
            <line
              x1="20"
              y1="90"
              x2="980"
              y2="90"
              stroke="#17303a"
              strokeWidth="1"
              strokeDasharray="3 6"
            />

            {/* Inactive Trajectory */}
            <path
              d={fullPathD}
              fill="none"
              stroke="#1f3b45"
              strokeWidth="3"
              strokeDasharray="5 5"
            />

            {/* Illuminated Reached Trajectory */}
            {activeIdx > 0 && (
              <>
                <motion.path
                  key={`glow-${activeIdx}`}
                  d={activePathD}
                  fill="none"
                  stroke="url(#roadmap-signal-grad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0.85, opacity: 0.75 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                />
                <path
                  d={activePathD}
                  fill="none"
                  stroke="#ECEAE0"
                  strokeOpacity="0.6"
                  strokeWidth="1.8"
                  strokeDasharray="6 14"
                  className="roadmap-signal-flow"
                />
              </>
            )}

            {/* Vertical Leader Ticks */}
            {svgPoints.map((pt, i) => (
              <line
                key={i}
                x1={pt.x}
                y1={pt.y}
                x2={pt.x}
                y2={90}
                stroke={i <= activeIdx ? "#38D5D8" : "#1c353f"}
                strokeOpacity={i === activeIdx ? 0.55 : 0.24}
                strokeWidth="1.5"
                strokeDasharray="2 3"
              />
            ))}
          </svg>

          {/* 7 Interactive Milestone Nodes */}
          {TIMELINE_PHASES.map((phase, idx) => {
            const pos = NODE_POSITIONS[idx];
            const isSelected = idx === activeIdx;
            const isCompleted = idx < activeIdx;
            const isApex = idx === TIMELINE_PHASES.length - 1;

            return (
              <button
                key={phase.id}
                type="button"
                data-region={`roadmap-node-${phase.id}`}
                data-active={isSelected}
                onClick={() => {
                  if (dragStateRef.current.moved) return;
                  setAutoTour(false);
                  selectStage(idx);
                }}
                style={{
                  left: `${pos.xPct}%`,
                  top: pos.tier === "top" ? "31.1%" : "62.2%",
                  transform: "translate(-50%, -50%)",
                }}
                className="group absolute z-10 flex flex-col items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber"
                aria-label={`Stage 0${phase.id}: ${phase.title} (${phase.date})`}
              >
                {pos.tier === "top" && (
                  <span
                    className={`mb-1.5 px-2 py-[1px] font-mono text-[11px] leading-tight whitespace-nowrap border transition-colors ${
                      isSelected
                        ? "bg-amber text-ink font-bold border-[#f4f2ea]"
                        : isCompleted
                        ? "bg-[#0d2729] text-emerald border-emerald/60"
                        : "bg-[#0b191f] text-cyan border-[#264551] group-hover:border-cyan"
                    }`}
                  >
                    {phase.date}
                  </span>
                )}

                <span className="relative flex items-center justify-center w-8 h-8">
                  {isSelected && (
                    <>
                      <span
                        aria-hidden="true"
                        className="roadmap-beacon-ring absolute inset-[-4px] border border-amber/75"
                      />
                      <motion.span
                        layoutId="roadmap-node-ring"
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-[-3px] border-2 border-amber"
                      />
                    </>
                  )}
                  <span
                    className={`w-7 h-7 flex items-center justify-center font-mono font-bold text-[12px] border transition-colors ${
                      isSelected
                        ? "bg-[#1a2f38] text-amber border-amber"
                        : isCompleted
                        ? "bg-[#0f2924] text-emerald border-emerald/80 group-hover:bg-[#143730]"
                        : "bg-[#0f2027] text-putty-light border-[#335a68] group-hover:border-cyan"
                    }`}
                  >
                    {isApex ? <Award size={14} className="text-amber" /> : `0${phase.id}`}
                  </span>
                </span>

                <span
                  className={`mt-1.5 px-2 py-[1px] font-ui text-[11px] leading-tight whitespace-nowrap border transition-colors ${
                    isSelected
                      ? "bg-[#132931] text-putty-light font-bold border-cyan"
                      : "bg-[#081318]/90 text-putty border-[#1e3843] group-hover:text-putty-light group-hover:border-[#2e5564]"
                  }`}
                >
                  {phase.tag}
                </span>

                {pos.tier === "bottom" && (
                  <span
                    className={`mt-1 px-2 py-[1px] font-mono text-[11px] leading-tight whitespace-nowrap border transition-colors ${
                      isSelected
                        ? "bg-amber text-ink font-bold border-[#f4f2ea]"
                        : isCompleted
                        ? "bg-[#0d2729] text-emerald border-emerald/60"
                        : "bg-[#0b191f] text-cyan border-[#264551] group-hover:border-cyan"
                    }`}
                  >
                    {phase.date}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Step Progress Segments */}
      <div className="px-3 py-1.5 bg-[#0a171c] border-b border-[#1d353e] flex items-center gap-2 shrink-0">
        {TIMELINE_PHASES.map((phase, idx) => (
          <button
            key={phase.id}
            type="button"
            onClick={() => {
              setAutoTour(false);
              selectStage(idx);
            }}
            aria-label={`Jump to Stage 0${phase.id}`}
            className={`h-2 flex-1 border transition-colors ${
              idx === activeIdx
                ? "bg-amber border-[#f4f2ea]"
                : idx < activeIdx
                ? "bg-emerald/85 border-emerald"
                : "bg-[#10232a] border-[#25404a] hover:border-cyan/60"
            }`}
          />
        ))}
      </div>

      {/* Active Milestone Telemetry Inspector Drawer */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 bg-[#0d1d23]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={activePhase.id}
            data-region="roadmap-stage-detail"
            initial={{ opacity: 0, x: direction * 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -10 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="h-full flex flex-col justify-between gap-3"
          >
            <div className="space-y-2.5">
              {/* Stage Header Row */}
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="px-2 py-0.5 bg-amber text-ink font-bold">
                      STAGE 0{activePhase.id}
                    </span>
                    <span className="px-2 py-0.5 bg-[#081318] border border-cyan/50 text-cyan">
                      {activePhase.date}
                    </span>
                    <span className="px-2 py-0.5 bg-[#102724] border border-emerald/50 text-emerald">
                      ROLE // {activePhase.tag.toUpperCase()}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-putty-light leading-snug pt-0.5">
                    {activePhase.title}
                  </h3>
                </div>

                {activePhase.id === 7 && (
                  <div className="px-2 py-1 bg-[#1b2218] border border-amber/70 flex items-center gap-1.5 font-mono text-[11px] text-amber shrink-0">
                    <Sparkles size={12} />
                    <span>{PROFILE.achievement.event} WINNER</span>
                  </div>
                )}
              </div>

              {/* Stage Narrative */}
              <p className="font-ui text-[13px] text-putty leading-relaxed max-w-[68ch]">
                {activePhase.desc}
              </p>

              {/* Key Milestone Insight Quote */}
              <div className="p-2.5 bg-[#091519] border border-[#24414c] flex items-start gap-2.5">
                <span className="font-mono text-[12px] font-bold text-amber shrink-0">
                  KEY LESSON &gt;
                </span>
                <p className="font-mono text-[12px] text-cyan leading-snug">
                  &ldquo;{activePhase.insight}&rdquo;
                </p>
              </div>
            </div>

            {/* Bottom Contextual Actions */}
            <div className="pt-2.5 border-t border-[#1e3843] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {onOpenWindow ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenWindow("projects")}
                      className="os-btn px-2.5 py-1 text-[11px] font-ui font-bold flex items-center gap-1.5"
                    >
                      <FolderGit2 size={12} className="text-[#b45309]" /> Explore All 6 Live Projects
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenWindow("skills")}
                      className="os-btn px-2.5 py-1 text-[11px] font-ui font-semibold flex items-center gap-1.5"
                    >
                      <Wrench size={12} /> Skills Matrix
                    </button>
                  </>
                ) : (
                  <Link
                    href="/about"
                    className="os-btn px-2.5 py-1 text-[11px] font-ui font-bold flex items-center gap-1.5"
                  >
                    Open Full About &amp; Timeline
                  </Link>
                )}
              </div>

              <span className="font-mono text-[12px] text-putty/80">
                ← / → Keys · Drag Track to Pan
              </span>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}
