"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  GitBranch,
  FolderGit2,
  Info,
  Clock,
  Wrench,
  Shield,
  Cookie,
  Mail,
  Music,
  Sparkles,
  Archive,
  ShieldAlert,
  ArrowLeft,
  Tv,
  Plane,
  Music2,
} from "lucide-react";
import { PROJECTS, PROFILE } from "@/lib/portfolio-data";
import { assetUrl } from "@/lib/asset-path";
import { playRetroSound } from "@/lib/retro-audio";
import { audioManager } from "@/lib/audio-manager";
import { markOsBootedInSpa } from "@/lib/os-session";
import { useOsTelemetry } from "@/lib/use-os-telemetry";
import {
  OsStartGridIcon,
  RoadmapMapIcon,
  EnvMonitorWaveIcon,
  DataPeelLayerIcon,
  WindowCloseGlyph,
} from "@/components/OsIcons";
import RetroLcdOverlay, { LcdMode } from "@/components/RetroLcdOverlay";
import {
  MiniMusicPlayerWidget,
  TopRightWeatherWidget,
  TrayVolumePopover,
  TrayDateWeatherPopover,
  WeatherConditionIcon,
  VolumeStatusIcon,
  formatTimeDisplay,
  formatShortDate,
} from "@/components/OsBottomRightWidgets";

interface ArcadeSubpageShellProps {
  windowTitle: string;
  activeRoute: "/about" | "/privacy-policy" | "/cookie-policy";
  children: React.ReactNode;
}

