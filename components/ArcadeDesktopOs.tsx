"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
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
  Tv,
  ExternalLink,
  Code2,
  Plane,
  GitBranch,
  RotateCcw,
  Music2,
} from "lucide-react";
import { PROJECTS, PROFILE, TIMELINE_PHASES, SKILL_GROUPS } from "@/lib/portfolio-data";
import { assetUrl } from "@/lib/asset-path";
import { playRetroSound } from "@/lib/retro-audio";
import { audioManager } from "@/lib/audio-manager";
import {
  markOsBootedInSpa,
  clearOsBootInSpa,
  shouldSkipBootOnSpa,
} from "@/lib/os-session";
import { useOsTelemetry } from "@/lib/use-os-telemetry";
import {
  OsStartGridIcon,
  RoadmapMapIcon,
  EnvMonitorWaveIcon,
  DataPeelLayerIcon,
} from "@/components/OsIcons";
import BootScreenOverlay, { BOOT_DURATION_MS } from "@/components/BootScreenOverlay";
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
import RoadmapWindow from "@/components/RoadmapWindow";
import InteractiveRoadmap from "@/components/InteractiveRoadmap";
import PixelPlaneWindow from "@/components/PixelPlaneWindow";
import { PixelPlaneGame, PixelPlaneInstance } from "@/lib/pixel-plane-game";
import ProjectDemoWindow from "@/components/ProjectDemoWindow";
import OsInfoWindow, { InfoWindowKind } from "@/components/OsInfoWindows";
import RetroLcdOverlay, { LcdMode } from "@/components/RetroLcdOverlay";

type WindowId =
  | "roadmap"
  | "pixel-plane"
  | "about"
  | "timeline"
  | "skills"
  | "contact"
  | "projects"
  | `project:${string}`;

interface ArcadeDesktopOsProps {
  initialOpenInfo?: InfoWindowKind;
  initialProjectId?: string;
}

