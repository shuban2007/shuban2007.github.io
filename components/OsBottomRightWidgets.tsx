"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Music2,
  ChevronUp,
  ChevronDown,
  X,
  Volume2,
  Volume1,
  VolumeX,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  RefreshCw,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
} from "lucide-react";
import { AudioState, BGM_TRACKS, audioManager } from "@/lib/audio-manager";
import {
  WeatherTelemetry,
  WeatherStatus,
  CITY_FALLBACK_PRESETS,
} from "@/lib/weather-location";

export function formatTimeDisplay(
  date: Date,
  format: "12h" | "24h",
  includeSeconds = false
): string {
  const hrs = date.getHours();
  const mins = String(date.getMinutes()).padStart(2, "0");
  const secs = String(date.getSeconds()).padStart(2, "0");
  if (format === "24h") {
    const hh = String(hrs).padStart(2, "0");
    return includeSeconds ? `${hh}:${mins}:${secs}` : `${hh}:${mins}`;
  }
  const suffix = hrs >= 12 ? "PM" : "AM";
  const h12 = hrs % 12 === 0 ? 12 : hrs % 12;
  return includeSeconds
    ? `${h12}:${mins}:${secs} ${suffix}`
    : `${h12}:${mins} ${suffix}`;
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
  });
}

export function WeatherConditionIcon({
  code,
  tempC,
  size = 13,
  surface = "dark",
  className = "",
}: {
  code: number;
  tempC: number;
  size?: number;
  surface?: "dark" | "light";
  className?: string;
}) {
  const colors =
    surface === "light"
      ? {
          amber: "text-[#b45309]",
          cyan: "text-[#0369a1]",
          neutral: "text-[#1e293b]",
          muted: "text-[#475569]",
        }
      : {
          amber: "text-amber",
          cyan: "text-cyan",
          neutral: "text-putty-light",
          muted: "text-putty",
        };
  if (code >= 95) return <CloudLightning size={size} className={`${colors.amber} ${className}`} />;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return <CloudRain size={size} className={`${colors.cyan} ${className}`} />;
  }
  if ((code >= 71 && code <= 77) || code >= 85 || tempC <= 8) {
    return <CloudSnow size={size} className={`${colors.neutral} ${className}`} />;
  }
  if (code === 45 || code === 48) {
    return <CloudFog size={size} className={`${colors.muted} ${className}`} />;
  }
  if (code === 2 || code === 3) {
    return <Cloud size={size} className={`${colors.neutral} ${className}`} />;
  }
  return <Sun size={size} className={`${colors.amber} ${className}`} />;
}

export function VolumeStatusIcon({
  muted,
  bgmVolume,
  sfxVolume,
  size = 13,
  className = "",
}: {
  muted: boolean;
  bgmVolume: number;
  sfxVolume: number;
  size?: number;
  className?: string;
}) {
  if (muted || (bgmVolume === 0 && sfxVolume === 0)) {
    return <VolumeX size={size} className={`text-[#a93115] ${className}`} />;
  }
  if (Math.max(bgmVolume, sfxVolume) < 40) {
    return <Volume1 size={size} className={`text-[#059669] ${className}`} />;
  }
  return <Volume2 size={size} className={`text-[#059669] ${className}`} />;
}

/* ==================== BOTTOM-RIGHT MINI MUSIC PLAYER ==================== */

interface MiniMusicPlayerWidgetProps {
  audioState: AudioState;
  weather: WeatherTelemetry | null;
  open: boolean;
  onClose?: () => void;
  variant?: "desktop" | "mobile";
}