export default function ArcadeSubpageShell({
  windowTitle,
  activeRoute,
  children,
}: ArcadeSubpageShellProps) {
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [lcdMode, setLcdMode] = useState<LcdMode>("glitch");
  const [musicWidgetOpen, setMusicWidgetOpen] = useState(false);
  const [weatherWidgetOpen, setWeatherWidgetOpen] = useState(false);
  const [mobileMusicOpen, setMobileMusicOpen] = useState(false);
  const [mobileWeatherOpen, setMobileWeatherOpen] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const {
    audioState,
    nowDate,
    timeFormat,
    setTimeFormat,
    tempUnit,
    toggleTempUnit,
    weather,
    weatherStatus,
    requestGpsWeather,
    selectCityPreset,
  } = useOsTelemetry();

  const soundEnabled = !audioState.muted;

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const savedLcd = window.localStorage.getItem("shuban_os_lcd") as LcdMode | null;
        if (savedLcd === "glitch" || savedLcd === "low" || savedLcd === "clean") {
          setLcdMode(savedLcd);
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => {
      window.cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStartMenuOpen(false);
        setVolumeOpen(false);
        setCalendarOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const cycleLcdMode = () => {
    const order: LcdMode[] = ["glitch", "low", "clean"];
    const next = order[(order.indexOf(lcdMode) + 1) % order.length];
    setLcdMode(next);
    try {
      window.localStorage.setItem("shuban_os_lcd", next);
    } catch {
      // ignore
    }
    playRetroSound("glitch", soundEnabled);
  };

  const renderPinIcon = (id: string) => {
    switch (id) {
      case "rexmusic":
        return <Music size={12} className="text-[#4F46E5] shrink-0" />;
      case "astra":
        return <Sparkles size={12} className="text-[#0284C7] shrink-0" />;
      case "concom":
        return <Archive size={12} className="text-[#1D4ED8] shrink-0" />;
      case "phishguard":
        return <ShieldAlert size={12} className="text-[#B45309] shrink-0" />;
      case "envmonitor":
        return <EnvMonitorWaveIcon size={12} className="text-[#059669] shrink-0" />;
      default:
        return <DataPeelLayerIcon size={12} className="text-[#334155] shrink-0" />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden bg-void text-putty-light flex flex-col items-center justify-center p-0 lg:p-1.5 select-none">
        {/* ==================== DESKTOP >= 1024px: DYNAMIC TAB-SIZED CONSOLE ==================== */}
        <div className="hidden lg:block w-full h-full">
          <div className="relative w-full h-full overflow-hidden bg-[#13252b] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
            {/* Retro Bliss + Bongo Cat OS Wallpaper inside CRT Aperture (Dark-Glazed) */}
            <div
              className="absolute inset-[16.2%_10.5%_4.8%_10.5%] overflow-hidden bg-[#0a1418]"
              onClick={() => setStartMenuOpen(false)}
            >
              <img
                src={assetUrl("/OS_Wallpaper.jpeg")}
                alt="SHUBAN_OS retro Bliss and Bongo Cat desktop wallpaper"
                className="w-full h-full object-cover object-center brightness-[0.78] contrast-[1.06] pointer-events-none select-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#071319]/40 via-[#071319]/15 to-[#061016]/50"
              />
            </div>

            {/* Dynamic Left Desktop Shortcut Rail */}
            <div
              style={{ left: "11.5%", top: "18.2%", bottom: "11.4%" }}
              className="absolute z-10 flex flex-col flex-wrap content-start gap-2.5 pointer-events-none"
            >
              <Link
                href="/"
                onClick={() => markOsBootedInSpa()}
                className="pointer-events-auto w-[68px] flex flex-col items-center gap-1 py-1 px-1 text-center rounded-sm hover:bg-[#0a1418]/45 transition-colors"
              >
                <RoadmapMapIcon size={34} />
                <span className="font-ui text-[11px] leading-none text-putty-light bg-[#0a1418]/85 px-1.5 py-[2px] border border-white/15 whitespace-nowrap">
                  Roadmap
                </span>
              </Link>

              <Link
                href="/?app=rexmusic"
                className="pointer-events-auto w-[68px] flex flex-col items-center gap-1 py-1 px-1 text-center rounded-sm hover:bg-[#0a1418]/45 transition-colors"
              >
                <span className="w-[34px] h-[34px] flex items-center justify-center bg-[#151e34] border border-[#7c6ef2]/80 shadow-sm shrink-0">
                  <Music size={21} className="text-[#a29bfe]" />
                </span>
                <span className="font-ui text-[11px] leading-none text-putty-light bg-[#0a1418]/85 px-1.5 py-[2px] border border-white/15">
                  RexMusic
                </span>
              </Link>

              <Link
                href="/?app=astra"
                className="pointer-events-auto w-[68px] flex flex-col items-center gap-1 py-1 px-1 text-center rounded-sm hover:bg-[#0a1418]/45 transition-colors"
              >
                <span className="w-[34px] h-[34px] flex items-center justify-center bg-[#0d2132] border border-cyan/70 shadow-sm shrink-0">
                  <Sparkles size={21} className="text-cyan" />
                </span>
                <span className="font-ui text-[11px] leading-none text-putty-light bg-[#0a1418]/85 px-1.5 py-[2px] border border-white/15">
                  Astra
                </span>
              </Link>

              <Link
                href="/?app=concom"
                className="pointer-events-auto w-[68px] flex flex-col items-center gap-1 py-1 px-1 text-center rounded-sm hover:bg-[#0a1418]/45 transition-colors"
              >
                <span className="w-[34px] h-[34px] flex items-center justify-center bg-[#233236] border border-putty/70 shadow-sm shrink-0">
                  <Archive size={21} className="text-putty-light" />
                </span>
                <span className="font-ui text-[11px] leading-none text-putty-light bg-[#0a1418]/85 px-1.5 py-[2px] border border-white/15">
                  ConCom
                </span>
              </Link>

              <Link
                href="/?app=pixel-plane"
                className="pointer-events-auto w-[68px] flex flex-col items-center gap-1 py-1 px-1 text-center rounded-sm hover:bg-[#0a1418]/45 transition-colors"
              >
                <span className="w-[34px] h-[34px] flex items-center justify-center bg-[#0f1f34] border border-cyan/80 shadow-sm shrink-0">
                  <Plane size={20} className="text-amber" />
                </span>
                <span className="font-ui text-[11px] leading-none text-putty-light bg-[#0a1418]/85 px-1.5 py-[2px] border border-white/15 whitespace-nowrap">
                  Pixel Plane
                </span>
              </Link>
            </div>

            {/* Primary Subpage Application Window inside CRT Workspace */}
            <motion.section
              aria-label={windowTitle}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              style={{
                left: "18.6%",
                top: "18.8%",
                width: "68.5%",
                height: "69.5%",
                zIndex: 25,
              }}
              className="absolute os-bevel flex flex-col overflow-hidden text-ink select-text"
            >
              {/* Title Bar */}
              <div className="mx-[2px] mt-[2px] h-[24px] px-2 flex items-center justify-between bg-[#343d48] text-putty-light shrink-0 select-none">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 bg-amber shrink-0" />
                  <h2 className="font-ui font-bold text-[12px] tracking-wide truncate uppercase">
                    {windowTitle}
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    href="/"
                    onClick={() => {
                      markOsBootedInSpa();
                      playRetroSound("click", soundEnabled);
                    }}
                    className="os-btn text-ink px-2 py-0.5 text-[11px] font-ui font-bold flex items-center gap-1"
                  >
                    <ArrowLeft size={11} /> Arcade Desktop
                  </Link>
                  <Link
                    href="/"
                    onClick={() => {
                      markOsBootedInSpa();
                      playRetroSound("close", soundEnabled);
                    }}
                    aria-label="Close and return to Arcade OS"
                    className="os-btn text-ink w-[16px] h-[16px] flex items-center justify-center"
                  >
                    <WindowCloseGlyph />
                  </Link>
                </div>
              </div>

              {/* Subpage Navigation Tabs inside Window */}
              <nav
                aria-label="Documentation and Profile Routes"
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[#cbc8bc] border-b border-[#807f78] shrink-0 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <Link
                    href="/about"
                    data-active={activeRoute === "/about"}
                    className="os-btn px-2.5 py-0.5 font-ui font-semibold text-[11px] flex items-center gap-1"
                  >
                    <Info size={11} /> About &amp; Timeline
                  </Link>
                  <Link
                    href="/privacy-policy"
                    data-active={activeRoute === "/privacy-policy"}
                    className="os-btn px-2.5 py-0.5 font-ui font-semibold text-[11px] flex items-center gap-1"
                  >
                    <Shield size={11} /> Privacy Policy
                  </Link>
                  <Link
                    href="/cookie-policy"
                    data-active={activeRoute === "/cookie-policy"}
                    className="os-btn px-2.5 py-0.5 font-ui font-semibold text-[11px] flex items-center gap-1"
                  >
                    <Cookie size={11} /> Cookie Policy
                  </Link>
                </div>
                <span className="font-mono text-[11px] text-[#2a3441]">
                  SHUBAN_OS // DARK EDITION · {PROFILE.copyrightYear}
                </span>
              </nav>

              {/* Scrollable Dark CRT Content Interior */}
              <main className="flex-1 min-h-0 overflow-y-auto bg-[#0d1d23] text-putty-light p-5">
                {children}
              </main>
            </motion.section>

            {/* Open Start Menu */}
            <AnimatePresence>
              {startMenuOpen && (
                <motion.nav
                  aria-label="Start Menu"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.14, ease: "easeOut" }}
                  style={{
                    left: "11.31%",
                    bottom: "10.3%",
                    width: "clamp(172px, 14%, 220px)",
                    maxHeight: "71%",
                    zIndex: 55,
                  }}
                  className="absolute os-bevel flex p-[3px] gap-[3px] overflow-hidden"
                >
                  <div className="w-[26px] bg-[#a93115] flex items-end justify-center px-1 py-2 shrink-0">
                    <span
                      className="font-display font-bold text-[11px] tracking-[0.1em] text-white uppercase whitespace-nowrap leading-none"
                      style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                    >
                      SHUBAN_OS
                    </span>
                  </div>
                  <ul className="flex-1 flex flex-col justify-between gap-[2px] py-0.5 m-0 list-none overflow-y-auto">
                    <li>
                      <Link
                        href="/"
                        onClick={() => markOsBootedInSpa()}
                        className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                      >
                        <GitBranch size={13} className="shrink-0 text-[#0284c7]" />
                        <span className="truncate">Dev Roadmap</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/?app=pixel-plane"
                        className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                      >
                        <Plane size={13} className="shrink-0 text-[#0284c7]" />
                        <span className="truncate">Pixel Plane</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/?app=projects"
                        className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                      >
                        <FolderGit2 size={13} className="shrink-0 text-[#b45309]" />
                        <span className="truncate">Projects (6)</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/about"
                        onClick={() => setStartMenuOpen(false)}
                        className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                      >
                        <Info size={13} className="shrink-0" />
                        <span className="truncate">About</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/?app=timeline"
                        className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                      >
                        <Clock size={13} className="shrink-0" />
                        <span className="truncate">Timeline</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/?app=skills"
                        className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                      >
                        <Wrench size={13} className="shrink-0" />
                        <span className="truncate">Skills</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/privacy-policy"
                        onClick={() => setStartMenuOpen(false)}
                        className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                      >
                        <Shield size={13} className="shrink-0" />
                        <span className="truncate">Privacy Policy</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/cookie-policy"
                        onClick={() => setStartMenuOpen(false)}
                        className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                      >
                        <Cookie size={13} className="shrink-0 text-[#b45309]" />
                        <span className="truncate">Cookie Policy</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/?app=contact"
                        className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                      >
                        <Mail size={13} className="shrink-0" />
                        <span className="truncate">Contact</span>
                      </Link>
                    </li>
                  </ul>
                </motion.nav>
              )}
            </AnimatePresence>

            {/* Bottom Flex OS Taskbar */}
            <footer
              style={{
                left: "11.2%",
                bottom: "5.2%",
                width: "77.6%",
                height: "max(4.5%, 28px)",
                zIndex: 60,
              }}
              className="absolute bg-[#d4d1c5] border-t border-[#f4f2ea] border-b border-[#595852] rounded-b-[4px] flex items-center justify-between gap-1 px-1 py-[2px]"
            >
              <button
                type="button"
                data-active={startMenuOpen}
                onClick={() => {
                  setStartMenuOpen((s) => !s);
                  playRetroSound("click", soundEnabled);
                }}
                className="h-full shrink-0 bg-[#d8d5c9] border border-[#6c695e] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] px-2 flex items-center justify-center gap-1 font-ui font-bold text-[12px] text-[#1a1c17] leading-none tracking-wide"
              >
                <OsStartGridIcon size={13} />
                <span>START</span>
              </button>

              <div className="flex-1 min-w-0 h-full flex items-center gap-1">
                <Link
                  href="/?app=roadmap"
                  className="flex-1 min-w-0 h-full border bg-[#d8d5c9] border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] px-1.5 flex items-center justify-start gap-1.5 font-ui text-[12px] text-[#1c1e19] leading-none truncate"
                  title="Open DEV_ROADMAP.EXE in Arcade OS"
                >
                  <GitBranch size={12} className="text-[#0284c7] shrink-0" />
                  <span className="truncate">Roadmap</span>
                </Link>

                {PROJECTS.map((proj) => (
                  <Link
                    key={proj.id}
                    href={`/?app=${proj.id}`}
                    className="flex-1 min-w-0 h-full border bg-[#d8d5c9] border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] px-1.5 flex items-center justify-start gap-1.5 font-ui text-[12px] text-[#1c1e19] leading-none truncate"
                    title={`Launch ${proj.name} live demo in Arcade OS`}
                  >
                    {renderPinIcon(proj.id)}
                    <span className="truncate">{proj.shortLabel}</span>
                  </Link>
                ))}

                <Link
                  href="/?app=pixel-plane"
                  className="flex-1 min-w-0 h-full border bg-[#d8d5c9] border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] px-1.5 flex items-center justify-start gap-1.5 font-ui text-[12px] text-[#1c1e19] leading-none truncate"
                  title="Launch PIXEL_PLANE.EXE 3-stage arcade shooter"
                >
                  <Plane size={12} className="text-[#0284c7] shrink-0" />
                  <span className="truncate">Pixel Plane</span>
                </Link>
              </div>

              <div className="shrink-0 h-full flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playButtonClick();
                    setVolumeOpen(false);
                    setCalendarOpen(false);
                    setMusicWidgetOpen((v) => !v);
                  }}
                  title="Show / Hide Mini Music Player"
                  className="h-full px-1.5 bg-[#d8d5c9] border border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] flex items-center justify-center gap-1 font-ui text-[11px] text-[#1c1e19] leading-none font-semibold"
                >
                  <Music2 size={12} className="text-[#0284c7] shrink-0" />
                  <span className="hidden xl:inline">BGM</span>
                </button>
                <button
                  type="button"
                  onClick={cycleLcdMode}
                  title={`LCD Display Mode: ${lcdMode.toUpperCase()} (click to cycle)`}
                  className="h-full px-1.5 bg-[#d8d5c9] border border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] flex items-center justify-center gap-1 font-ui text-[11px] text-[#1c1e19] leading-none font-semibold"
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      lcdMode === "glitch"
                        ? "bg-[#d04a29]"
                        : lcdMode === "low"
                        ? "bg-[#059669]"
                        : "bg-[#6b7280]"
                    }`}
                  />
                  <span>LCD</span>
                </button>
                <button
                  type="button"
                  data-active={volumeOpen}
                  onClick={() => {
                    audioManager.playButtonClick();
                    setCalendarOpen(false);
                    setVolumeOpen((v) => !v);
                  }}
                  title="Open Volume Mixer"
                  className="h-full px-1.5 bg-[#d8d5c9] border border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] flex items-center justify-center gap-1 font-ui text-[11px] text-[#1c1e19] leading-none font-semibold tabular-nums"
                >
                  <VolumeStatusIcon
                    muted={audioState.muted}
                    bgmVolume={audioState.bgmVolume}
                    sfxVolume={audioState.sfxVolume}
                    size={12}
                  />
                  <span>{audioState.muted ? "MUTE" : `${audioState.bgmVolume}%`}</span>
                </button>
                <button
                  type="button"
                  data-region="tray-weather"
                  data-active={weatherWidgetOpen}
                  onClick={() => {
                    audioManager.playButtonClick();
                    setVolumeOpen(false);
                    setCalendarOpen(false);
                    setWeatherWidgetOpen((v) => !v);
                  }}
                  title="Show / Hide Top-Right Live Weather Widget (WEATHER.SYS)"
                  className="h-full px-1.5 bg-[#d8d5c9] border border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] flex items-center justify-center gap-1 font-ui text-[11px] leading-none font-semibold text-[#1c1e19] tabular-nums"
                >
                  <WeatherConditionIcon
                    code={weather?.weatherCode ?? 1}
                    tempC={weather?.tempC ?? 24}
                    size={12}
                    surface="light"
                  />
                  <span>
                    {weather
                      ? tempUnit === "C"
                        ? `${weather.tempC}°C`
                        : `${Math.round((weather.tempC * 9) / 5 + 32)}°F`
                      : "WX"}
                  </span>
                </button>
                <button
                  type="button"
                  data-active={calendarOpen}
                  onClick={() => {
                    audioManager.playButtonClick();
                    setVolumeOpen(false);
                    setCalendarOpen((v) => !v);
                  }}
                  title="Open Calendar, 12h/24h Format & Live Weather"
                  className="h-full px-2 bg-[#d8d5c9] border border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] flex items-center justify-center gap-1.5 font-ui text-[11.5px] leading-none font-semibold text-[#1c1e19] tabular-nums"
                >
                  <span>{formatTimeDisplay(nowDate, timeFormat, false)}</span>
                  <span className="hidden 2xl:inline text-[#3b424c]">
                    · {formatShortDate(nowDate)}
                  </span>
                </button>
              </div>
            </footer>

            {!volumeOpen && !calendarOpen && (
              <TopRightWeatherWidget
                weather={weather}
                weatherStatus={weatherStatus}
                tempUnit={tempUnit}
                onToggleTempUnit={toggleTempUnit}
                onRefreshGpsWeather={requestGpsWeather}
                onSelectCityPreset={selectCityPreset}
                open={weatherWidgetOpen}
                onClose={() => setWeatherWidgetOpen(false)}
                variant="desktop"
              />
            )}

            {!volumeOpen && !calendarOpen && (
              <MiniMusicPlayerWidget
                audioState={audioState}
                weather={weather}
                open={musicWidgetOpen}
                onClose={() => setMusicWidgetOpen(false)}
                variant="desktop"
              />
            )}

            <AnimatePresence>
              {volumeOpen && (
                <TrayVolumePopover
                  audioState={audioState}
                  open={volumeOpen}
                  onClose={() => setVolumeOpen(false)}
                  variant="desktop"
                />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {calendarOpen && (
                <TrayDateWeatherPopover
                  now={nowDate}
                  timeFormat={timeFormat}
                  onChangeTimeFormat={setTimeFormat}
                  tempUnit={tempUnit}
                  onToggleTempUnit={toggleTempUnit}
                  weather={weather}
                  weatherStatus={weatherStatus}
                  onRefreshGpsWeather={requestGpsWeather}
                  onSelectCityPreset={selectCityPreset}
                  open={calendarOpen}
                  onClose={() => setCalendarOpen(false)}
                  variant="desktop"
                />
              )}
            </AnimatePresence>

            {/* Moving Retro LCD Glitch & Scanline Overlay inside glass viewport */}
            <RetroLcdOverlay
              mode={lcdMode}
              className="inset-[16.5%_10.6%_5.0%_10.6%] z-[68]"
            />

            {/* Single Unified Transparent-Aperture Console Chassis Plate */}
            <figure className="absolute inset-0 m-0 z-[70] pointer-events-none">
              <img
                src={assetUrl("/assets/plates/console-chassis.png")}
                alt=""
                className="w-full h-full object-fill block"
              />
            </figure>

            {/* Marquee Header dynamically scaled to browser tab size */}
            <header
              style={{
                left: "23.66%",
                top: "1.85%",
                width: "52.68%",
                height: "6.08%",
                zIndex: 75,
              }}
              className="absolute flex items-center justify-center gap-2.5 pointer-events-none"
            >
              <img
                src={assetUrl("/logo.png")}
                alt=""
                className="h-[88%] aspect-square object-contain [image-rendering:pixelated] shrink-0"
              />
              <p
                className="font-marquee font-bold uppercase tracking-[0.04em] leading-none whitespace-nowrap"
                style={{
                  fontSize: "clamp(14px, min(2.05vw, 3.6dvh), 30px)",
                }}
              >
                <span className="text-amber">SHUBAN_OS</span>{" "}
                <span className="text-putty-light">// ARCADE WORKSTATION 2.6</span>
              </p>
            </header>
          </div>
        </div>

        {/* ==================== MOBILE / TABLET < 1024px ==================== */}
        <div className="lg:hidden w-full min-h-screen bg-[#141820] flex flex-col border-x border-[#26313d] select-text">
          <header className="bg-[#0e141b] border-b-2 border-[#273340] px-2 py-2 flex items-center justify-between gap-1.5">
            <Link
              href="/"
              onClick={() => markOsBootedInSpa()}
              className="min-w-0 flex items-center gap-1.5"
            >
              <img
                src={assetUrl("/logo.png")}
                alt="SHUBAN_OS logo"
                className="w-7 h-7 object-contain [image-rendering:pixelated] shrink-0"
              />
              <div className="min-w-0">
                <p className="font-marquee font-bold text-[13px] uppercase tracking-wide truncate leading-tight">
                  <span className="text-amber">SHUBAN_OS</span>{" "}
                  <span className="text-putty-light">// 2.6</span>
                </p>
                <p className="font-mono text-[11px] text-cyan truncate leading-tight">{windowTitle}</p>
              </div>
            </Link>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                data-region="mobile-weather-btn"
                data-active={mobileWeatherOpen}
                onClick={() => {
                  audioManager.playButtonClick();
                  setVolumeOpen(false);
                  setCalendarOpen(false);
                  setMobileWeatherOpen((v) => !v);
                }}
                aria-label="Toggle Mobile Weather Widget"
                className="os-btn px-1.5 py-1 text-[11px] font-ui font-bold flex items-center gap-1 tabular-nums"
              >
                <WeatherConditionIcon
                  code={weather?.weatherCode ?? 1}
                  tempC={weather?.tempC ?? 24}
                  size={11}
                  surface="light"
                />
                <span>
                  {weather
                    ? tempUnit === "C"
                      ? `${weather.tempC}°`
                      : `${Math.round((weather.tempC * 9) / 5 + 32)}°`
                    : "WX"}
                </span>
              </button>
              <button
                type="button"
                data-active={mobileMusicOpen}
                onClick={() => {
                  audioManager.playButtonClick();
                  setVolumeOpen(false);
                  setCalendarOpen(false);
                  setMobileMusicOpen((v) => !v);
                }}
                aria-label="Toggle Mobile Music Player"
                className="os-btn px-1.5 py-1 text-[11px] font-ui font-bold flex items-center gap-1"
              >
                <Music2 size={11} className="text-[#0284c7]" /> BGM
              </button>
              <button
                type="button"
                onClick={cycleLcdMode}
                aria-label="Cycle LCD mode"
                className="os-btn px-2 py-1 text-[11px] font-ui font-bold flex items-center gap-1"
              >
                <Tv size={11} />
              </button>
              <button
                type="button"
                data-active={volumeOpen}
                onClick={() => {
                  audioManager.playButtonClick();
                  setCalendarOpen(false);
                  setVolumeOpen((v) => !v);
                }}
                className="os-btn px-2 py-1 text-[11px] font-ui font-bold flex items-center gap-1"
                aria-label="Open volume mixer"
              >
                <VolumeStatusIcon
                  muted={audioState.muted}
                  bgmVolume={audioState.bgmVolume}
                  sfxVolume={audioState.sfxVolume}
                  size={12}
                />
              </button>
              <button
                type="button"
                data-active={calendarOpen}
                onClick={() => {
                  audioManager.playButtonClick();
                  setVolumeOpen(false);
                  setCalendarOpen((v) => !v);
                }}
                className="os-btn px-2 py-1 text-[11px] font-mono font-bold tabular-nums"
                aria-label="Open calendar and weather"
              >
                {formatTimeDisplay(nowDate, timeFormat, false)}
              </button>
            </div>
          </header>

          <main
            className="relative flex-1 bg-cover bg-center bg-fixed p-3 overflow-y-auto space-y-2.5"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(7,17,23,0.68) 0%, rgba(7,17,23,0.58) 50%, rgba(7,17,23,0.78) 100%), url('${assetUrl("/OS_Wallpaper.jpeg")}')`,
            }}
          >
            <RetroLcdOverlay mode={lcdMode} positioning="fixed" className="inset-0 z-20" />
            {mobileWeatherOpen && (
              <div className="relative z-10">
                <TopRightWeatherWidget
                  weather={weather}
                  weatherStatus={weatherStatus}
                  tempUnit={tempUnit}
                  onToggleTempUnit={toggleTempUnit}
                  onRefreshGpsWeather={requestGpsWeather}
                  onSelectCityPreset={selectCityPreset}
                  open={mobileWeatherOpen}
                  onClose={() => setMobileWeatherOpen(false)}
                  variant="mobile"
                />
              </div>
            )}
            {mobileMusicOpen && (
              <div className="relative z-10">
                <MiniMusicPlayerWidget
                  audioState={audioState}
                  weather={weather}
                  open={mobileMusicOpen}
                  onClose={() => setMobileMusicOpen(false)}
                  variant="mobile"
                />
              </div>
            )}

            <AnimatePresence>
              {volumeOpen && (
                <TrayVolumePopover
                  audioState={audioState}
                  open={volumeOpen}
                  onClose={() => setVolumeOpen(false)}
                  variant="mobile"
                />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {calendarOpen && (
                <TrayDateWeatherPopover
                  now={nowDate}
                  timeFormat={timeFormat}
                  onChangeTimeFormat={setTimeFormat}
                  tempUnit={tempUnit}
                  onToggleTempUnit={toggleTempUnit}
                  weather={weather}
                  weatherStatus={weatherStatus}
                  onRefreshGpsWeather={requestGpsWeather}
                  onSelectCityPreset={selectCityPreset}
                  open={calendarOpen}
                  onClose={() => setCalendarOpen(false)}
                  variant="mobile"
                />
              )}
            </AnimatePresence>
            <div className="os-bevel overflow-hidden relative z-10">
              <div className="bg-[#343d48] text-putty-light px-3 py-1.5 flex items-center justify-between gap-2">
                <span className="font-ui font-bold text-xs uppercase truncate">
                  {windowTitle}
                </span>
                <Link
                  href="/"
                  onClick={() => markOsBootedInSpa()}
                  className="os-btn text-ink px-2 py-0.5 text-[11px] font-ui font-bold"
                >
                  Arcade OS
                </Link>
              </div>
              <div className="bg-[#0d1d23] text-putty-light p-4">{children}</div>
            </div>
          </main>

          <nav
            aria-label="Mobile Navigation"
            className="os-bevel px-2 py-1.5 flex items-center justify-between gap-1 shrink-0"
          >
            <Link
              href="/"
              onClick={() => markOsBootedInSpa()}
              className="os-btn px-2.5 py-1.5 font-ui font-bold text-xs"
            >
              OS Home
            </Link>
            <Link
              href="/about"
              data-active={activeRoute === "/about"}
              className="os-btn flex-1 py-1.5 text-center font-ui font-semibold text-xs"
            >
              About
            </Link>
            <Link
              href="/privacy-policy"
              data-active={activeRoute === "/privacy-policy"}
              className="os-btn flex-1 py-1.5 text-center font-ui font-semibold text-xs"
            >
              Privacy
            </Link>
            <Link
              href="/cookie-policy"
              data-active={activeRoute === "/cookie-policy"}
              className="os-btn flex-1 py-1.5 text-center font-ui font-semibold text-xs"
            >
              Cookies
            </Link>
          </nav>
        </div>
      </div>
    </MotionConfig>
  );
}
