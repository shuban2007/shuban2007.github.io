"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ExternalLink,
  Code2,
  Download,
  Monitor,
  FileText,
  RefreshCw,
  AlertTriangle,
  Cpu,
} from "lucide-react";
import { ProjectRepo } from "@/lib/portfolio-data";
import {
  EnvMonitorWaveIcon,
  DataPeelLayerIcon,
  WindowMinimizeGlyph,
  WindowMaximizeGlyph,
  WindowCloseGlyph,
} from "@/components/OsIcons";

interface ProjectDemoWindowProps {
  project: ProjectRepo;
  isActive: boolean;
  isMaximized: boolean;
  zIndex: number;
  initialMode?: "overview" | "live";
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  style?: React.CSSProperties;
}

export default function ProjectDemoWindow({
  project,
  isActive,
  isMaximized,
  zIndex,
  initialMode = "live",
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  style,
}: ProjectDemoWindowProps) {
  const [tab, setTab] = useState<"live" | "overview">(initialMode);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [reloadSeed, setReloadSeed] = useState(0);

  const renderProjectIcon = () => {
    if (project.logoPath) {
      return (
        <img
          src={project.logoPath}
          alt={`${project.name} logo`}
          className="w-4 h-4 object-cover border border-[#1b2330]/40 bg-[#0f242b] shrink-0"
        />
      );
    }
    if (project.id === "envmonitor") {
      return <EnvMonitorWaveIcon size={15} className="text-emerald shrink-0" />;
    }
    return <DataPeelLayerIcon size={15} className="text-cyan shrink-0" />;
  };

  return (
    <motion.section
      aria-label={`${project.name} window`}
      data-region={`win-project-${project.id}`}
      initial={{ opacity: 0, y: 6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      onMouseDown={onFocus}
      style={{
        zIndex,
        ...(isMaximized
          ? { left: "17.5%", top: "18.8%", width: "70.5%", height: "69.5%" }
          : style),
      }}
      className="absolute os-bevel flex flex-col overflow-hidden isolate text-ink transition-[box-shadow] duration-150"
    >
      {/* Window Title Bar */}
      <div
        className={`flex items-center justify-between px-2 py-1 select-none shrink-0 ${
          isActive ? "bg-[#343d48] text-putty-light" : "bg-[#5a636d] text-putty"
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {renderProjectIcon()}
          <h2 className="font-ui font-bold text-[12px] tracking-wide truncate uppercase">
            {project.name} — LIVE DEMO
          </h2>
          {project.version && (
            <span className="font-mono text-[10px] px-1 bg-amber text-ink font-bold shrink-0">
              {project.version}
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
            aria-label={`Minimize ${project.name}`}
            className="os-btn w-4 h-4 flex items-center justify-center"
          >
            <WindowMinimizeGlyph />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMaximize();
            }}
            aria-label={`Maximize ${project.name}`}
            className="os-btn w-4 h-4 flex items-center justify-center"
          >
            <WindowMaximizeGlyph />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={`Close ${project.name}`}
            className="os-btn w-4 h-4 flex items-center justify-center"
          >
            <WindowCloseGlyph />
          </button>
        </div>
      </div>

      {/* Mode Switcher Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-2 py-1 bg-[#cbc8bc] border-b border-[#8e8b80] shrink-0">
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-active={tab === "live"}
            onClick={() => setTab("live")}
            className="os-btn flex items-center gap-1 px-2 py-0.5 text-[11px] font-ui font-semibold"
          >
            <Monitor size={12} /> Live Demo
          </button>
          <button
            type="button"
            data-active={tab === "overview"}
            onClick={() => setTab("overview")}
            className="os-btn flex items-center gap-1 px-2 py-0.5 text-[11px] font-ui font-semibold"
          >
            <FileText size={12} /> Specs &amp; Stack
          </button>
        </div>

        <div className="flex items-center gap-1">
          {tab === "live" && (
            <button
              type="button"
              onClick={() => {
                setIframeLoaded(false);
                setReloadSeed((s) => s + 1);
              }}
              aria-label="Reload live demo preview"
              title="Reload embedded demo"
              className="os-btn p-1"
            >
              <RefreshCw size={11} />
            </button>
          )}
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="os-btn flex items-center gap-1 px-2 py-0.5 text-[11px] font-ui font-semibold"
          >
            <ExternalLink size={11} /> Open Live Site
          </a>
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="os-btn flex items-center gap-1 px-2 py-0.5 text-[11px] font-ui font-semibold"
          >
            <Code2 size={11} /> Source
          </a>
        </div>
      </div>

      {/* Window Body */}
      <div className="relative flex-1 min-h-0 bg-[#0d1d23] text-putty-light overflow-hidden">
        {tab === "live" ? (
          <div className="relative w-full h-full flex flex-col">
            {/* Address Bar */}
            <div className="flex items-center justify-between gap-2 px-2 py-1 bg-[#14262d] border-b border-[#28424b] text-[10px] font-mono text-cyan shrink-0">
              <span className="truncate">{project.liveUrl}</span>
              <span className="text-putty/70 shrink-0 hidden sm:inline">
                {project.category}
              </span>
            </div>

            <div
              className="relative flex-1 min-h-0 bg-[#09151a] overflow-hidden isolate"
              style={{ contain: "layout paint" }}
            >
              {!iframeLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center z-10 pointer-events-none">
                  <Cpu size={20} className="text-amber animate-pulse" />
                  <p className="font-mono text-[11px] text-putty">
                    Loading live deployment from {new URL(project.liveUrl).hostname}...
                  </p>
                </div>
              )}

              <iframe
                key={`${project.id}-${reloadSeed}`}
                src={project.liveUrl}
                title={`${project.name} Live Demo`}
                onLoad={() => setIframeLoaded(true)}
                allow="fullscreen 'none'"
                allowFullScreen={false}
                sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"
                className={`w-full h-full border-0 transition-opacity duration-300 bg-[#0b1318] ${
                  iframeLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </div>

            {/* Subtle footer note for WASM / cross-origin headers */}
            <div className="flex items-center justify-between gap-2 px-2 py-1 bg-[#102026] border-t border-[#253b42] text-[10px] font-mono text-putty/80 shrink-0">
              <span className="flex items-center gap-1 truncate">
                <AlertTriangle size={10} className="text-amber shrink-0" />
                {project.embedNotes}
              </span>
              {project.apkReleaseUrl && (
                <a
                  href={project.apkReleaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber hover:underline flex items-center gap-1 shrink-0"
                >
                  <Download size={10} /> APK
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="h-full overflow-y-auto p-3.5 space-y-3 text-left">
            <div className="flex items-start gap-3 pb-2.5 border-b border-[#253f48]">
              {project.logoPath ? (
                <img
                  src={project.logoPath}
                  alt={project.name}
                  className="w-12 h-12 object-cover border border-[#3a5660] bg-[#0b171c] shrink-0"
                />
              ) : (
                <div className="w-12 h-12 flex items-center justify-center border border-[#3a5660] bg-[#0b171c] shrink-0">
                  {project.id === "envmonitor" ? (
                    <EnvMonitorWaveIcon size={24} className="text-emerald" />
                  ) : (
                    <DataPeelLayerIcon size={24} className="text-cyan" />
                  )}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display font-bold text-base text-putty-light">
                    {project.name}
                  </h3>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#19333c] text-cyan border border-[#2a505e]">
                    {project.category}
                  </span>
                  {project.creatorCredit && (
                    <span className="font-mono text-[10px] text-amber">
                      {project.creatorCredit}
                    </span>
                  )}
                </div>
                <p className="font-ui text-xs text-putty/90 mt-1">
                  {project.tagline}
                </p>
              </div>
            </div>

            <p className="font-ui text-xs leading-relaxed text-putty">
              {project.description}
            </p>

            <div>
              <h4 className="font-display font-bold text-[11px] uppercase tracking-wider text-amber mb-1.5">
                Key Architecture &amp; Features
              </h4>
              <ul className="space-y-1">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="font-ui text-[11px] leading-snug text-putty-light flex items-start gap-1.5"
                  >
                    <span className="text-cyan mt-0.5 shrink-0">&gt;</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-display font-bold text-[11px] uppercase tracking-wider text-amber mb-1.5">
                Verified Stack
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 bg-[#142830] border border-[#2a4d59] font-mono text-[10px] text-putty-light"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab("live")}
                className="os-btn px-3 py-1 font-ui font-bold text-[11px] flex items-center gap-1"
              >
                <Monitor size={12} /> Launch Embedded Demo
              </button>
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="os-btn px-3 py-1 font-ui font-bold text-[11px] flex items-center gap-1"
              >
                <ExternalLink size={12} /> Open Live Site
              </a>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="os-btn px-3 py-1 font-ui font-bold text-[11px] flex items-center gap-1"
              >
                <Code2 size={12} /> GitHub Repository
              </a>
              {project.apkReleaseUrl && (
                <a
                  href={project.apkReleaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="os-btn px-3 py-1 font-ui font-bold text-[11px] flex items-center gap-1"
                >
                  <Download size={12} /> Download APK ({project.version})
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}
