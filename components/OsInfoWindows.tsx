"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Award,
  Mail,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Minus,
  FolderGit2,
  ArrowUpRight,
} from "lucide-react";
import {
  PROFILE,
  TIMELINE_PHASES,
  SKILL_GROUPS,
  PROJECTS,
} from "@/lib/portfolio-data";
import { assetUrl } from "@/lib/asset-path";
import {
  WindowMinimizeGlyph,
  WindowMaximizeGlyph,
  WindowCloseGlyph,
  EnvMonitorWaveIcon,
  DataPeelLayerIcon,
  GitHubMarkIcon,
  LinkedInMarkIcon,
} from "@/components/OsIcons";

export type InfoWindowKind = "about" | "timeline" | "skills" | "contact" | "projects";

interface OsInfoWindowProps {
  kind: InfoWindowKind;
  isActive: boolean;
  isMaximized: boolean;
  zIndex: number;
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onOpenProject: (projectId: string) => void;
  style?: React.CSSProperties;
}

const TITLES: Record<InfoWindowKind, string> = {
  about: "ABOUT_SHUBAN.TXT — Profile & Achievements",
  timeline: "AI_JOURNEY.LOG — 7-Phase Evolution",
  skills: "SKILLS_MATRIX.SYS — Craft & Engineering",
  contact: "CONTACT_NODE.COM — Direct Channels",
  projects: "PROJECTS_EXPLORER.EXE — 6 Repositories",
};

