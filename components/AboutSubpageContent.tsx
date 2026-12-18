"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  Mail,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Minus,
  MapPin,
  GraduationCap,
  Code2,
  FolderGit2,
} from "lucide-react";
import {
  PROFILE,
  TIMELINE_PHASES,
  SKILL_GROUPS,
  PROJECTS,
} from "@/lib/portfolio-data";
import { assetUrl } from "@/lib/asset-path";
import {
  EnvMonitorWaveIcon,
  DataPeelLayerIcon,
  GitHubMarkIcon,
  LinkedInMarkIcon,
} from "@/components/OsIcons";
import ArcadeSubpageShell from "@/components/ArcadeSubpageShell";

export default function AboutSubpageContent() {
  const [expandedPhase, setExpandedPhase] = useState<number | null>(7);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <ArcadeSubpageShell
      windowTitle="ABOUT_SHUBAN.TXT — Profile, Timeline & Repositories"
      activeRoute="/about"
    >
      <div className="space-y-6">
        {/* Hero Identity Header */}
        <section className="border-b border-[#25404a] pb-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#0b181d] border border-amber/60 p-1.5 shrink-0 flex items-center justify-center">
              <img
                src={assetUrl("/logo.png")}
                alt="SHUBAN_OS logo"
                className="w-full h-full object-contain [image-rendering:pixelated]"
              />
            </div>
            <div className="space-y-1.5 min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-wider text-cyan">
                C:\SHUBAN_OS\USERS\{PROFILE.handle.toUpperCase()}
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-amber leading-tight">
                {PROFILE.name}
              </h1>
              <p className="font-ui text-sm font-semibold text-putty-light">
                {PROFILE.role}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-xs text-putty/85">
                <span className="flex items-center gap-1.5">
                  <GraduationCap size={14} className="text-cyan shrink-0" />
                  {PROFILE.degree} — {PROFILE.college}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-amber shrink-0" />
                  {PROFILE.location}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 shrink-0">
            <Link
              href="/"
              className="os-btn px-3 py-1.5 text-xs font-ui font-bold"
            >
              Interactive Roadmap
            </Link>
            <a
              href={`mailto:${PROFILE.contact.email}`}
              className="os-btn px-3 py-1.5 text-xs font-ui font-semibold flex items-center gap-1"
            >
              <Mail size={12} /> Contact
            </a>
          </div>
        </section>

        {/* Summary & Tagline */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 p-4 bg-[#10232a] border border-[#26424d] space-y-3">
            <h2 className="font-display font-bold text-xs uppercase tracking-wider text-amber">
              Profile Summary
            </h2>
            <p className="font-ui text-xs sm:text-[13px] leading-relaxed text-putty">
              {PROFILE.summary}
            </p>
            <p className="font-mono text-xs text-cyan bg-[#0a171c] px-3 py-2 border border-[#223c46]">
              &ldquo;{PROFILE.tagline}&rdquo;
            </p>
          </div>

          {/* VISTA 2026 Highlight */}
          <div className="p-4 bg-[#122830] border border-amber/60 flex flex-col justify-start gap-3">
            <div className="flex items-start gap-2.5">
              <div className="p-2 bg-[#0b181d] border border-amber/40 text-amber shrink-0">
                <Award size={20} />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase text-amber tracking-wider">
                  {PROFILE.achievement.event}
                </p>
                <h2 className="font-display font-bold text-sm text-putty-light leading-snug">
                  {PROFILE.achievement.title}
                </h2>
              </div>
            </div>
            <p className="font-ui text-xs text-putty/90 leading-relaxed">
              {PROFILE.achievement.detail}
            </p>
            <div className="mt-auto pt-2.5 border-t border-amber/25 flex items-center justify-between gap-2 font-mono text-xs text-cyan">
              <span>{PROFILE.identityTags.slice(0, 2).join(" · ")}</span>
              <span className="text-amber font-bold">STAGE 07 UNLOCK</span>
            </div>
          </div>
        </section>

        {/* Engineering Philosophy & Tags */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-[#10232a] border border-[#26424d] space-y-2.5">
            <h2 className="font-display font-bold text-xs uppercase tracking-wider text-amber">
              Engineering Approach
            </h2>
            <ul className="space-y-1.5">
              {PROFILE.philosophy.map((line) => (
                <li key={line} className="font-ui text-xs text-putty flex gap-2">
                  <span className="text-cyan shrink-0">&gt;</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 bg-[#10232a] border border-[#26424d] space-y-2.5">
            <h2 className="font-display font-bold text-xs uppercase tracking-wider text-amber">
              Focus Areas
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {PROFILE.identityTags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 bg-[#0b181d] border border-[#2d4e5b] font-mono text-[11px] text-putty-light"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 7-Phase AI & Engineering Timeline */}
        <section className="space-y-3">
          <div className="border-b border-[#25404a] pb-2 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-base text-amber">
                My AI &amp; Engineering Journey (2024 – 2026)
              </h2>
              <p className="font-ui text-xs text-putty/80">
                Inspect all 7 stages interactively here or drag &amp; maximize DEV_ROADMAP.EXE inside SHUBAN_OS.
              </p>
            </div>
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
                    className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#152d36] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 flex items-center justify-center bg-amber text-ink font-mono font-bold text-xs shrink-0">
                        0{phase.id}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-xs sm:text-sm text-putty-light truncate">
                          {phase.title}
                        </div>
                        <div className="font-mono text-[11px] text-cyan">
                          {phase.date} · {phase.tag} · +{phase.xpBonus} XP
                        </div>
                      </div>
                    </div>
                    <span className="text-amber shrink-0">
                      {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-3.5 pb-3.5 pt-2 border-t border-[#1e3741] space-y-2">
                      <p className="font-ui text-xs sm:text-[13px] leading-relaxed text-putty text-pretty">
                        {phase.desc}
                      </p>
                      <p className="font-mono text-xs text-amber bg-[#0a171c] px-2.5 py-1.5 border border-[#25404a]">
                        &ldquo;{phase.insight}&rdquo;
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Skills Matrix */}
        <section className="space-y-3">
          <div className="border-b border-[#25404a] pb-2">
            <h2 className="font-display font-bold text-base text-amber">
              Skills &amp; Production Stack
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.category}
                className="p-3.5 bg-[#10232a] border border-[#26424d]"
              >
                <h3 className="font-display font-bold text-xs text-amber uppercase tracking-wider pb-1.5 mb-2.5 border-b border-[#26424d]">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 bg-[#0b181d] border border-[#294753] font-mono text-xs text-putty-light"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6 Featured Repositories Showcase */}
        <section className="space-y-3">
          <div className="border-b border-[#25404a] pb-2 flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base text-amber flex items-center gap-2">
              <FolderGit2 size={17} /> All Public GitHub Repositories (6)
            </h2>
            <Link
              href="/?app=projects"
              className="os-btn px-2.5 py-1 text-[11px] font-ui font-bold"
            >
              Open in OS Explorer
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PROJECTS.map((proj) => (
              <article
                key={proj.id}
                className="p-3.5 bg-[#10232a] border border-[#26424d] flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  {proj.logoPath ? (
                    <img
                      src={proj.logoPath}
                      alt={proj.name}
                      className="w-10 h-10 object-cover border border-[#3a5660] bg-[#0b171c] shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 flex items-center justify-center border border-[#3a5660] bg-[#0b171c] shrink-0">
                      {proj.id === "envmonitor" ? (
                        <EnvMonitorWaveIcon size={20} className="text-emerald" />
                      ) : (
                        <DataPeelLayerIcon size={20} className="text-cyan" />
                      )}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-sm text-putty-light truncate">
                        {proj.name}
                      </h3>
                      {proj.version && (
                        <span className="font-mono text-[11px] px-1 bg-amber text-ink font-bold">
                          {proj.version}
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs text-cyan truncate">
                      {proj.category}
                    </p>
                  </div>
                </div>
                <p className="font-ui text-xs text-putty leading-snug text-pretty">
                  {proj.tagline}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    href={`/?app=${proj.id}`}
                    className="os-btn flex-1 px-2 py-1 text-center font-ui font-bold text-[11px]"
                  >
                    Launch Live Demo
                  </Link>
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="os-btn px-2 py-1 font-ui font-semibold text-[11px] flex items-center gap-1"
                  >
                    Site <ExternalLink size={10} />
                  </a>
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="os-btn px-2 py-1 font-ui font-semibold text-[11px] flex items-center gap-1"
                  >
                    <Code2 size={10} /> Code
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Direct Contact Channels & Copyright */}
        <section className="pt-2 border-t border-[#25404a] space-y-3">
          <h2 className="font-display font-bold text-base text-amber">
            Direct Contact Channels
          </h2>
          <p className="font-ui text-xs text-putty">{PROFILE.contact.ctaNote}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="flex items-center justify-between gap-2 p-2.5 bg-[#10232a] border border-[#26424d]">
              <a
                href={`mailto:${PROFILE.contact.email}`}
                className="font-mono text-[11px] text-cyan hover:underline truncate flex items-center gap-1.5"
              >
                <Mail size={13} className="text-amber shrink-0" />
                <span className="truncate">{PROFILE.contact.email}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="os-btn px-2 py-0.5 text-[11px] font-ui font-bold shrink-0 flex items-center gap-1"
              >
                {copiedEmail ? <Check size={11} /> : <Copy size={11} />}
                {copiedEmail ? "Copied" : "Copy"}
              </button>
            </div>
            <a
              href={PROFILE.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-2.5 bg-[#10232a] border border-[#26424d] hover:border-amber transition-colors"
            >
              <span className="flex items-center gap-1.5 font-mono text-xs text-putty-light truncate">
                <GitHubMarkIcon size={13} className="text-amber shrink-0" />
                github.com/shuban2007
              </span>
              <ExternalLink size={12} className="text-cyan shrink-0" />
            </a>
            <a
              href={PROFILE.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-2.5 bg-[#10232a] border border-[#26424d] hover:border-amber transition-colors"
            >
              <span className="flex items-center gap-1.5 font-mono text-xs text-putty-light truncate">
                <LinkedInMarkIcon size={13} className="text-amber shrink-0" />
                LinkedIn Profile
              </span>
              <ExternalLink size={12} className="text-cyan shrink-0" />
            </a>
          </div>
          <p className="font-mono text-xs text-putty/70 pt-2">
            © {PROFILE.copyrightYear} {PROFILE.name}. Built with Next.js &amp; Tailwind CSS.
          </p>
        </section>
      </div>
    </ArcadeSubpageShell>
  );
}