export default function ArcadeDesktopOs({
  initialOpenInfo,
  initialProjectId,
}: ArcadeDesktopOsProps = {}) {
  // Start with 4s BIOS CRT boot on first cold load, skip when returning from internal routes/deep-links
  const [booting, setBooting] = useState<boolean>(
    () => !initialOpenInfo && !initialProjectId && !shouldSkipBootOnSpa()
  );
  const [bootElapsedMs, setBootElapsedMs] = useState<number>(0);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [lcdMode, setLcdMode] = useState<LcdMode>("glitch");
  const [tabViewport, setTabViewport] = useState({ width: 1366, height: 768 });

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
  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const [musicWidgetOpen, setMusicWidgetOpen] = useState(true);
  const [weatherWidgetOpen, setWeatherWidgetOpen] = useState(
    !initialOpenInfo && !initialProjectId
  );
  const [mobileMusicOpen, setMobileMusicOpen] = useState(false);
  const [mobileWeatherOpen, setMobileWeatherOpen] = useState(true);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const triggerReboot = useCallback(() => {
    clearOsBootInSpa();
    setStartMenuOpen(false);
    setVolumeOpen(false);
    setCalendarOpen(false);
    setBootElapsedMs(0);
    setBooting(true);
    audioManager.playButtonClick();
  }, []);

  // Window manager state — ONLY DEV_ROADMAP.EXE in initial windows (minimized on initial desktop)
  const [openWindows, setOpenWindows] = useState<WindowId[]>(() => {
    const base: WindowId[] = ["roadmap"];
    if (initialOpenInfo) base.push(initialOpenInfo);
    if (initialProjectId) base.push(`project:${initialProjectId}`);
    return base;
  });
  const [minimizedWindows, setMinimizedWindows] = useState<WindowId[]>(() =>
    !initialOpenInfo && !initialProjectId ? ["roadmap"] : []
  );
  const [maximizedWindows, setMaximizedWindows] = useState<WindowId[]>([]);
  const [windowOrder, setWindowOrder] = useState<WindowId[]>(() => {
    const base: WindowId[] = ["roadmap"];
    if (initialOpenInfo) base.push(initialOpenInfo);
    if (initialProjectId) base.push(`project:${initialProjectId}`);
    return base;
  });

  // Mobile active view state (< 1024px)
  const [mobileTab, setMobileTab] = useState<
    "roadmap" | "plane" | "projects" | "about" | "timeline" | "skills" | "contact" | "menu"
  >(
    initialOpenInfo === "about"
      ? "about"
      : initialProjectId
      ? "projects"
      : "roadmap"
  );
  const [mobileProjectId, setMobileProjectId] = useState(
    initialProjectId ?? PROJECTS[0].id
  );
  const [mobileShowIframe, setMobileShowIframe] = useState(false);

  // Sync saved preferences, URL deep-link (?app=), & live clock after mount
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const savedLcd = window.localStorage.getItem("shuban_os_lcd") as LcdMode | null;
        if (savedLcd === "low" || savedLcd === "glitch" || savedLcd === "clean") {
          setLcdMode(savedLcd);
        }

        const params = new URLSearchParams(window.location.search);
        const appParam = params.get("app");
        const forceBoot = params.get("boot") === "1";
        if (appParam) {
          if (!forceBoot) {
            markOsBootedInSpa();
            setBooting(false);
          }
          setMusicWidgetOpen(false);
          setWeatherWidgetOpen(false);
          if (PROJECTS.some((p) => p.id === appParam)) {
            const wId: WindowId = `project:${appParam}`;
            setOpenWindows((prev) => (prev.includes(wId) ? prev : [...prev, wId]));
            setWindowOrder((prev) => [...prev.filter((w) => w !== wId), wId]);
            setStartMenuOpen(false);
            setMobileProjectId(appParam);
            setMobileTab("projects");
          } else if (appParam === "roadmap") {
            setOpenWindows((prev) =>
              prev.includes("roadmap") ? prev : [...prev, "roadmap"]
            );
            setMinimizedWindows((prev) => prev.filter((w) => w !== "roadmap"));
            setWindowOrder((prev) => [
              ...prev.filter((w) => w !== "roadmap"),
              "roadmap",
            ]);
            setStartMenuOpen(false);
            setMobileTab("roadmap");
          } else if (appParam === "timeline") {
            setOpenWindows((prev) => (prev.includes("timeline") ? prev : [...prev, "timeline"]));
            setWindowOrder((prev) => [...prev.filter((w) => w !== "timeline"), "timeline"]);
            setStartMenuOpen(false);
            setMobileTab("timeline");
          } else if (appParam === "skills") {
            setOpenWindows((prev) => (prev.includes("skills") ? prev : [...prev, "skills"]));
            setWindowOrder((prev) => [...prev.filter((w) => w !== "skills"), "skills"]);
            setStartMenuOpen(false);
            setMobileTab("skills");
          } else if (appParam === "contact") {
            setOpenWindows((prev) => (prev.includes("contact") ? prev : [...prev, "contact"]));
            setWindowOrder((prev) => [...prev.filter((w) => w !== "contact"), "contact"]);
            setStartMenuOpen(false);
            setMobileTab("contact");
          } else if (appParam === "pixel-plane") {
            setOpenWindows((prev) =>
              prev.includes("pixel-plane") ? prev : [...prev, "pixel-plane"]
            );
            setWindowOrder((prev) => [
              ...prev.filter((w) => w !== "pixel-plane"),
              "pixel-plane",
            ]);
            setStartMenuOpen(false);
            setMobileTab("plane");
          } else if (
            appParam === "about" ||
            appParam === "projects"
          ) {
            setOpenWindows((prev) => (prev.includes(appParam) ? prev : [...prev, appParam]));
            setWindowOrder((prev) => [...prev.filter((w) => w !== appParam), appParam]);
            setStartMenuOpen(false);
            if (appParam === "projects") setMobileTab("projects");
            else if (appParam === "about") setMobileTab("about");
          }
        }
      } catch {
        // ignore storage failure
      }
    });

    return () => {
      window.cancelAnimationFrame(raf);
    };
  }, []);

  // Dynamically measure open browser tab size (handles all ratios & display sizes without page scroll)
  useEffect(() => {
    const syncViewport = () => {
      setTabViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    syncViewport();
    window.addEventListener("resize", syncViewport);
    window.visualViewport?.addEventListener("resize", syncViewport);
    return () => {
      window.removeEventListener("resize", syncViewport);
      window.visualViewport?.removeEventListener("resize", syncViewport);
    };
  }, []);

  // Drive deterministic 4.0-second BIOS -> SHUBAN_OS boot sequence & boot audio
  useEffect(() => {
    audioManager.setBootActive(booting);
    if (!booting) return;
    const start = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      setBootElapsedMs(elapsed);
      if (elapsed >= BOOT_DURATION_MS) {
        markOsBootedInSpa();
        setBooting(false);
        audioManager.setBootActive(false);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [booting]);

  // Close Start Menu / Popovers on Escape (do NOT skip the 4s boot screen)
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

  const focusWindow = useCallback(
    (id: WindowId) => {
      setOpenWindows((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setMinimizedWindows((prev) => prev.filter((w) => w !== id));
      setWindowOrder((prev) => [...prev.filter((w) => w !== id), id]);
      setStartMenuOpen(false);
      setVolumeOpen(false);
      setCalendarOpen(false);
      setMusicWidgetOpen(false);
      setWeatherWidgetOpen(false);
      audioManager.playButtonClick();
    },
    []
  );

  const minimizeWindow = useCallback(
    (id: WindowId) => {
      setMinimizedWindows((prev) => (prev.includes(id) ? prev : [...prev, id]));
      playRetroSound("click", soundEnabled);
    },
    [soundEnabled]
  );

  const toggleMaximize = useCallback(
    (id: WindowId) => {
      setMaximizedWindows((prev) =>
        prev.includes(id) ? prev.filter((w) => w !== id) : [...prev, id]
      );
      setWindowOrder((prev) => [...prev.filter((w) => w !== id), id]);
      playRetroSound("click", soundEnabled);
    },
    [soundEnabled]
  );

  const closeWindow = useCallback(
    (id: WindowId) => {
      setOpenWindows((prev) => prev.filter((w) => w !== id));
      setMinimizedWindows((prev) => prev.filter((w) => w !== id));
      setMaximizedWindows((prev) => prev.filter((w) => w !== id));
      playRetroSound("close", soundEnabled);
    },
    [soundEnabled]
  );

  const openProjectWindow = useCallback(
    (projectId: string) => {
      focusWindow(`project:${projectId}`);
    },
    [focusWindow]
  );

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

  const getZIndex = (id: WindowId) => {
    const idx = windowOrder.indexOf(id);
    return idx === -1 ? 15 : 15 + idx * 2;
  };

  const activeWindowId = windowOrder[windowOrder.length - 1];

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

  const getWindowPosition = (idx: number): React.CSSProperties => {
    const offsets = [
      { left: "21%", top: "21%", width: "54%", height: "64%" },
      { left: "24%", top: "24%", width: "54%", height: "64%" },
      { left: "27%", top: "22%", width: "52%", height: "63%" },
      { left: "22%", top: "25%", width: "53%", height: "62%" },
    ];
    return offsets[idx % offsets.length];
  };

  const openExtraWindows = openWindows.filter((w) => w !== "roadmap");

  const isShortTab = tabViewport.height < 670;
  const isCompactTab = tabViewport.width < 1180;
  const shortcutGlyphSize = isShortTab ? 28 : 34;

  return (
    <MotionConfig reducedMotion="user">
      <main
        data-viewport-w={tabViewport.width}
        data-viewport-h={tabViewport.height}
        className="w-full min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden bg-void text-putty-light flex flex-col items-center justify-center p-0 lg:p-1.5 select-none"
      >
      {/* ==================== DESKTOP >= 1024px: DYNAMIC TAB-SIZED ARCADE CONSOLE ==================== */}
      <div className="hidden lg:block w-full h-full">
        <div
          data-region="console-frame"
          className="relative w-full h-full overflow-hidden bg-[#13252b] shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setStartMenuOpen(false);
          }}
        >
          {booting ? (
            <BootScreenOverlay
              elapsedMs={bootElapsedMs}
              audioBlocked={audioState.blockedByAutoplay}
              onUnlockAudio={() => audioManager.setBootActive(true)}
              className="absolute inset-[16.2%_10.5%_4.8%_10.5%] z-[66]"
            />
          ) : (
            <>
              {/* 1. Retro Bliss + Bongo Cat OS Wallpaper inside CRT Aperture (Dark-Glazed) */}
              <div
                data-region="crt-phosphor-texture"
            className="absolute inset-[16.2%_10.5%_4.8%_10.5%] overflow-hidden bg-[#0a1418]"
            onClick={() => {
              setStartMenuOpen(false);
              setVolumeOpen(false);
              setCalendarOpen(false);
            }}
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

          {/* 2. Dynamic Desktop Shortcut Rail — wraps cleanly into 2nd column on short tabs */}
          <div
            style={{
              left: "11.5%",
              top: "18.2%",
              bottom: "11.4%",
            }}
            className="absolute z-10 flex flex-col flex-wrap content-start gap-2.5 pointer-events-none"
          >
            <button
              type="button"
              data-region="shortcut-roadmap"
              onClick={() => focusWindow("roadmap")}
              className="pointer-events-auto w-[68px] flex flex-col items-center gap-1 py-1 px-1 text-center rounded-sm hover:bg-[#0a1418]/45 focus-visible:outline focus-visible:outline-1 focus-visible:outline-amber transition-colors"
            >
              <RoadmapMapIcon size={shortcutGlyphSize} />
              <span className="font-ui text-[11px] leading-none text-putty-light bg-[#0a1418]/85 px-1.5 py-[2px] border border-white/15 whitespace-nowrap">
                Roadmap
              </span>
            </button>

            <button
              type="button"
              data-region="shortcut-rexmusic"
              onClick={() => openProjectWindow("rexmusic")}
              className="pointer-events-auto w-[68px] flex flex-col items-center gap-1 py-1 px-1 text-center rounded-sm hover:bg-[#0a1418]/45 focus-visible:outline focus-visible:outline-1 focus-visible:outline-amber transition-colors"
            >
              <span
                style={{ width: shortcutGlyphSize, height: shortcutGlyphSize }}
                className="flex items-center justify-center bg-[#151e34] border border-[#7c6ef2]/80 shadow-sm shrink-0"
              >
                <Music size={isShortTab ? 18 : 22} className="text-[#a29bfe]" />
              </span>
              <span className="font-ui text-[11px] leading-none text-putty-light bg-[#0a1418]/85 px-1.5 py-[2px] border border-white/15">
                RexMusic
              </span>
            </button>

            <button
              type="button"
              data-region="shortcut-astra"
              onClick={() => openProjectWindow("astra")}
              className="pointer-events-auto w-[68px] flex flex-col items-center gap-1 py-1 px-1 text-center rounded-sm hover:bg-[#0a1418]/45 focus-visible:outline focus-visible:outline-1 focus-visible:outline-amber transition-colors"
            >
              <span
                style={{ width: shortcutGlyphSize, height: shortcutGlyphSize }}
                className="flex items-center justify-center bg-[#0d2132] border border-cyan/70 shadow-sm shrink-0"
              >
                <Sparkles size={isShortTab ? 18 : 22} className="text-cyan" />
              </span>
              <span className="font-ui text-[11px] leading-none text-putty-light bg-[#0a1418]/85 px-1.5 py-[2px] border border-white/15">
                Astra
              </span>
            </button>

            <button
              type="button"
              data-region="shortcut-concom"
              onClick={() => openProjectWindow("concom")}
              className="pointer-events-auto w-[68px] flex flex-col items-center gap-1 py-1 px-1 text-center rounded-sm hover:bg-[#0a1418]/45 focus-visible:outline focus-visible:outline-1 focus-visible:outline-amber transition-colors"
            >
              <span
                style={{ width: shortcutGlyphSize, height: shortcutGlyphSize }}
                className="flex items-center justify-center bg-[#233236] border border-putty/70 shadow-sm shrink-0"
              >
                <Archive size={isShortTab ? 18 : 22} className="text-putty-light" />
              </span>
              <span className="font-ui text-[11px] leading-none text-putty-light bg-[#0a1418]/85 px-1.5 py-[2px] border border-white/15">
                ConCom
              </span>
            </button>

            <button
              type="button"
              data-region="shortcut-pixel-plane"
              onClick={() => focusWindow("pixel-plane")}
              className="pointer-events-auto w-[68px] flex flex-col items-center gap-1 py-1 px-1 text-center rounded-sm hover:bg-[#0a1418]/45 focus-visible:outline focus-visible:outline-1 focus-visible:outline-amber transition-colors"
            >
              <span
                style={{ width: shortcutGlyphSize, height: shortcutGlyphSize }}
                className="flex items-center justify-center bg-[#0f1f34] border border-cyan/80 shadow-sm shrink-0"
              >
                <Plane size={isShortTab ? 17 : 20} className="text-amber" />
              </span>
              <span className="font-ui text-[11px] leading-none text-putty-light bg-[#0a1418]/85 px-1.5 py-[2px] border border-white/15 whitespace-nowrap">
                Pixel Plane
              </span>
            </button>
          </div>

          {/* 3. Pre-opened Movable & Maximizable Interactive Roadmap Window */}
          {openWindows.includes("roadmap") && !minimizedWindows.includes("roadmap") && (
            <RoadmapWindow
              isActive={activeWindowId === "roadmap"}
              isMaximized={maximizedWindows.includes("roadmap")}
              zIndex={getZIndex("roadmap")}
              onFocus={() => focusWindow("roadmap")}
              onMinimize={() => minimizeWindow("roadmap")}
              onToggleMaximize={() => toggleMaximize("roadmap")}
              onClose={() => closeWindow("roadmap")}
              onOpenWindow={(win) => focusWindow(win)}
            />
          )}

          {/* 5. Any Additional Opened OS Windows (Pixel Plane, Projects, About, Timeline, Skills, Contact) */}
          {openExtraWindows.map((winId, idx) => {
            if (minimizedWindows.includes(winId)) return null;
            if (winId === "pixel-plane") {
              return (
                <PixelPlaneWindow
                  key={winId}
                  isActive={activeWindowId === winId}
                  isMaximized={maximizedWindows.includes(winId)}
                  zIndex={getZIndex(winId)}
                  onFocus={() => focusWindow(winId)}
                  onMinimize={() => minimizeWindow(winId)}
                  onToggleMaximize={() => toggleMaximize(winId)}
                  onClose={() => closeWindow(winId)}
                  style={{ left: "34%", top: "17.8%", width: "31%", height: "70%" }}
                />
              );
            }
            if (winId.startsWith("project:")) {
              const projId = winId.replace("project:", "");
              const proj = PROJECTS.find((p) => p.id === projId);
              if (!proj) return null;
              return (
                <ProjectDemoWindow
                  key={winId}
                  project={proj}
                  isActive={activeWindowId === winId}
                  isMaximized={maximizedWindows.includes(winId)}
                  zIndex={getZIndex(winId)}
                  initialMode="live"
                  onFocus={() => focusWindow(winId)}
                  onMinimize={() => minimizeWindow(winId)}
                  onToggleMaximize={() => toggleMaximize(winId)}
                  onClose={() => closeWindow(winId)}
                  style={getWindowPosition(idx)}
                />
              );
            }
            const infoKind = winId as InfoWindowKind;
            return (
              <OsInfoWindow
                key={winId}
                kind={infoKind}
                isActive={activeWindowId === winId}
                isMaximized={maximizedWindows.includes(winId)}
                zIndex={getZIndex(winId)}
                onFocus={() => focusWindow(winId)}
                onMinimize={() => minimizeWindow(winId)}
                onToggleMaximize={() => toggleMaximize(winId)}
                onClose={() => closeWindow(winId)}
                onOpenProject={openProjectWindow}
                style={getWindowPosition(idx)}
              />
            );
          })}

          {/* 6. Open Start Menu */}
          <AnimatePresence initial={false}>
            {startMenuOpen && (
              <motion.nav
                aria-label="Start Menu"
                data-region="start-menu"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.14, ease: "easeOut" }}
                style={{
                  left: "11.31%",
                  bottom: "10.3%",
                  width: isCompactTab ? "176px" : "clamp(172px, 14%, 220px)",
                  maxHeight: "71%",
                  zIndex: 55,
                }}
                className="absolute os-bevel flex p-[3px] gap-[3px] overflow-hidden"
              >
                {/* Vertical Vermilion Banner Rail */}
                <div
                  data-region="start-menu-rail"
                  className="w-[26px] bg-[#a93115] flex items-end justify-center px-1 py-2 shrink-0"
                >
                  <span
                    className="font-display font-bold text-[11px] tracking-[0.1em] text-white uppercase whitespace-nowrap leading-none"
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  >
                    SHUBAN_OS
                  </span>
                </div>

                {/* 9 Menu Actions */}
                <ul className="flex-1 flex flex-col justify-between gap-[2px] py-0.5 m-0 list-none overflow-y-auto">
                  <li>
                    <button
                      type="button"
                      data-region="menu-roadmap"
                      onClick={() => focusWindow("roadmap")}
                      className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                    >
                      <GitBranch size={13} className="shrink-0 text-[#0284c7]" />
                      <span className="truncate">Dev Roadmap</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      data-region="menu-pixel-plane"
                      onClick={() => focusWindow("pixel-plane")}
                      className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                    >
                      <Plane size={13} className="shrink-0 text-[#0284c7]" />
                      <span className="truncate">Pixel Plane</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      data-region="menu-projects"
                      onClick={() => focusWindow("projects")}
                      className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                    >
                      <FolderGit2 size={13} className="shrink-0 text-[#b45309]" />
                      <span className="truncate">Projects (6)</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      data-region="menu-about"
                      onClick={() => focusWindow("about")}
                      className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                    >
                      <Info size={13} className="shrink-0" />
                      <span className="truncate">About</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      data-region="menu-timeline"
                      onClick={() => focusWindow("timeline")}
                      className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                    >
                      <Clock size={13} className="shrink-0" />
                      <span className="truncate">Timeline</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      data-region="menu-skills"
                      onClick={() => focusWindow("skills")}
                      className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                    >
                      <Wrench size={13} className="shrink-0" />
                      <span className="truncate">Skills</span>
                    </button>
                  </li>
                  <li>
                    <Link
                      href="/privacy-policy"
                      data-region="menu-privacy"
                      onClick={() => {
                        markOsBootedInSpa();
                        playRetroSound("open", soundEnabled);
                      }}
                      className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                    >
                      <Shield size={13} className="shrink-0" />
                      <span className="truncate">Privacy Policy</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/cookie-policy"
                      data-region="menu-cookie"
                      onClick={() => {
                        markOsBootedInSpa();
                        playRetroSound("open", soundEnabled);
                      }}
                      className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                    >
                      <Cookie size={13} className="shrink-0 text-[#b45309]" />
                      <span className="truncate">Cookie Policy</span>
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      data-region="menu-contact"
                      onClick={() => focusWindow("contact")}
                      className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-ink hover:bg-[#343d48] hover:text-putty-light transition-colors"
                    >
                      <Mail size={13} className="shrink-0" />
                      <span className="truncate">Contact</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      data-region="menu-reboot"
                      onClick={triggerReboot}
                      className="w-full h-[22px] px-1.5 flex items-center gap-1.5 text-left font-ui font-medium text-[12px] leading-none text-[#a93115] hover:bg-[#343d48] hover:text-putty-light transition-colors"
                    >
                      <RotateCcw size={13} className="shrink-0" />
                      <span className="truncate">Reboot OS (4s)</span>
                    </button>
                  </li>
                </ul>
              </motion.nav>
            )}
          </AnimatePresence>

          {/* 7. Bottom Classic OS Flex Taskbar — dynamically scales to any tab width & height */}
          <footer
            data-region="taskbar"
            style={{
              left: "11.2%",
              bottom: "5.2%",
              width: "77.6%",
              height: "max(4.5%, 28px)",
              zIndex: 60,
            }}
            className="absolute bg-[#d4d1c5] border-t border-[#f4f2ea] border-b border-[#595852] rounded-b-[4px] flex items-center justify-between gap-1 px-1 py-[2px]"
          >
            {/* START Button */}
            <button
              type="button"
              data-region="taskbar-start-btn"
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

            {/* Open & Pinned Workspace Windows Strip */}
            <div className="flex-1 min-w-0 h-full flex items-center gap-1">
              {/* Roadmap Minimized / Active Taskbar Tab */}
              {(() => {
                const isOpen = openWindows.includes("roadmap");
                const isMinimized = minimizedWindows.includes("roadmap");
                const isFocused = activeWindowId === "roadmap" && !isMinimized;
                return (
                  <button
                    type="button"
                    data-region="pin-roadmap"
                    data-active={isFocused}
                    onClick={() => {
                      if (isOpen && !isMinimized && isFocused) {
                        minimizeWindow("roadmap");
                      } else {
                        focusWindow("roadmap");
                      }
                    }}
                    className={`flex-1 min-w-0 h-full border px-1.5 flex items-center justify-start gap-1.5 font-ui text-[12px] text-[#1c1e19] leading-none truncate transition-colors ${
                      isFocused
                        ? "bg-[#c6c3b6] border-[#595852] border-b-[#f4f2ea] border-r-[#f4f2ea] font-semibold"
                        : isOpen
                        ? "bg-[#d8d5c9] border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] font-medium"
                        : "bg-[#d8d5c9] border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] font-normal"
                    }`}
                    title={
                      isMinimized
                        ? "Restore DEV_ROADMAP.EXE"
                        : "Focus or minimize DEV_ROADMAP.EXE"
                    }
                  >
                    <GitBranch size={12} className="text-[#0284c7] shrink-0" />
                    <span className="truncate">Roadmap</span>
                  </button>
                );
              })()}

              {/* 6 Pinned Project Tabs */}
              {PROJECTS.map((proj) => {
                const winKey: WindowId = `project:${proj.id}`;
                const isOpen = openWindows.includes(winKey);
                const isFocused =
                  activeWindowId === winKey && !minimizedWindows.includes(winKey);
                const regionId =
                  proj.id === "envmonitor"
                    ? "pin-envmonitor"
                    : proj.id === "datapeel"
                    ? "pin-datapeel"
                    : `pin-${proj.id}`;

                return (
                  <button
                    key={proj.id}
                    type="button"
                    data-region={regionId}
                    data-active={isFocused}
                    onClick={() => openProjectWindow(proj.id)}
                    className={`flex-1 min-w-0 h-full border px-1.5 flex items-center justify-start gap-1.5 font-ui text-[12px] text-[#1c1e19] leading-none truncate transition-colors ${
                      isFocused
                        ? "bg-[#c6c3b6] border-[#595852] border-b-[#f4f2ea] border-r-[#f4f2ea] font-semibold"
                        : isOpen
                        ? "bg-[#d8d5c9] border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] font-medium"
                        : "bg-[#d8d5c9] border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] font-normal"
                    }`}
                    title={`Launch ${proj.name} live demo`}
                  >
                    {renderPinIcon(proj.id)}
                    <span className="truncate">{proj.shortLabel}</span>
                  </button>
                );
              })}

              {/* Pixel Plane Mini-Game Taskbar Tab */}
              <button
                type="button"
                data-region="pin-pixel-plane"
                data-active={
                  activeWindowId === "pixel-plane" &&
                  !minimizedWindows.includes("pixel-plane")
                }
                onClick={() => {
                  if (
                    openWindows.includes("pixel-plane") &&
                    activeWindowId === "pixel-plane" &&
                    !minimizedWindows.includes("pixel-plane")
                  ) {
                    minimizeWindow("pixel-plane");
                  } else {
                    focusWindow("pixel-plane");
                  }
                }}
                className={`flex-1 min-w-0 h-full border px-1.5 flex items-center justify-start gap-1.5 font-ui text-[12px] text-[#1c1e19] leading-none truncate transition-colors ${
                  activeWindowId === "pixel-plane" &&
                  !minimizedWindows.includes("pixel-plane")
                    ? "bg-[#c6c3b6] border-[#595852] border-b-[#f4f2ea] border-r-[#f4f2ea] font-semibold"
                    : "bg-[#d8d5c9] border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] font-medium"
                }`}
                title="Launch PIXEL_PLANE.EXE 3-stage arcade shooter"
              >
                <Plane size={12} className="text-[#0284c7] shrink-0" />
                <span className="truncate">Pixel Plane</span>
              </button>
            </div>

            {/* Right System Tray: BGM Deck Toggle, LCD, Volume Slider, Date/Time & Weather */}
            <div className="shrink-0 h-full flex items-center gap-1">
              <button
                type="button"
                data-region="tray-music"
                data-active={musicWidgetOpen}
                onClick={() => {
                  audioManager.playButtonClick();
                  setVolumeOpen(false);
                  setCalendarOpen(false);
                  setMusicWidgetOpen((v) => !v);
                }}
                title="Show / Hide Mini Music Player (Core & Seasonal Themes)"
                className="h-full px-1.5 bg-[#d8d5c9] border border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] flex items-center justify-center gap-1 font-ui text-[11px] text-[#1c1e19] leading-none font-semibold"
              >
                <Music2 size={12} className="text-[#0284c7] shrink-0" />
                <span className="hidden xl:inline">BGM</span>
              </button>

              <button
                type="button"
                data-region="tray-lcd"
                onClick={cycleLcdMode}
                title={`LCD Display Mode: ${lcdMode.toUpperCase()} (click to cycle GLITCH / LOW / CLEAN)`}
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
                data-region="tray-sound"
                data-active={volumeOpen}
                onClick={() => {
                  audioManager.playButtonClick();
                  setCalendarOpen(false);
                  setVolumeOpen((v) => !v);
                }}
                title="Open Volume Mixer & Mute Controls"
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
                title="Show / Hide Top-Right Weather Widget"
                className="h-full px-1.5 bg-[#d8d5c9] border border-[#6e6b60] border-t-[#f4f2ea] border-l-[#f4f2ea] hover:bg-[#e5e2d7] flex items-center justify-center gap-1 font-ui text-[11px] text-[#1c1e19] leading-none font-semibold tabular-nums"
              >
                {weather ? (
                  <>
                    <WeatherConditionIcon
                      code={weather.weatherCode}
                      tempC={weather.tempC}
                      size={12}
                      surface="light"
                    />
                    <span>
                      {tempUnit === "C"
                        ? `${weather.tempC}°C`
                        : `${Math.round((weather.tempC * 9) / 5 + 32)}°F`}
                    </span>
                  </>
                ) : (
                  <>
                    <WeatherConditionIcon code={1} tempC={24} size={12} surface="light" />
                    <span className="hidden xl:inline">SKY</span>
                  </>
                )}
              </button>

              <button
                type="button"
                data-region="tray-clock"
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

          {/* 7a. Top-Right Weather Widget, Bottom-Right Mini Music Player & Taskbar Popovers */}
          <AnimatePresence>
            {weatherWidgetOpen && (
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
          </AnimatePresence>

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

          {/* 7b. 6-Second Phosphor BIOS Boot Sequence completes cleanly before OS renders */}
            </>
          )}

          {/* 8. Slowly-Moving Retro LCD Glitch & Scanline Overlay */}
          <RetroLcdOverlay
            mode={lcdMode}
            className="inset-[16.5%_10.6%_5.0%_10.6%] z-[68]"
          />

          {/* 9. Unified Single-Image Transparent-Aperture Console Chassis Overlay */}
          <figure
            data-region="console-chassis"
            className="absolute inset-0 m-0 z-[70] pointer-events-none"
          >
            <img
              src={assetUrl("/assets/plates/console-chassis.png")}
              alt=""
              className="w-full h-full object-fill block"
            />
          </figure>

          {/* 10. Marquee Title dynamically scaled to browser tab width & height */}
          <header
            data-region="marquee-title"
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
            <h1
              className="font-marquee font-bold uppercase tracking-[0.04em] leading-none whitespace-nowrap"
              style={{
                fontSize: "clamp(14px, min(2.05vw, 3.6dvh), 30px)",
              }}
            >
              <span className="text-amber">SHUBAN_OS</span>{" "}
              <span className="text-putty-light">// ARCADE WORKSTATION 2.6</span>
            </h1>
          </header>
        </div>
      </div>

      {/* ==================== MOBILE / TABLET < 1024px: HANDHELD ARCADE OS ==================== */}
      <div
        className={`lg:hidden w-full min-h-dvh flex flex-col border-x border-[#26313d] ${
          booting ? "bg-[#000000]" : "bg-[#141820]"
        }`}
      >
        {/* Top Handheld Marquee (hidden during cold 4s boot so screen stays pure black) */}
        {!booting && (
          <header className="bg-[#0e141b] border-b-2 border-[#273340] px-2 py-2 flex items-center justify-between gap-1.5 shrink-0">
            <div className="min-w-0 flex items-center gap-1.5">
              <img
                src={assetUrl("/logo.png")}
                alt="SHUBAN_OS logo"
                className="w-7 h-7 object-contain [image-rendering:pixelated] shrink-0"
              />
              <div className="min-w-0">
                <h1 className="font-marquee font-bold text-[13px] uppercase tracking-wide truncate leading-tight">
                  <span className="text-amber">SHUBAN_OS</span>{" "}
                  <span className="text-putty-light">// 2.6</span>
                </h1>
                <p className="font-mono text-[11px] text-cyan truncate leading-tight">
                  {PROFILE.name}
                </p>
              </div>
            </div>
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
                className="os-btn px-1.5 py-1 text-[11px] font-mono font-bold flex items-center gap-1 tabular-nums"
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
                data-region="mobile-music-btn"
                data-active={mobileMusicOpen}
                onClick={() => {
                  audioManager.playButtonClick();
                  setVolumeOpen(false);
                  setCalendarOpen(false);
                  setMobileMusicOpen((v) => !v);
                }}
                aria-label="Toggle Mobile Music Player"
                className="os-btn px-2 py-1 text-[11px] font-ui font-bold flex items-center gap-1"
              >
                <Music2 size={11} className="text-[#0284c7]" /> BGM
              </button>
              <button
                type="button"
                onClick={cycleLcdMode}
                aria-label="Cycle LCD Mode"
                className="os-btn px-2 py-1 text-[11px] font-ui font-bold flex items-center gap-1"
              >
                <Tv size={11} />
              </button>
              <button
                type="button"
                data-region="mobile-volume-btn"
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
                data-region="mobile-clock-btn"
                data-active={calendarOpen}
                onClick={() => {
                  audioManager.playButtonClick();
                  setVolumeOpen(false);
                  setCalendarOpen((v) => !v);
                }}
                className="os-btn px-2 py-1 text-[11px] font-mono font-bold flex items-center gap-1 tabular-nums"
                aria-label="Open calendar and weather"
              >
                <span>{formatTimeDisplay(nowDate, timeFormat, false)}</span>
              </button>
            </div>
          </header>
        )}

        {/* Handheld CRT Viewport: Pure Black during Boot, Bliss Wallpaper after Boot */}
        <div
          className={`relative flex-1 flex flex-col overflow-y-auto ${
            booting
              ? "bg-[#000000] p-0"
              : "bg-cover bg-center bg-fixed p-2.5 gap-2.5"
          }`}
          style={
            booting
              ? undefined
              : {
                  backgroundImage: `linear-gradient(180deg, rgba(7,17,23,0.68) 0%, rgba(7,17,23,0.58) 50%, rgba(7,17,23,0.78) 100%), url('${assetUrl("/OS_Wallpaper.jpeg")}')`,
                }
          }
        >
          <RetroLcdOverlay mode={lcdMode} positioning="fixed" className="inset-0 z-20" />

          {booting ? (
            <BootScreenOverlay
              elapsedMs={bootElapsedMs}
              audioBlocked={audioState.blockedByAutoplay}
              onUnlockAudio={() => audioManager.setBootActive(true)}
              className="flex-1 min-h-dvh z-10"
            />
          ) : (
            <>
              <AnimatePresence>
                {mobileWeatherOpen && (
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
                )}
              </AnimatePresence>

              {mobileMusicOpen && (
                <MiniMusicPlayerWidget
                  audioState={audioState}
                  weather={weather}
                  open={mobileMusicOpen}
                  onClose={() => setMobileMusicOpen(false)}
                  variant="mobile"
                />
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
          {mobileTab === "roadmap" && (
            <div className="space-y-2.5">
              {/* Interactive Movable Dev Roadmap */}
              <div className="os-bevel flex flex-col overflow-hidden">
                <div className="bg-[#343d48] text-putty-light px-2.5 py-1.5 flex items-center justify-between gap-2">
                  <span className="font-ui font-bold text-xs flex items-center gap-1.5 truncate">
                    <GitBranch size={13} className="text-amber shrink-0" /> DEV_ROADMAP.EXE
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileTab("plane");
                      playRetroSound("open", soundEnabled);
                    }}
                    className="os-btn px-2 py-0.5 text-[11px] font-ui font-bold flex items-center gap-1 shrink-0"
                  >
                    <Plane size={11} className="text-[#0284c7]" /> Pixel Plane
                  </button>
                </div>
                <InteractiveRoadmap
                  variant="mobile"
                  onOpenWindow={(win) => {
                    if (win === "projects") setMobileTab("projects");
                    else if (win === "skills") setMobileTab("skills");
                    else setMobileTab("about");
                  }}
                />
              </div>

              <div className="os-bevel overflow-hidden">
                <div className="bg-[#343d48] text-putty-light px-2.5 py-1 flex items-center justify-between">
                  <span className="font-ui font-bold text-[11px] uppercase">
                    PINNED LIVE DEMOS (6)
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileTab("projects")}
                    className="os-btn text-ink px-2 py-0.5 text-[11px] font-ui font-bold"
                  >
                    Open Explorer
                  </button>
                </div>
                <div className="bg-[#0d1d23] p-2.5 grid grid-cols-2 gap-1.5">
                  {PROJECTS.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        setMobileProjectId(proj.id);
                        setMobileShowIframe(true);
                        setMobileTab("projects");
                        playRetroSound("open", soundEnabled);
                      }}
                      className="os-btn text-ink px-2 py-1.5 flex items-center gap-1.5 text-[11px] font-ui font-semibold truncate text-left"
                    >
                      {renderPinIcon(proj.id)}
                      <span className="truncate">{proj.shortLabel}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mobileTab === "plane" && (
            <MobilePixelPlaneStage />
          )}

          {mobileTab === "projects" && (
            <div className="space-y-2.5">
              {/* Pinned 6-Repo Selector Strip */}
              <div className="grid grid-cols-3 gap-1.5">
                {PROJECTS.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    data-active={mobileProjectId === proj.id}
                    onClick={() => {
                      setMobileProjectId(proj.id);
                      setMobileShowIframe(false);
                      playRetroSound("click", soundEnabled);
                    }}
                    className="os-btn px-2 py-1.5 flex items-center gap-1.5 text-[11px] font-ui font-semibold truncate"
                  >
                    {renderPinIcon(proj.id)}
                    <span className="truncate">{proj.shortLabel}</span>
                  </button>
                ))}
              </div>

              {(() => {
                const activeProj =
                  PROJECTS.find((p) => p.id === mobileProjectId) ?? PROJECTS[0];
                return (
                  <div className="os-bevel flex flex-col overflow-hidden">
                    <div className="bg-[#343d48] text-putty-light px-2.5 py-1.5 flex items-center justify-between">
                      <span className="font-ui font-bold text-xs uppercase truncate">
                        {activeProj.name} — LIVE DEMO
                      </span>
                      <span className="font-mono text-[10px] text-cyan">
                        {activeProj.category}
                      </span>
                    </div>
                    <div className="bg-[#0d1d23] text-putty-light p-3 space-y-2.5">
                      {mobileShowIframe ? (
                        <div className="space-y-2">
                          <div className="w-full h-[320px] border border-[#2a4d59] bg-[#09151a] overflow-hidden isolate">
                            <iframe
                              src={activeProj.liveUrl}
                              title={`${activeProj.name} mobile demo`}
                              allow="fullscreen 'none'"
                              allowFullScreen={false}
                              sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"
                              className="w-full h-full border-0"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setMobileShowIframe(false)}
                            className="os-btn w-full py-1.5 text-xs font-ui font-bold"
                          >
                            Back to Specs
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="font-ui text-xs text-putty">
                            {activeProj.description}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {activeProj.stack.map((s) => (
                              <span
                                key={s}
                                className="px-1.5 py-0.5 bg-[#142830] border border-[#294a56] font-mono text-[10px] text-putty-light"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setMobileShowIframe(true)}
                              className="os-btn py-1.5 text-xs font-ui font-bold"
                            >
                              Preview Live App
                            </button>
                            <a
                              href={activeProj.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="os-btn py-1.5 text-xs font-ui font-bold flex items-center justify-center gap-1"
                            >
                              Open Site <ExternalLink size={11} />
                            </a>
                            <a
                              href={activeProj.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="os-btn py-1.5 text-xs font-ui font-semibold flex items-center justify-center gap-1 col-span-2"
                            >
                              GitHub Source <Code2 size={11} />
                            </a>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {mobileTab === "about" && (
            <div className="os-bevel overflow-hidden">
              <div className="bg-[#343d48] text-putty-light px-2.5 py-1.5 font-ui font-bold text-xs">
                PROFILE &amp; TIMELINE.SYS
              </div>
              <div className="bg-[#0d1d23] text-putty-light p-3 space-y-3 text-xs">
                <p className="font-ui leading-relaxed text-putty">{PROFILE.summary}</p>
                <div className="p-2.5 bg-[#122830] border border-amber/60">
                  <div className="font-display font-bold text-amber">
                    {PROFILE.achievement.title}
                  </div>
                  <div className="font-mono text-[11px] text-putty-light">
                    {PROFILE.achievement.event} — {PROFILE.achievement.detail}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Link href="/about" className="os-btn px-2.5 py-1 font-ui font-bold">
                    Full About Page
                  </Link>
                  <a
                    href={`mailto:${PROFILE.contact.email}`}
                    className="os-btn px-2.5 py-1 font-ui font-semibold"
                  >
                    Email Shuban
                  </a>
                  <a
                    href={PROFILE.contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="os-btn px-2.5 py-1 font-ui font-semibold"
                  >
                    GitHub
                  </a>
                </div>
              </div>
            </div>
          )}

          {mobileTab === "timeline" && (
            <div className="os-bevel overflow-hidden">
              <div className="bg-[#343d48] text-putty-light px-2.5 py-1.5 font-ui font-bold text-xs">
                AI_JOURNEY.LOG — 7 PHASES
              </div>
              <div className="bg-[#0d1d23] text-putty-light p-3 space-y-2 text-xs">
                {TIMELINE_PHASES.map((phase) => (
                  <div key={phase.id} className="p-2.5 bg-[#10232a] border border-[#26424d] space-y-1">
                    <div className="font-display font-bold text-amber">
                      0{phase.id}. {phase.title}
                    </div>
                    <div className="font-mono text-[11px] text-cyan">
                      {phase.date} · {phase.tag}
                    </div>
                    <p className="font-ui text-xs text-putty">{phase.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mobileTab === "skills" && (
            <div className="os-bevel overflow-hidden">
              <div className="bg-[#343d48] text-putty-light px-2.5 py-1.5 font-ui font-bold text-xs">
                SKILLS_MATRIX.SYS
              </div>
              <div className="bg-[#0d1d23] text-putty-light p-3 space-y-2.5 text-xs">
                {SKILL_GROUPS.map((group) => (
                  <div key={group.category} className="p-2.5 bg-[#10232a] border border-[#26424d] space-y-1.5">
                    <div className="font-display font-bold text-amber">{group.category}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.skills.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 bg-[#0b181d] border border-[#294753] font-mono text-[11px] text-putty-light"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mobileTab === "contact" && (
            <div className="os-bevel overflow-hidden">
              <div className="bg-[#343d48] text-putty-light px-2.5 py-1.5 font-ui font-bold text-xs">
                CONTACT_NODE.COM
              </div>
              <div className="bg-[#0d1d23] text-putty-light p-3 space-y-2 text-xs">
                <p className="font-ui text-putty">{PROFILE.contact.ctaNote}</p>
                <a
                  href={`mailto:${PROFILE.contact.email}`}
                  className="os-btn w-full py-2 px-3 font-mono text-xs font-bold flex items-center justify-between"
                >
                  <span>{PROFILE.contact.email}</span>
                  <Mail size={13} />
                </a>
                <a
                  href={PROFILE.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="os-btn w-full py-2 px-3 font-ui text-xs font-bold flex items-center justify-between"
                >
                  <span>github.com/shuban2007</span>
                  <ExternalLink size={13} />
                </a>
                <a
                  href={PROFILE.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="os-btn w-full py-2 px-3 font-ui text-xs font-bold flex items-center justify-between"
                >
                  <span>LinkedIn — Shuban Shinde</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          )}

          {mobileTab === "menu" && (
            <div className="os-bevel p-2 space-y-1.5">
              <div className="bg-[#a93115] text-white px-2.5 py-1 font-display font-bold text-xs uppercase tracking-wider">
                SHUBAN_OS // DIRECTORY
              </div>
              <div className="grid grid-cols-1 gap-1">
                <button
                  type="button"
                  onClick={() => setMobileTab("roadmap")}
                  className="os-btn px-3 py-2 text-left font-ui text-xs font-semibold flex items-center gap-2"
                >
                  <GitBranch size={14} className="text-[#0284c7]" /> Dev Roadmap (7 Stages)
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab("plane")}
                  className="os-btn px-3 py-2 text-left font-ui text-xs font-semibold flex items-center gap-2"
                >
                  <Plane size={14} className="text-[#0284c7]" /> Pixel Plane (3-Stage Shooter)
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab("projects")}
                  className="os-btn px-3 py-2 text-left font-ui text-xs font-semibold flex items-center gap-2"
                >
                  <FolderGit2 size={14} /> All 6 Live Project Demos
                </button>
                <Link
                  href="/about"
                  className="os-btn px-3 py-2 text-left font-ui text-xs font-semibold flex items-center gap-2"
                >
                  <Info size={14} /> About Shuban Shinde
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileTab("timeline")}
                  className="os-btn px-3 py-2 text-left font-ui text-xs font-semibold flex items-center gap-2"
                >
                  <Clock size={14} /> Timeline (7 Phases)
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab("skills")}
                  className="os-btn px-3 py-2 text-left font-ui text-xs font-semibold flex items-center gap-2"
                >
                  <Wrench size={14} /> Skills Matrix
                </button>
                <Link
                  href="/privacy-policy"
                  className="os-btn px-3 py-2 text-left font-ui text-xs font-semibold flex items-center gap-2"
                >
                  <Shield size={14} /> Privacy Policy
                </Link>
                <Link
                  href="/cookie-policy"
                  className="os-btn px-3 py-2 text-left font-ui text-xs font-semibold flex items-center gap-2"
                >
                  <Cookie size={14} /> Cookie Policy
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileTab("contact")}
                  className="os-btn px-3 py-2 text-left font-ui text-xs font-semibold flex items-center gap-2"
                >
                  <Mail size={14} /> Contact Shuban
                </button>
                <button
                  type="button"
                  onClick={triggerReboot}
                  className="os-btn px-3 py-2 text-left font-ui text-xs font-bold text-[#a93115] flex items-center gap-2"
                >
                  <RotateCcw size={14} /> Reboot OS (4s)
                </button>
              </div>
            </div>
          )}
            </>
          )}
        </div>

        {/* Handheld Bottom Taskbar */}
        {!booting && (
        <nav
          aria-label="Mobile OS Taskbar"
          className="os-bevel px-1.5 py-1.5 flex items-center justify-between gap-1 shrink-0"
        >
          <button
            type="button"
            data-active={mobileTab === "menu"}
            onClick={() => setMobileTab(mobileTab === "menu" ? "roadmap" : "menu")}
            className="os-btn px-2 py-1.5 flex items-center gap-1 font-ui font-bold text-[11px] shrink-0"
          >
            <OsStartGridIcon size={12} /> START
          </button>
          <button
            type="button"
            data-active={mobileTab === "roadmap"}
            onClick={() => setMobileTab("roadmap")}
            className="os-btn flex-1 py-1.5 font-ui font-semibold text-[11px]"
          >
            Roadmap
          </button>
          <button
            type="button"
            data-active={mobileTab === "plane"}
            onClick={() => setMobileTab("plane")}
            className="os-btn flex-1 py-1.5 font-ui font-semibold text-[11px]"
          >
            Plane
          </button>
          <button
            type="button"
            data-active={mobileTab === "projects"}
            onClick={() => setMobileTab("projects")}
            className="os-btn flex-1 py-1.5 font-ui font-semibold text-[11px]"
          >
            Apps (6)
          </button>
          <button
            type="button"
            data-active={mobileTab === "about"}
            onClick={() => setMobileTab("about")}
            className="os-btn flex-1 py-1.5 font-ui font-semibold text-[11px]"
          >
            About
          </button>
        </nav>
        )}
      </div>
    </main>
    </MotionConfig>
  );
}

function MobilePixelPlaneStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<PixelPlaneInstance | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const instance = PixelPlaneGame.init(el, {});
    gameRef.current = instance;
    return () => {
      instance.destroy();
      gameRef.current = null;
    };
  }, []);

  return (
    <div data-region="mobile-pixel-plane" className="os-bevel flex flex-col overflow-hidden">
      <div className="bg-[#343d48] text-putty-light px-2.5 py-1.5 flex items-center justify-between gap-2">
        <span className="font-ui font-bold text-xs flex items-center gap-1.5">
          <Plane size={13} className="text-cyan" /> PIXEL_PLANE.EXE
        </span>
        <button
          type="button"
          onClick={() => gameRef.current?.pause()}
          className="os-btn px-2 py-0.5 text-[11px] font-ui font-bold shrink-0"
        >
          Pause Menu
        </button>
      </div>
      <div className="bg-[#060f16] p-2.5 flex flex-col items-center">
        <div
          ref={stageRef}
          id="pixel-plane-game-mobile"
          className="w-full max-w-[320px] aspect-[9/16] max-h-[72dvh] mx-auto border border-[#2a4d59] bg-[#000000]"
          style={{ userSelect: "none", touchAction: "none" }}
        />
        <p className="font-mono text-[12px] text-putty mt-2 text-center">
          Touch drag to move · Mute or volume sliders auto-pause into Pause Menu
        </p>
      </div>
    </div>
  );
}