export default function OsInfoWindow({
  kind,
  isActive,
  isMaximized,
  zIndex,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onOpenProject,
  style,
}: OsInfoWindowProps) {
  const [expandedPhase, setExpandedPhase] = useState<number | null>(7);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <motion.section
      aria-label={TITLES[kind]}
      data-region={`win-${kind}`}
      initial={{ opacity: 0, y: 6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      onMouseDown={onFocus}
      style={{
        zIndex,
        ...(isMaximized
          ? { left: "12.5%", top: "19%", width: "75%", height: "69.5%" }
          : style),
      }}
      className="absolute os-bevel flex flex-col overflow-hidden text-ink"
    >
      {/* Title Bar */}
      <div
        className={`flex items-center justify-between px-2 py-1 select-none shrink-0 ${
          isActive ? "bg-[#343d48] text-putty-light" : "bg-[#5a636d] text-putty"
        }`}
      >
        <h2 className="font-ui font-bold text-[12px] tracking-wide truncate">
          {TITLES[kind]}
        </h2>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            aria-label={`Minimize ${kind}`}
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
            aria-label={`Maximize ${kind}`}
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
            aria-label={`Close ${kind}`}
            className="os-btn w-4 h-4 flex items-center justify-center"
          >
            <WindowCloseGlyph />
          </button>
        </div>
      </div>

      {/* Scrollable CRT-tinted dark interior */}
      <div className="flex-1 min-h-0 overflow-y-auto bg-[#0d1d23] text-putty-light p-4 space-y-4">
        {kind === "about" && (
          <>
            <div className="border-b border-[#25404a] pb-3 flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-12 h-12 bg-[#0b181d] border border-amber/60 p-1 shrink-0 flex items-center justify-center">
                  <img
                    src={assetUrl("/logo.png")}
                    alt="SHUBAN_OS logo"
                    className="w-full h-full object-contain [image-rendering:pixelated]"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-xl text-amber">
                    {PROFILE.name}
                  </h3>
                  <p className="font-mono text-xs text-cyan mt-0.5">
                    {PROFILE.role} · {PROFILE.location}
                  </p>
                  <p className="font-ui text-xs text-putty/80 mt-1">
                    {PROFILE.degree} — {PROFILE.college}
                  </p>
                </div>
              </div>
              <Link
                href="/about"
                className="os-btn px-2.5 py-1 text-[11px] font-ui font-bold flex items-center gap-1"
              >
                Full About Page <ArrowUpRight size={12} />
              </Link>
            </div>

            <p className="font-ui text-xs leading-relaxed text-putty">
              {PROFILE.summary}
            </p>

            {/* VISTA 2026 Achievement */}
            <div className="p-3 bg-[#122830] border border-amber/60 flex items-start gap-3">
              <div className="p-2 bg-[#0b181d] border border-amber/40 text-amber shrink-0">
                <Award size={20} />
              </div>
              <div>
                <h4 className="font-display font-bold text-sm text-putty-light">
                  {PROFILE.achievement.title}
                </h4>
                <p className="font-mono text-[11px] text-amber mt-0.5">
                  {PROFILE.achievement.event} — {PROFILE.achievement.detail}
                </p>
              </div>
            </div>

            {/* Philosophy */}
            <div>
              <h4 className="font-display font-bold text-[11px] uppercase tracking-wider text-amber mb-1.5">
                Engineering Approach
              </h4>
              <ul className="space-y-1">
                {PROFILE.philosophy.map((line) => (
                  <li key={line} className="font-ui text-xs text-putty flex gap-1.5">
                    <span className="text-cyan shrink-0">&gt;</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Identity Tags */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {PROFILE.identityTags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 bg-[#142830] border border-[#2d4e5b] font-mono text-[10px] text-putty-light"
                >
                  {tag}
                </span>
              ))}
            </div>
          </>
        )}

        {kind === "timeline" && (
          <>
            <div className="border-b border-[#25404a] pb-2.5">
              <h3 className="font-display font-bold text-lg text-amber">
                My AI Dev Journey
              </h3>
              <p className="font-ui text-xs text-putty/90 mt-0.5">
                From curiosity to AI-native development — every phase shaped how I build today.
              </p>
            </div>

            <div className="space-y-2">
              {TIMELINE_PHASES.map((phase) => {
                const isOpen = expandedPhase === phase.id;
                return (
                  <div
                    key={phase.id}
                    className="border border-[#26424d] bg-[#10232a]"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedPhase(isOpen ? null : phase.id)}
                      className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-[#152d36] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 h-5 flex items-center justify-center bg-amber text-ink font-mono font-bold text-[11px] shrink-0">
                          {phase.id}
                        </span>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-xs text-putty-light truncate">
                            {phase.title}
                          </div>
                          <div className="font-mono text-[10px] text-cyan">
                            {phase.date} · {phase.tag}
                          </div>
                        </div>
                      </div>
                      <span className="text-amber shrink-0">
                        {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-3 pb-3 pt-1 border-t border-[#1e3741] space-y-2">
                        <p className="font-ui text-xs leading-relaxed text-putty">
                          {phase.desc}
                        </p>
                        <p className="font-mono text-[11px] text-amber bg-[#0a171c] px-2.5 py-1.5 border border-[#25404a]">
                          &ldquo;{phase.insight}&rdquo;
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {kind === "skills" && (
          <>
            <div className="border-b border-[#25404a] pb-2.5">
              <h3 className="font-display font-bold text-lg text-amber">
                Skills &amp; Production Stack
              </h3>
              <p className="font-ui text-xs text-putty/90 mt-0.5">
                Spanning visual design, motion graphics, native Kotlin DSP, Three.js, FastAPI ML, and ESP8266 hardware.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.category}
                  className="p-3 bg-[#10232a] border border-[#26424d]"
                >
                  <h4 className="font-display font-bold text-xs text-amber uppercase tracking-wider pb-1.5 mb-2 border-b border-[#26424d]">
                    {group.category}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {group.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 bg-[#0b181d] border border-[#294753] font-mono text-[10px] text-putty-light"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {kind === "contact" && (
          <div className="space-y-4">
            <div className="border-b border-[#25404a] pb-2.5">
              <h3 className="font-display font-bold text-lg text-amber">
                Let&apos;s build something.
              </h3>
              <p className="font-ui text-xs text-putty mt-0.5">
                {PROFILE.contact.ctaNote}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-[#10232a] border border-[#26424d]">
                <a
                  href={`mailto:${PROFILE.contact.email}`}
                  className="flex items-center gap-2 font-mono text-xs text-cyan hover:underline"
                >
                  <Mail size={15} className="text-amber" />
                  {PROFILE.contact.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="os-btn px-2.5 py-1 text-[11px] font-ui font-bold flex items-center gap-1"
                >
                  {copiedEmail ? <Check size={12} /> : <Copy size={12} />}
                  {copiedEmail ? "Copied" : "Copy"}
                </button>
              </div>

              <a
                href={PROFILE.contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 bg-[#10232a] border border-[#26424d] hover:border-amber transition-colors"
              >
                <span className="flex items-center gap-2 font-mono text-xs text-putty-light">
                  <GitHubMarkIcon size={15} className="text-amber" />
                  github.com/shuban2007
                </span>
                <ExternalLink size={13} className="text-cyan" />
              </a>

              <a
                href={PROFILE.contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 bg-[#10232a] border border-[#26424d] hover:border-amber transition-colors"
              >
                <span className="flex items-center gap-2 font-mono text-xs text-putty-light">
                  <LinkedInMarkIcon size={15} className="text-amber" />
                  LinkedIn — Shuban Shinde
                </span>
                <ExternalLink size={13} className="text-cyan" />
              </a>
            </div>
          </div>
        )}

        {kind === "projects" && (
          <>
            <div className="border-b border-[#25404a] pb-2.5 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg text-amber flex items-center gap-2">
                  <FolderGit2 size={18} /> All Public Repositories (6)
                </h3>
                <p className="font-ui text-xs text-putty/90 mt-0.5">
                  Click any application to launch its embedded live demo window and source links.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PROJECTS.map((proj) => (
                <div
                  key={proj.id}
                  className="p-3 bg-[#10232a] border border-[#26424d] flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    {proj.logoPath ? (
                      <img
                        src={proj.logoPath}
                        alt={proj.name}
                        className="w-9 h-9 object-cover border border-[#3a5660] bg-[#0b171c] shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 flex items-center justify-center border border-[#3a5660] bg-[#0b171c] shrink-0">
                        {proj.id === "envmonitor" ? (
                          <EnvMonitorWaveIcon size={18} className="text-emerald" />
                        ) : (
                          <DataPeelLayerIcon size={18} className="text-cyan" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-putty-light truncate">
                        {proj.name}
                      </div>
                      <div className="font-mono text-[10px] text-cyan truncate">
                        {proj.category}
                      </div>
                    </div>
                  </div>
                  <p className="font-ui text-[11px] leading-snug text-putty">
                    {proj.tagline}
                  </p>
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenProject(proj.id)}
                      className="os-btn flex-1 px-2 py-1 font-ui font-bold text-[11px]"
                    >
                      Launch Live Demo
                    </button>
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="os-btn px-2 py-1 font-ui font-semibold text-[11px]"
                    >
                      GitHub
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </motion.section>
  );
}
