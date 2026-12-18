"use client";

import { assetUrl } from "@/lib/asset-path";

export type TrackCategory = "core" | "seasonal";

export interface BgmTrack {
  id: string;
  title: string;
  shortTitle: string;
  category: TrackCategory;
  seasonTag?: "Summer" | "Winter" | "Rain" | "Coast";
  src: string;
  durationLabel: string;
}

export const BGM_TRACKS: BgmTrack[] = [
  {
    id: "default",
    title: "Default BGM",
    shortTitle: "Default BGM",
    category: "core",
    src: assetUrl("/audio/Default_Bgm.mpeg"),
    durationLabel: "02:40",
  },
  {
    id: "techno",
    title: "Techno Pulse",
    shortTitle: "Techno",
    category: "core",
    src: assetUrl("/audio/Techno.mpeg"),
    durationLabel: "04:03",
  },
  {
    id: "beach",
    title: "Beach Vibes",
    shortTitle: "Beach Vibes",
    category: "core",
    seasonTag: "Coast",
    src: assetUrl("/audio/Beach-Vibes.mpeg"),
    durationLabel: "03:12",
  },
  {
    id: "summer",
    title: "Summer Theme",
    shortTitle: "Summer",
    category: "seasonal",
    seasonTag: "Summer",
    src: assetUrl("/audio/Summer_Theme.mpeg"),
    durationLabel: "01:51",
  },
  {
    id: "winter",
    title: "Winter Theme",
    shortTitle: "Winter",
    category: "seasonal",
    seasonTag: "Winter",
    src: assetUrl("/audio/Winter_Theme.mpeg"),
    durationLabel: "02:10",
  },
  {
    id: "rain",
    title: "Rain Theme",
    shortTitle: "Rain",
    category: "seasonal",
    seasonTag: "Rain",
    src: assetUrl("/audio/Rain_Theme.mpeg"),
    durationLabel: "02:22",
  },
];

export const SFX_ASSETS = {
  bootUp: assetUrl("/audio/OS_BootUp.mpeg"),
  buttonClick: assetUrl("/audio/ButtonsAndIcon_Click.mpeg"),
  miniGameBgm: assetUrl("/audio/Mini_Game_Bgm.mpeg"),
  miniGameLevelBeat: assetUrl("/audio/Mini_Game_Level_Beat.mpeg"),
} as const;

export interface AudioState {
  muted: boolean;
  miniGameMuted: boolean; // Mutes ONLY mini-game SFX & game BGM without touching OS BGM
  bgmVolume: number; // Default 25% so BGM sits gently beneath content & roadmap
  sfxVolume: number; // Default 50% for UI clicks, boot & mini-game SFX
  trackId: string;
  isPlayingMusic: boolean;
  shuffle: boolean;
  currentTimeSec: number;
  durationSec: number;
  miniGameActive: boolean;
  bootActive: boolean;
  blockedByAutoplay: boolean;
}

const DEFAULT_STATE: AudioState = {
  muted: false,
  miniGameMuted: false,
  bgmVolume: 25,
  sfxVolume: 50,
  trackId: "default",
  isPlayingMusic: true,
  shuffle: false,
  currentTimeSec: 0,
  durationSec: 160,
  miniGameActive: false,
  bootActive: false,
  blockedByAutoplay: false,
};

const KEY_MUTED = "shuban_os_sound_muted";
const KEY_GAME_MUTED = "shuban_os_game_muted";
const KEY_BGM_VOL = "shuban_os_bgm_vol";
const KEY_SFX_VOL = "shuban_os_sfx_vol";
const KEY_TRACK = "shuban_os_track";

type StateListener = (state: AudioState) => void;
type AudioControlInteractionListener = () => void;

class OsAudioCoordinator {
  private state: AudioState = { ...DEFAULT_STATE };
  private listeners = new Set<StateListener>();
  private controlListeners = new Set<AudioControlInteractionListener>();

  // Dedicated single-instance HTMLAudioElement channels prevent any sound overlapping itself
  private osBgmAudio: HTMLAudioElement | null = null;
  private miniGameBgmAudio: HTMLAudioElement | null = null;
  private bootAudio: HTMLAudioElement | null = null;
  private clickAudio: HTMLAudioElement | null = null;
  private levelBeatAudio: HTMLAudioElement | null = null;

  private initialized = false;
  private lastClickMs = 0;
  private lastLevelBeatMs = 0;
  private resumeMusicAfterMiniGame = false;
  private unlockListenerAttached = false;