export function MiniMusicPlayerWidget({
  audioState,
  weather,
  open,
  onClose,
  variant = "desktop",
}: MiniMusicPlayerWidgetProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scaffoldTab, setScaffoldTab] = useState<"all" | "core" | "seasonal">("all");

  if (!open) return null;

  const activeTrack =
    BGM_TRACKS.find((t) => t.id === audioState.trackId) ?? BGM_TRACKS[0];

  const filteredTracks = BGM_TRACKS.filter((t) =>
    scaffoldTab === "all" ? true : t.category === scaffoldTab
  );

  const pct =
    audioState.durationSec > 0
      ? Math.min(100, Math.max(0, (audioState.currentTimeSec / audioState.durationSec) * 100))
      : 0;

  const formatMmSs = (sec: number) => {
    const clean = Math.max(0, Math.floor(sec));
    const m = String(Math.floor(clean / 60)).padStart(2, "0");
    const s = String(clean % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const suggestedTrack = weather
    ? BGM_TRACKS.find((t) => t.id === weather.seasonSuggestion)
    : null;

  return (
    <section
      aria-label="OS_AUDIO.EXE Mini Music Deck"
      data-region={variant === "desktop" ? "mini-music-player" : "mobile-music-player"}
      style={
        variant === "desktop"
          ? {
              right: "11.5%",
              bottom: "10.6%",
              width: "clamp(250px, 21vw, 304px)",
              zIndex: 63,
            }
          : undefined
      }
      className={
        variant === "desktop"
          ? "absolute os-bevel flex flex-col overflow-hidden text-ink shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
          : "os-bevel flex flex-col overflow-hidden text-ink w-full shrink-0"
      }
    >
      {/* Classic Putty Title Bar */}
      <div className="mx-[2px] mt-[2px] h-[22px] px-1.5 bg-[#343d48] text-putty-light flex items-center justify-between gap-1.5 select-none">
        <div className="flex items-center gap-1.5 min-w-0">
          <Music2 size={12} className="text-amber shrink-0" />
          <span className="font-ui font-bold text-[11px] tracking-wide uppercase truncate">
            AUDIO_DECK.EXE
          </span>
          {audioState.miniGameActive && (
            <span className="px-1 bg-[#123338] border border-cyan/50 font-mono text-[11px] leading-none text-cyan shrink-0">
              GAME BGM
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-region="music-drawer-toggle"
            onClick={() => {
              audioManager.playButtonClick();
              setDrawerOpen((v) => !v);
            }}
            aria-label={drawerOpen ? "Collapse track library" : "Expand seasonal & theme tracks"}
            className="os-btn px-1.5 h-[16px] text-[11px] font-ui font-bold flex items-center gap-0.5"
          >
            <span>Themes</span>
            {drawerOpen ? <ChevronDown size={11} /> : <ChevronUp size={11} />}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={() => {
                audioManager.playButtonClick();
                onClose();
              }}
              aria-label="Hide Mini Music Player"
              className="os-btn w-[16px] h-[16px] flex items-center justify-center"
            >
              <X size={11} />
            </button>
          )}
        </div>
      </div>

      {/* Expandable Scaffolded Track Selector (Core vs Seasonal Themes) */}
      <AnimatePresence initial={false}>
        {drawerOpen && (
          <motion.div
            data-region="music-scaffold-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mx-[3px] mt-[3px] bg-[#09151a] border border-[#24434e] text-putty-light overflow-hidden"
          >
            {/* Scaffolding Category Tabs */}
            <div className="p-1.5 bg-[#0e1f26] border-b border-[#1d3944] flex items-center gap-1">
              {(
                [
                  { id: "all", label: "All (6)" },
                  { id: "core", label: "Core" },
                  { id: "seasonal", label: "Seasonal" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  data-region={`music-scaffold-${tab.id}`}
                  data-active={scaffoldTab === tab.id}
                  onClick={() => {
                    audioManager.playButtonClick();
                    setScaffoldTab(tab.id);
                  }}
                  className="os-btn flex-1 py-0.5 text-[11px] font-ui font-semibold text-center"
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Weather Season Quick Sync */}
            {suggestedTrack && suggestedTrack.id !== audioState.trackId && (
              <div className="px-2 py-1 bg-[#10262b] border-b border-[#1d3944] flex items-center justify-between gap-1.5 font-mono text-[11px]">
                <span className="text-cyan truncate">
                  {weather?.conditionLabel}: {suggestedTrack.shortTitle}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playButtonClick();
                    audioManager.selectTrack(suggestedTrack.id, true);
                  }}
                  className="os-btn px-1.5 py-0.5 text-[11px] font-bold shrink-0"
                >
                  Sync
                </button>
              </div>
            )}

            {/* Track List */}
            <ul className="max-h-[146px] overflow-y-auto divide-y divide-[#152d36] m-0 p-0 list-none">
              {filteredTracks.map((tr) => {
                const isCurrent = tr.id === audioState.trackId;
                return (
                  <li key={tr.id}>
                    <button
                      type="button"
                      data-region={`music-track-${tr.id}`}
                      data-active={isCurrent}
                      onClick={() => {
                        audioManager.playButtonClick();
                        audioManager.selectTrack(tr.id, true);
                      }}
                      className={`w-full px-2 py-1.5 flex items-center justify-between gap-2 text-left transition-colors ${
                        isCurrent
                          ? "bg-[#152f38] text-amber font-semibold"
                          : "text-putty-light hover:bg-[#10232b]"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 min-w-0 font-ui text-[12px]">
                        <span
                          className={`w-1.5 h-1.5 shrink-0 ${
                            isCurrent ? "bg-amber" : "bg-[#2e5563]"
                          }`}
                        />
                        <span className="truncate">{tr.title}</span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
                        {tr.seasonTag && (
                          <span className="px-1 bg-[#091519] border border-[#284a57] text-cyan">
                            {tr.seasonTag}
                          </span>
                        )}
                        <span className="text-putty">{tr.durationLabel}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Compact Player Body */}
      <div className="m-[3px] p-2 bg-[#0d1d23] border border-[#274450] text-putty-light space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p
              data-region="music-now-playing"
              className="font-ui font-bold text-[12px] text-amber leading-tight truncate"
            >
              {audioState.miniGameActive
                ? "Mini-Game Soundtrack"
                : activeTrack.title}
            </p>
            <p className="font-mono text-[11px] text-cyan leading-tight truncate">
              {audioState.muted
                ? "MUTED"
                : audioState.miniGameActive
                ? "LOOPING · PIXEL_PLANE"
                : activeTrack.seasonTag
                ? `${activeTrack.seasonTag.toUpperCase()} THEME · VOL ${audioState.bgmVolume}%`
                : `CORE BGM · VOL ${audioState.bgmVolume}%`}
            </p>
          </div>

          <span className="font-mono text-[11px] text-putty tabular-nums shrink-0">
            {formatMmSs(audioState.currentTimeSec)} / {activeTrack.durationLabel}
          </span>
        </div>

        {/* Clickable Seek Bar */}
        <div
          role="slider"
          aria-label="Track playback position"
          aria-valuemin={0}
          aria-valuemax={Math.round(audioState.durationSec || 100)}
          aria-valuenow={Math.round(audioState.currentTimeSec)}
          tabIndex={0}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            audioManager.seekMusic(frac * (audioState.durationSec || 100));
          }}
          className="w-full h-2 bg-[#060f13] border border-[#22424f] cursor-pointer relative overflow-hidden"
        >
          <div
            className="h-full bg-cyan transition-[width] duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Transport Buttons */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              data-region="music-prev-btn"
              onClick={() => {
                audioManager.playButtonClick();
                audioManager.prevTrack();
              }}
              aria-label="Previous song"
              className="os-btn px-1.5 py-1 flex items-center justify-center"
            >
              <SkipBack size={12} />
            </button>
            <button
              type="button"
              data-region="music-play-btn"
              onClick={() => {
                audioManager.playButtonClick();
                audioManager.togglePlayMusic();
              }}
              aria-label={audioState.isPlayingMusic && !audioState.muted ? "Pause music" : "Play music"}
              className="os-btn px-2.5 py-1 flex items-center gap-1 font-ui font-bold text-[11px]"
            >
              {audioState.isPlayingMusic && !audioState.muted && !audioState.blockedByAutoplay ? (
                <>
                  <Pause size={12} /> Pause
                </>
              ) : (
                <>
                  <Play size={12} /> Play
                </>
              )}
            </button>
            <button
              type="button"
              data-region="music-next-btn"
              onClick={() => {
                audioManager.playButtonClick();
                audioManager.nextTrack();
              }}
              aria-label="Next song"
              className="os-btn px-1.5 py-1 flex items-center justify-center"
            >
              <SkipForward size={12} />
            </button>
          </div>

          <button
            type="button"
            data-region="music-shuffle-btn"
            data-active={audioState.shuffle}
            onClick={() => {
              audioManager.playButtonClick();
              audioManager.toggleShuffle();
            }}
            aria-label="Toggle shuffle"
            className="os-btn px-2 py-1 flex items-center gap-1 font-ui font-semibold text-[11px]"
          >
            <Shuffle size={11} />
            <span>{audioState.shuffle ? "Shuf:ON" : "Shuffle"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

/* ==================== VOLUME MIXER POPOVER ==================== */

interface TrayVolumePopoverProps {
  audioState: AudioState;
  open: boolean;
  onClose: () => void;
  variant?: "desktop" | "mobile";
}

export function TrayVolumePopover({
  audioState,
  open,
  onClose,
  variant = "desktop",
}: TrayVolumePopoverProps) {
  if (!open) return null;

  return (
    <motion.section
      aria-label="Volume Mixer"
      data-region="volume-popover"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
      style={
        variant === "desktop"
          ? {
              right: "11.5%",
              bottom: "10.6%",
              width: "242px",
              zIndex: 64,
            }
          : undefined
      }
      className={
        variant === "desktop"
          ? "absolute os-bevel flex flex-col overflow-hidden text-ink shadow-[0_14px_34px_rgba(0,0,0,0.72)]"
          : "fixed right-2.5 top-[54px] w-[min(92vw,280px)] z-50 os-bevel flex flex-col overflow-hidden text-ink shadow-[0_14px_34px_rgba(0,0,0,0.72)]"
      }
    >
      <div className="mx-[2px] mt-[2px] h-[22px] px-2 bg-[#343d48] text-putty-light flex items-center justify-between select-none">
        <span className="font-ui font-bold text-[11px] uppercase tracking-wide flex items-center gap-1.5">
          <Volume2 size={12} className="text-amber" /> AUDIO MIXER
        </span>
        <button
          type="button"
          onClick={() => {
            audioManager.playButtonClick();
            onClose();
          }}
          aria-label="Close audio mixer"
          className="os-btn w-[16px] h-[16px] flex items-center justify-center"
        >
          <X size={11} />
        </button>
      </div>

      <div className="m-[3px] p-3 bg-[#0d1d23] border border-[#274450] text-putty-light space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-cyan">MASTER OUTPUT</span>
          <button
            type="button"
            data-region="volume-mute-toggle"
            data-active={audioState.muted}
            onClick={() => audioManager.toggleMuted(true)}
            className="os-btn px-2 py-1 text-[11px] font-ui font-bold flex items-center gap-1"
          >
            <VolumeStatusIcon
              muted={audioState.muted}
              bgmVolume={audioState.bgmVolume}
              sfxVolume={audioState.sfxVolume}
              size={12}
            />
            <span>{audioState.muted ? "Unmute All" : "Mute All"}</span>
          </button>
        </div>

        {/* Music & BGM Slider (25% default) */}
        <label className="block space-y-1">
          <span className="flex items-center justify-between font-ui text-[12px] text-putty-light">
            <span>Music &amp; BGM</span>
            <span className="font-mono text-[11px] text-amber tabular-nums">
              {audioState.muted ? "0%" : `${audioState.bgmVolume}%`}
            </span>
          </span>
          <input
            type="range"
            data-region="slider-bgm-volume"
            min={0}
            max={100}
            step={1}
            value={audioState.muted ? 0 : audioState.bgmVolume}
            onChange={(e) => audioManager.setBgmVolume(Number(e.target.value), true)}
            className="w-full accent-[#e59f28] cursor-pointer"
          />
        </label>

        {/* Mini-Game & UI SFX Slider (50% default) */}
        <label className="block space-y-1">
          <span className="flex items-center justify-between font-ui text-[12px] text-putty-light">
            <span>Game &amp; OS SFX</span>
            <span className="font-mono text-[11px] text-cyan tabular-nums">
              {audioState.muted ? "0%" : `${audioState.sfxVolume}%`}
            </span>
          </span>
          <input
            type="range"
            data-region="slider-sfx-volume"
            min={0}
            max={100}
            step={1}
            value={audioState.muted ? 0 : audioState.sfxVolume}
            onChange={(e) => audioManager.setSfxVolume(Number(e.target.value), true)}
            className="w-full accent-[#38d5d8] cursor-pointer"
          />
        </label>

        <p className="font-ui text-[12px] text-putty/85 leading-snug">
          Defaults: BGM 25% · Game SFX 50%. Changing volume auto-pauses active mini-games.
        </p>
      </div>
    </motion.section>
  );
}

/* ==================== TOP-RIGHT LIVE WEATHER WIDGET ==================== */

interface TopRightWeatherWidgetProps {
  weather: WeatherTelemetry | null;
  weatherStatus: WeatherStatus;
  tempUnit: "C" | "F";
  onToggleTempUnit: () => void;
  onRefreshGpsWeather: () => void;
  onSelectCityPreset: (city: { label: string; lat: number; lon: number }) => void;
  open: boolean;
  onClose?: () => void;
  variant?: "desktop" | "mobile";
}

export function TopRightWeatherWidget({
  weather,
  weatherStatus,
  tempUnit,
  onToggleTempUnit,
  onRefreshGpsWeather,
  onSelectCityPreset,
  open,
  onClose,
  variant = "desktop",
}: TopRightWeatherWidgetProps) {
  if (!open) return null;

  const formattedTemp = weather
    ? tempUnit === "C"
      ? `${weather.tempC}°C`
      : `${Math.round((weather.tempC * 9) / 5 + 32)}°F`
    : "--°";

  const seasonTrack = weather
    ? BGM_TRACKS.find((t) => t.id === weather.seasonSuggestion)
    : null;

  return (
    <motion.section
      aria-label="WEATHER.SYS Live Desktop Weather"
      data-region={variant === "desktop" ? "top-right-weather-widget" : "mobile-weather-widget"}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      style={
        variant === "desktop"
          ? {
              right: "11.5%",
              top: "18.2%",
              width: "clamp(228px, 19.5vw, 268px)",
              zIndex: 63,
            }
          : undefined
      }
      className={
        variant === "desktop"
          ? "absolute os-bevel flex flex-col overflow-hidden text-ink shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
          : "os-bevel flex flex-col overflow-hidden text-ink w-full shrink-0"
      }
    >
      {/* Classic Putty Title Bar */}
      <div className="mx-[2px] mt-[2px] h-[24px] px-1.5 bg-[#343d48] text-putty-light flex items-center justify-between gap-1.5 select-none">
        <div className="flex items-center gap-1.5 min-w-0">
          {weather ? (
            <WeatherConditionIcon
              code={weather.weatherCode}
              tempC={weather.tempC}
              size={12}
              className="shrink-0"
            />
          ) : (
            <Sun size={12} className="text-amber shrink-0" />
          )}
          <span className="font-ui font-bold text-[11px] tracking-wide uppercase truncate">
            WEATHER.SYS
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-region="weather-widget-unit-btn"
            onClick={() => {
              audioManager.playButtonClick();
              onToggleTempUnit();
            }}
            aria-label="Toggle Celsius or Fahrenheit"
            className="os-btn px-2 h-[18px] text-[11px] font-mono font-bold leading-none flex items-center justify-center"
          >
            °{tempUnit}
          </button>
          <button
            type="button"
            data-region="weather-widget-gps-btn"
            onClick={() => {
              audioManager.playButtonClick();
              onRefreshGpsWeather();
            }}
            title="Detect your GPS location and live weather"
            aria-label="Refresh GPS weather"
            className="os-btn px-1.5 h-[18px] text-[11px] font-ui font-bold leading-none flex items-center justify-center gap-0.5"
          >
            <RefreshCw size={10} /> GPS
          </button>
          {onClose && (
            <button
              type="button"
              data-region="weather-widget-close-btn"
              onClick={() => {
                audioManager.playButtonClick();
                onClose();
              }}
              aria-label="Hide Weather Widget"
              className="os-btn w-[18px] h-[18px] leading-none flex items-center justify-center"
            >
              <X size={11} />
            </button>
          )}
        </div>
      </div>

      {/* Weather Content Body */}
      <div className="m-[3px] p-2.5 bg-[#0d1d23] border border-[#274450] text-putty-light space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {weather ? (
              <WeatherConditionIcon
                code={weather.weatherCode}
                tempC={weather.tempC}
                size={26}
                className="shrink-0"
              />
            ) : (
              <Sun size={26} className="text-amber shrink-0" />
            )}
            <div className="min-w-0">
              <p
                data-region="weather-widget-temp"
                className="font-display font-bold text-lg text-amber leading-none tabular-nums"
              >
                {formattedTemp}
              </p>
              <p className="font-ui text-[12px] text-putty-light leading-tight mt-0.5 truncate">
                {weather
                  ? weather.conditionLabel
                  : weatherStatus === "locating"
                  ? "Fetching sky data..."
                  : "Awaiting GPS access"}
              </p>
            </div>
          </div>

          {seasonTrack && (
            <button
              type="button"
              data-region="weather-widget-sync-btn"
              onClick={() => {
                audioManager.playButtonClick();
                audioManager.selectTrack(seasonTrack.id, true);
              }}
              className="os-btn px-2 py-1 text-[11px] font-ui font-bold shrink-0"
              title={`Play matching ${seasonTrack.title}`}
            >
              Sync {seasonTrack.shortTitle}
            </button>
          )}
        </div>

        <div className="pt-1.5 border-t border-[#1d3944] flex items-center justify-between gap-2 font-mono text-[11px]">
          <span className="text-cyan flex items-center gap-1 min-w-0 truncate">
            <MapPin size={11} className="text-amber shrink-0" />
            <span className="truncate">
              {weather
                ? weather.locationLabel
                : weatherStatus === "locating"
                ? "Locating via browser..."
                : "Tap GPS or pick city"}
            </span>
          </span>
          {weather && (
            <span className="text-putty shrink-0 tabular-nums">
              {weather.source === "gps" ? "GPS" : "CITY"} · {weather.updatedAtLabel}
            </span>
          )}
        </div>

        {!weather && (
          <div className="grid grid-cols-2 gap-1 pt-0.5">
            {CITY_FALLBACK_PRESETS.map((city) => (
              <button
                key={city.label}
                type="button"
                data-region={`weather-city-${city.label.split(",")[0].toLowerCase()}`}
                onClick={() => {
                  audioManager.playButtonClick();
                  onSelectCityPreset(city);
                }}
                className="os-btn px-1.5 py-1 text-[11px] font-ui font-semibold truncate"
              >
                {city.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}

/* ==================== DATE, CALENDAR, TIME FORMAT & WEATHER POPOVER ==================== */

interface TrayDateWeatherPopoverProps {
  now: Date;
  timeFormat: "12h" | "24h";
  onChangeTimeFormat: (fmt: "12h" | "24h") => void;
  tempUnit: "C" | "F";
  onToggleTempUnit: () => void;
  weather: WeatherTelemetry | null;
  weatherStatus: WeatherStatus;
  onRefreshGpsWeather: () => void;
  onSelectCityPreset: (city: { label: string; lat: number; lon: number }) => void;
  open: boolean;
  onClose: () => void;
  variant?: "desktop" | "mobile";
}

export function TrayDateWeatherPopover({
  now,
  timeFormat,
  onChangeTimeFormat,
  tempUnit,
  onToggleTempUnit,
  weather,
  weatherStatus,
  onRefreshGpsWeather,
  onSelectCityPreset,
  open,
  onClose,
  variant = "desktop",
}: TrayDateWeatherPopoverProps) {
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const calendarCells = useMemo(() => {
    const firstDow = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null }> = [];
    for (let i = 0; i < firstDow; i++) cells.push({ day: null });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d });
    return cells;
  }, [viewYear, viewMonth]);

  if (!open) return null;

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const isCurrentMonth =
    viewYear === now.getFullYear() && viewMonth === now.getMonth();

  const shiftMonth = (delta: number) => {
    audioManager.playButtonClick();
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const formattedTemp = weather
    ? tempUnit === "C"
      ? `${weather.tempC}°C`
      : `${Math.round((weather.tempC * 9) / 5 + 32)}°F`
    : "--";

  const seasonTrackMatch = weather
    ? BGM_TRACKS.find((t) => t.id === weather.seasonSuggestion)
    : null;

  return (
    <motion.section
      aria-label="Date, Calendar & Weather"
      data-region="calendar-weather-popover"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
      style={
        variant === "desktop"
          ? {
              right: "11.5%",
              bottom: "10.6%",
              width: "294px",
              zIndex: 64,
            }
          : undefined
      }
      className={
        variant === "desktop"
          ? "absolute os-bevel flex flex-col overflow-hidden text-ink shadow-[0_14px_34px_rgba(0,0,0,0.72)]"
          : "fixed right-2.5 top-[54px] w-[min(94vw,320px)] max-h-[82dvh] overflow-y-auto z-50 os-bevel flex flex-col text-ink shadow-[0_14px_34px_rgba(0,0,0,0.72)]"
      }
    >
      <div className="mx-[2px] mt-[2px] h-[22px] px-2 bg-[#343d48] text-putty-light flex items-center justify-between select-none shrink-0">
        <span className="font-ui font-bold text-[11px] uppercase tracking-wide flex items-center gap-1.5">
          <CalendarIcon size={12} className="text-amber" /> DATE · CALENDAR · WEATHER
        </span>
        <button
          type="button"
          onClick={() => {
            audioManager.playButtonClick();
            onClose();
          }}
          aria-label="Close calendar and weather panel"
          className="os-btn w-[16px] h-[16px] flex items-center justify-center"
        >
          <X size={11} />
        </button>
      </div>

      <div className="m-[3px] p-2.5 bg-[#0d1d23] border border-[#274450] text-putty-light space-y-2.5">
        {/* Live Clock + 12H/24H Format Switch */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1d3944]">
          <div>
            <p
              data-region="popover-clock-readout"
              className="font-mono font-bold text-base text-amber leading-none tabular-nums"
            >
              {formatTimeDisplay(now, timeFormat, true)}
            </p>
            <p className="font-ui text-[11px] text-putty mt-1">
              {now.toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              data-region="time-fmt-12h"
              data-active={timeFormat === "12h"}
              onClick={() => {
                audioManager.playButtonClick();
                onChangeTimeFormat("12h");
              }}
              className="os-btn px-1.5 py-0.5 text-[11px] font-ui font-bold"
            >
              12H
            </button>
            <button
              type="button"
              data-region="time-fmt-24h"
              data-active={timeFormat === "24h"}
              onClick={() => {
                audioManager.playButtonClick();
                onChangeTimeFormat("24h");
              }}
              className="os-btn px-1.5 py-0.5 text-[11px] font-ui font-bold"
            >
              24H
            </button>
          </div>
        </div>

        {/* Interactive Monthly Calendar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className="font-ui font-bold text-[12px] text-cyan">
              {monthTitle}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="os-btn px-1 py-0.5"
              >
                <ChevronLeft size={12} />
              </button>
              <button
                type="button"
                onClick={() => {
                  audioManager.playButtonClick();
                  setViewYear(now.getFullYear());
                  setViewMonth(now.getMonth());
                }}
                className="os-btn px-1.5 py-0.5 text-[11px] font-ui font-semibold"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="os-btn px-1 py-0.5"
              >
                <ChevronRight size={12} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-mono text-[11px] text-putty/80">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-mono text-[11px]">
            {calendarCells.map((cell, idx) => {
              const isToday = isCurrentMonth && cell.day === now.getDate();
              return (
                <span
                  key={idx}
                  className={`py-0.5 border ${
                    cell.day === null
                      ? "border-transparent"
                      : isToday
                      ? "bg-amber text-ink font-bold border-[#f4f2ea]"
                      : "bg-[#091519] text-putty-light border-[#1d3944]"
                  }`}
                >
                  {cell.day ?? ""}
                </span>
              );
            })}
          </div>
        </div>

        {/* Location & Live Weather Card */}
        <div
          data-region="weather-telemetry-card"
          className="p-2 bg-[#091519] border border-[#22414e] space-y-2"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-mono text-[11px] text-cyan flex items-center gap-1 min-w-0 truncate">
              <MapPin size={12} className="text-amber shrink-0" />
              <span className="truncate">
                {weather
                  ? weather.locationLabel
                  : weatherStatus === "locating"
                  ? "Detecting GPS location..."
                  : "Location permission needed"}
              </span>
            </span>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  audioManager.playButtonClick();
                  onToggleTempUnit();
                }}
                className="os-btn px-1.5 py-0.5 text-[11px] font-mono font-bold"
              >
                °{tempUnit}
              </button>
              <button
                type="button"
                data-region="weather-refresh-btn"
                onClick={() => {
                  audioManager.playButtonClick();
                  onRefreshGpsWeather();
                }}
                title="Request browser geolocation and refresh weather"
                className="os-btn px-1.5 py-0.5 text-[11px] font-ui font-semibold flex items-center gap-1"
              >
                <RefreshCw size={11} /> GPS
              </button>
            </div>
          </div>

          {weather ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <WeatherConditionIcon
                  code={weather.weatherCode}
                  tempC={weather.tempC}
                  size={20}
                />
                <div>
                  <p className="font-display font-bold text-sm text-putty-light leading-none">
                    {formattedTemp}
                  </p>
                  <p className="font-ui text-[11px] text-putty">
                    {weather.conditionLabel}
                  </p>
                </div>
              </div>

              {seasonTrackMatch && (
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playButtonClick();
                    audioManager.selectTrack(seasonTrackMatch.id, true);
                  }}
                  className="os-btn px-2 py-1 text-[11px] font-ui font-bold shrink-0"
                >
                  Play {seasonTrackMatch.shortTitle}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-1.5">
              <p className="font-ui text-[12px] text-putty/90">
                Allow location access via GPS above or choose a sample city:
              </p>
              <div className="grid grid-cols-2 gap-1">
                {CITY_FALLBACK_PRESETS.map((city) => (
                  <button
                    key={city.label}
                    type="button"
                    onClick={() => {
                      audioManager.playButtonClick();
                      onSelectCityPreset(city);
                    }}
                    className="os-btn px-1.5 py-1 text-[11px] font-ui font-semibold truncate"
                  >
                    {city.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
