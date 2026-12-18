"use client";

import { audioManager } from "@/lib/audio-manager";

let audioCtx: AudioContext | null = null;
const lastPlayedByKind = new Map<string, number>();
const activeVoiceByKind = new Map<string, OscillatorNode>();

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioContextCtor) {
      audioCtx = new AudioContextCtor();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type RetroSoundKind =
  | "click"
  | "open"
  | "close"
  | "jump"
  | "collect"
  | "stage"
  | "glitch";

export function playRetroSound(kind: RetroSoundKind, enabled = true): void {
  const state = audioManager.getState();
  if (!enabled || state.muted || state.sfxVolume <= 0) return;

  // User-supplied real ButtonsAndIcon_Click SFX replaces synthetic click cleanly without overlap
  if (kind === "click") {
    audioManager.playButtonClick();
    return;
  }

  // Remaining original Web Audio synth cues kept intact, scaled cleanly by SFX volume (default 50%)
  const nowPerf = typeof performance !== "undefined" ? performance.now() : Date.now();
  const prevMs = lastPlayedByKind.get(kind) ?? 0;
  if (nowPerf - prevMs < 65) return;
  lastPlayedByKind.set(kind, nowPerf);

  const ctx = getAudioContext();
  if (!ctx) return;

  // Stop previous active oscillator for this exact sound slot so no effect overlaps itself
  const prevOsc = activeVoiceByKind.get(kind);
  if (prevOsc) {
    try {
      prevOsc.stop();
    } catch {
      // already stopped
    }
    activeVoiceByKind.delete(kind);
  }

  const sfxScale = Math.max(0, Math.min(1, state.sfxVolume / 100));
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  activeVoiceByKind.set(kind, osc);
  osc.onended = () => {
    if (activeVoiceByKind.get(kind) === osc) {
      activeVoiceByKind.delete(kind);
    }
  };

  switch (kind) {
    case "open": {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);
      gain.gain.setValueAtTime(0.08 * sfxScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
      break;
    }
    case "close": {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);
      gain.gain.setValueAtTime(0.075 * sfxScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.1);
      break;
    }
    case "jump": {
      osc.type = "square";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);
      gain.gain.setValueAtTime(0.075 * sfxScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.start(now);
      osc.stop(now + 0.14);
      break;
    }
    case "collect": {
      osc.type = "square";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.05);
      osc.frequency.setValueAtTime(1120, now + 0.1);
      gain.gain.setValueAtTime(0.08 * sfxScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
      break;
    }
    case "stage": {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554.37, now + 0.07);
      osc.frequency.setValueAtTime(659.25, now + 0.14);
      osc.frequency.setValueAtTime(880, now + 0.21);
      gain.gain.setValueAtTime(0.09 * sfxScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.start(now);
      osc.stop(now + 0.35);
      break;
    }
    case "glitch": {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.setValueAtTime(95, now + 0.03);
      gain.gain.setValueAtTime(0.05 * sfxScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.07);
      break;
    }
  }
}