  public hydrateFromStorage() {
    if (typeof window === "undefined" || this.initialized) return;
    this.initialized = true;

    try {
      const m = window.localStorage.getItem(KEY_MUTED);
      const gm = window.localStorage.getItem(KEY_GAME_MUTED);
      const bv = window.localStorage.getItem(KEY_BGM_VOL);
      const sv = window.localStorage.getItem(KEY_SFX_VOL);
      const tr = window.localStorage.getItem(KEY_TRACK);

      if (m === "true") this.state.muted = true;
      if (gm === "true") this.state.miniGameMuted = true;
      if (bv !== null) {
        const parsed = Number.parseInt(bv, 10);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 100) {
          this.state.bgmVolume = parsed;
        }
      }
      if (sv !== null) {
        const parsed = Number.parseInt(sv, 10);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 100) {
          this.state.sfxVolume = parsed;
        }
      }
      if (tr && BGM_TRACKS.some((t) => t.id === tr)) {
        this.state.trackId = tr;
      }
    } catch {
      // ignore storage unavailable
    }

    this.ensureChannels();
    this.attachFirstGestureUnlock();
    this.emit();
  }

  private attachFirstGestureUnlock() {
    if (typeof window === "undefined" || this.unlockListenerAttached) return;
    this.unlockListenerAttached = true;

    const unlock = () => {
      if (this.state.muted) return;
      if (this.state.bootActive && this.bootAudio && this.bootAudio.paused) {
        this.safePlay(this.bootAudio);
      } else if (
        this.state.miniGameActive &&
        !this.state.miniGameMuted &&
        this.miniGameBgmAudio?.paused
      ) {
        this.safePlay(this.miniGameBgmAudio);
      } else if (
        !this.state.bootActive &&
        (!this.state.miniGameActive || this.state.miniGameMuted) &&
        this.state.isPlayingMusic &&
        this.osBgmAudio?.paused
      ) {
        this.syncPlayback();
      }
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };

    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
  }

  private ensureChannels() {
    if (typeof window === "undefined") return;
    if (!this.osBgmAudio) {
      const track = this.getTrack(this.state.trackId);
      const el = new Audio(track.src);
      el.preload = "metadata";
      el.loop = false;
      el.addEventListener("ended", () => {
        this.nextTrack(true);
      });
      el.addEventListener("timeupdate", () => {
        this.state.currentTimeSec = el.currentTime || 0;
        if (el.duration && Number.isFinite(el.duration)) {
          this.state.durationSec = el.duration;
        }
        this.emit();
      });
      el.addEventListener("loadedmetadata", () => {
        if (el.duration && Number.isFinite(el.duration)) {
          this.state.durationSec = el.duration;
          this.emit();
        }
      });
      this.osBgmAudio = el;
    }

    if (!this.miniGameBgmAudio) {
      const el = new Audio(SFX_ASSETS.miniGameBgm);
      el.preload = "metadata";
      el.loop = true;
      this.miniGameBgmAudio = el;
    }

    if (!this.bootAudio) {
      const el = new Audio(SFX_ASSETS.bootUp);
      el.preload = "auto";
      el.loop = false;
      this.bootAudio = el;
    }

    if (!this.clickAudio) {
      const el = new Audio(SFX_ASSETS.buttonClick);
      el.preload = "auto";
      el.loop = false;
      this.clickAudio = el;
    }

    if (!this.levelBeatAudio) {
      const el = new Audio(SFX_ASSETS.miniGameLevelBeat);
      el.preload = "auto";
      el.loop = false;
      this.levelBeatAudio = el;
    }

    this.applyVolumes();
  }

  private getTrack(id: string): BgmTrack {
    return BGM_TRACKS.find((t) => t.id === id) ?? BGM_TRACKS[0];
  }

  private effectiveBgmGain(): number {
    if (this.state.muted) return 0;
    return Math.max(0, Math.min(1, this.state.bgmVolume / 100));
  }

  private effectiveSfxGain(): number {
    if (this.state.muted) return 0;
    return Math.max(0, Math.min(1, this.state.sfxVolume / 100));
  }

  private applyVolumes() {
    const bgm = this.effectiveBgmGain();
    const sfx = this.effectiveSfxGain();
    const gameMuted = this.state.muted || this.state.miniGameMuted;
    if (this.osBgmAudio) this.osBgmAudio.volume = bgm;
    if (this.miniGameBgmAudio) this.miniGameBgmAudio.volume = gameMuted ? 0 : bgm;
    if (this.bootAudio) this.bootAudio.volume = sfx;
    if (this.clickAudio) this.clickAudio.volume = sfx;
    if (this.levelBeatAudio) this.levelBeatAudio.volume = gameMuted ? 0 : sfx;
  }

  private safePlay(audio: HTMLAudioElement) {
    try {
      const promise = audio.play();
      if (promise && typeof promise.then === "function") {
        promise
          .then(() => {
            if (this.state.blockedByAutoplay) {
              this.state.blockedByAutoplay = false;
              this.emit();
            }
          })
          .catch(() => {
            // Browser blocked unmuted autoplay prior to first user click — stay quiet, retry on gesture
            this.state.blockedByAutoplay = true;
            this.emit();
          });
      }
    } catch {
      // ignore playback unavailability
    }
  }

  private syncPlayback() {
    this.ensureChannels();
    this.applyVolumes();

    if (this.state.muted) {
      this.osBgmAudio?.pause();
      this.miniGameBgmAudio?.pause();
      this.bootAudio?.pause();
      return;
    }

    if (this.state.bootActive) {
      // During 6s OS boot, suspend OS BGM and Mini-Game BGM so boot sound stands alone cleanly
      this.osBgmAudio?.pause();
      this.miniGameBgmAudio?.pause();
      return;
    }

    if (this.state.miniGameActive && !this.state.miniGameMuted) {
      // Unmuted mini-game BGM takes priority over desktop BGM so tracks never clash or overlap
      this.osBgmAudio?.pause();
      if (this.state.bgmVolume > 0 && this.miniGameBgmAudio?.paused) {
        this.safePlay(this.miniGameBgmAudio);
      }
      return;
    }

    // Desktop state or Game-Only Mute: stop mini-game loop cleanly while preserving user's OS BGM
    this.miniGameBgmAudio?.pause();

    if (this.state.isPlayingMusic && this.state.bgmVolume > 0 && this.osBgmAudio) {
      if (this.osBgmAudio.paused) {
        this.safePlay(this.osBgmAudio);
      }
    } else {
      this.osBgmAudio?.pause();
    }
  }

  public getState(): AudioState {
    return { ...this.state };
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public onUserAudioControl(listener: AudioControlInteractionListener): () => void {
    this.controlListeners.add(listener);
    return () => {
      this.controlListeners.delete(listener);
    };
  }

  private notifyControlListeners() {
    for (const cb of this.controlListeners) {
      cb();
    }
  }

  private emit() {
    const snap = this.getState();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  private persist() {
    try {
      window.localStorage.setItem(KEY_MUTED, String(this.state.muted));
      window.localStorage.setItem(KEY_GAME_MUTED, String(this.state.miniGameMuted));
      window.localStorage.setItem(KEY_BGM_VOL, String(this.state.bgmVolume));
      window.localStorage.setItem(KEY_SFX_VOL, String(this.state.sfxVolume));
      window.localStorage.setItem(KEY_TRACK, this.state.trackId);
    } catch {
      // ignore
    }
  }

  public setBootActive(active: boolean) {
    this.hydrateFromStorage();
    const changed = this.state.bootActive !== active;
    this.state.bootActive = active;
    if (active) {
      this.osBgmAudio?.pause();
      this.miniGameBgmAudio?.pause();
      if (!this.state.muted && this.bootAudio && this.state.sfxVolume > 0) {
        this.bootAudio.pause();
        this.bootAudio.currentTime = 0;
        this.safePlay(this.bootAudio);
      }
    } else {
      if (this.bootAudio && !this.bootAudio.paused) {
        this.bootAudio.pause();
        this.bootAudio.currentTime = 0;
      }
      if (changed) {
        this.syncPlayback();
      }
    }
    this.emit();
  }

  public playButtonClick() {
    this.hydrateFromStorage();
    if (this.state.muted || this.state.sfxVolume <= 0 || !this.clickAudio) return;
    const now = performance.now();
    // Prevent self-overlap on rapid taps
    if (now - this.lastClickMs < 70) return;
    this.lastClickMs = now;
    this.clickAudio.pause();
    this.clickAudio.currentTime = 0;
    this.clickAudio.volume = this.effectiveSfxGain();
    this.safePlay(this.clickAudio);
  }

  public playMiniGameLevelBeat() {
    this.hydrateFromStorage();
    if (
      this.state.muted ||
      this.state.miniGameMuted ||
      this.state.sfxVolume <= 0 ||
      !this.levelBeatAudio
    ) {
      return;
    }
    const now = performance.now();
    if (now - this.lastLevelBeatMs < 250) return;
    this.lastLevelBeatMs = now;
    this.miniGameBgmAudio?.pause();
    this.levelBeatAudio.pause();
    this.levelBeatAudio.currentTime = 0;
    this.levelBeatAudio.volume = this.effectiveSfxGain();
    this.safePlay(this.levelBeatAudio);
  }

  public setMiniGameActive(active: boolean) {
    this.hydrateFromStorage();
    if (this.state.miniGameActive === active) return;
    if (active) {
      this.resumeMusicAfterMiniGame = this.state.isPlayingMusic;
      this.state.miniGameActive = true;
      if (this.miniGameBgmAudio) {
        this.miniGameBgmAudio.currentTime = 0;
      }
    } else {
      this.state.miniGameActive = false;
      this.miniGameBgmAudio?.pause();
      if (this.resumeMusicAfterMiniGame) {
        this.state.isPlayingMusic = true;
      }
    }
    this.syncPlayback();
    this.emit();
  }

  public selectTrack(trackId: string, autoplay = true) {
    this.hydrateFromStorage();
    const track = this.getTrack(trackId);
    const sameTrack = this.state.trackId === track.id;
    this.state.trackId = track.id;
    if (autoplay) {
      this.state.isPlayingMusic = true;
      if (this.state.muted) {
        this.state.muted = false;
      }
    }
    this.ensureChannels();
    if (this.osBgmAudio) {
      if (!sameTrack || !this.osBgmAudio.src.endsWith(track.src)) {
        this.osBgmAudio.pause();
        this.osBgmAudio.src = track.src;
        this.osBgmAudio.currentTime = 0;
        this.state.currentTimeSec = 0;
      } else if (autoplay && this.osBgmAudio.ended) {
        this.osBgmAudio.currentTime = 0;
      }
    }
    this.persist();
    this.syncPlayback();
    this.emit();
  }

  public togglePlayMusic() {
    this.hydrateFromStorage();
    if (!this.state.isPlayingMusic && this.state.muted) {
      this.state.muted = false;
    }
    this.state.isPlayingMusic = !this.state.isPlayingMusic;
    this.persist();
    this.syncPlayback();
    this.emit();
  }

  public nextTrack(fromEnded = false) {
    this.hydrateFromStorage();
    const idx = BGM_TRACKS.findIndex((t) => t.id === this.state.trackId);
    const nextIdx = (idx + 1) % BGM_TRACKS.length;
    if (this.state.shuffle && BGM_TRACKS.length > 1) {
      const candidates = BGM_TRACKS.filter((t) => t.id !== this.state.trackId);
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      this.selectTrack(chosen.id, fromEnded ? true : this.state.isPlayingMusic);
      return;
    }
    this.selectTrack(BGM_TRACKS[nextIdx].id, fromEnded ? true : this.state.isPlayingMusic);
  }

  public prevTrack() {
    this.hydrateFromStorage();
    const idx = BGM_TRACKS.findIndex((t) => t.id === this.state.trackId);
    const prevIdx = (idx - 1 + BGM_TRACKS.length) % BGM_TRACKS.length;
    this.selectTrack(BGM_TRACKS[prevIdx].id, this.state.isPlayingMusic);
  }

  public toggleShuffle() {
    this.hydrateFromStorage();
    this.state.shuffle = !this.state.shuffle;
    this.emit();
  }

  public seekMusic(seconds: number) {
    if (!this.osBgmAudio || !Number.isFinite(seconds)) return;
    this.osBgmAudio.currentTime = Math.max(0, Math.min(this.osBgmAudio.duration || 300, seconds));
    this.state.currentTimeSec = this.osBgmAudio.currentTime;
    this.emit();
  }

  public setMuted(muted: boolean, notifyGameAutoPause = true) {
    this.hydrateFromStorage();
    this.state.muted = muted;
    this.persist();
    this.syncPlayback();
    this.emit();
    if (notifyGameAutoPause) {
      this.notifyControlListeners();
    }
  }

  public toggleMuted(notifyGameAutoPause = true) {
    this.setMuted(!this.state.muted, notifyGameAutoPause);
  }

  public setMiniGameMuted(muted: boolean) {
    this.hydrateFromStorage();
    this.state.miniGameMuted = muted;
    this.persist();
    this.applyVolumes();
    this.syncPlayback();
    this.emit();
  }

  public toggleMiniGameMuted() {
    this.setMiniGameMuted(!this.state.miniGameMuted);
  }

  public setBgmVolume(vol: number, notifyGameAutoPause = true) {
    this.hydrateFromStorage();
    const clamped = Math.max(0, Math.min(100, Math.round(vol)));
    this.state.bgmVolume = clamped;
    if (clamped > 0 && this.state.muted) {
      this.state.muted = false;
    }
    this.persist();
    this.applyVolumes();
    this.syncPlayback();
    this.emit();
    if (notifyGameAutoPause) {
      this.notifyControlListeners();
    }
  }

  public setSfxVolume(vol: number, notifyGameAutoPause = true) {
    this.hydrateFromStorage();
    const clamped = Math.max(0, Math.min(100, Math.round(vol)));
    this.state.sfxVolume = clamped;
    if (clamped > 0 && this.state.muted) {
      this.state.muted = false;
    }
    this.persist();
    this.applyVolumes();
    this.emit();
    if (notifyGameAutoPause) {
      this.notifyControlListeners();
    }
  }
}

export const audioManager = new OsAudioCoordinator();
