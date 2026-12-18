/**
 * Retro 3-Stage Pixel Plane Mini-Game — Self-Contained Canvas Engine
 * Internal resolution: 180x320 (9:16), crisp pixelated scaling, offscreen procedural
 * bitmaps, Web Audio SFX + OS AudioCoordinator BGM/Level-Beat channels, localStorage: `pixel_plane_highscore`.
 */
import { audioManager } from "@/lib/audio-manager";

export interface PixelPlaneOptions {
  initialMuted?: boolean;
  onMuteChange?: (muted: boolean) => void;
  onHighScoreChange?: (score: number) => void;
}

export interface PixelPlaneInstance {
  destroy: () => void;
  setMuted: (muted: boolean) => void;
  isMuted: () => boolean;
  pause: () => void;
  resume: () => void;
}

type GameState =
  | "TITLE"
  | "PLAYING"
  | "PAUSED"
  | "BOSS_WARNING"
  | "STAGE_CLEAR"
  | "VICTORY"
  | "GAME_OVER";

type EnemyKind = "E1" | "E2" | "E3" | "E4" | "E5" | "E6";
type PickupKind = "P" | "H";

interface SpritePair {
  normal: HTMLCanvasElement;
  flash: HTMLCanvasElement;
  w: number;
  h: number;
}

interface Player {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  tier: 1 | 2 | 3;
  invulnTimer: number;
  fireCooldown: number;
}

interface PlayerBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface EnemyBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
}

interface Enemy {
  kind: EnemyKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  flashTimer: number;
  age: number;
  phaseTimer: number;
  firedSpecial: boolean;
  baseX: number;
  scoreVal: number;
}

interface Boss {
  stage: 1 | 2 | 3;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  flashTimer: number;
  age: number;
  attackTimer: number;
  patternStep: number;
  spiralAngle: number;
  dir: number;
}

interface Pickup {
  kind: PickupKind;
  x: number;
  y: number;
  vy: number;
  age: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface BgItem {
  x: number;
  y: number;
  speed: number;
  w: number;
  h: number;
  color: string;
  variant: number;
}

const VIRTUAL_W = 180;
const VIRTUAL_H = 320;
const STORAGE_KEY = "pixel_plane_highscore";
const STAGE_DURATION_SEC = 38;

const PALETTE: Record<string, string> = {
  "0": "",
  "1": "#000000",
  "2": "#1d2b53",
  "3": "#7e2553",
  "4": "#008751",
  "5": "#ab5236",
  "6": "#5f574f",
  "7": "#c2c3c7",
  "8": "#fff1e8",
  "9": "#ff004d",
  A: "#ffa300",
  B: "#ffec27",
  C: "#00e436",
  D: "#29adff",
  E: "#83769c",
  F: "#ffccaa",
};

// Compact 4x6 pixel bitmap font (covers A-Z, 0-9, and symbols used in HUD/screens)
const BITMAP_FONT: Record<string, number[]> = {
  A: [0b0110, 0b1001, 0b1111, 0b1001, 0b1001, 0b0000],
  B: [0b1110, 0b1001, 0b1110, 0b1001, 0b1110, 0b0000],
  C: [0b0111, 0b1000, 0b1000, 0b1000, 0b0111, 0b0000],
  D: [0b1110, 0b1001, 0b1001, 0b1001, 0b1110, 0b0000],
  E: [0b1111, 0b1000, 0b1110, 0b1000, 0b1111, 0b0000],
  F: [0b1111, 0b1000, 0b1110, 0b1000, 0b1000, 0b0000],
  G: [0b0111, 0b1000, 0b1011, 0b1001, 0b0111, 0b0000],
  H: [0b1001, 0b1001, 0b1111, 0b1001, 0b1001, 0b0000],
  I: [0b1110, 0b0100, 0b0100, 0b0100, 0b1110, 0b0000],
  J: [0b0011, 0b0001, 0b0001, 0b1001, 0b0110, 0b0000],
  K: [0b1001, 0b1010, 0b1100, 0b1010, 0b1001, 0b0000],
  L: [0b1000, 0b1000, 0b1000, 0b1000, 0b1111, 0b0000],
  M: [0b1001, 0b1111, 0b1111, 0b1001, 0b1001, 0b0000],
  N: [0b1001, 0b1101, 0b1011, 0b1001, 0b1001, 0b0000],
  O: [0b0110, 0b1001, 0b1001, 0b1001, 0b0110, 0b0000],
  P: [0b1110, 0b1001, 0b1110, 0b1000, 0b1000, 0b0000],
  Q: [0b0110, 0b1001, 0b1001, 0b1011, 0b0111, 0b0000],
  R: [0b1110, 0b1001, 0b1110, 0b1010, 0b1001, 0b0000],
  S: [0b0111, 0b1000, 0b0110, 0b0001, 0b1110, 0b0000],
  T: [0b1111, 0b0100, 0b0100, 0b0100, 0b0100, 0b0000],
  U: [0b1001, 0b1001, 0b1001, 0b1001, 0b0110, 0b0000],
  V: [0b1001, 0b1001, 0b1001, 0b0110, 0b0110, 0b0000],
  W: [0b1001, 0b1001, 0b1111, 0b1111, 0b1001, 0b0000],
  X: [0b1001, 0b0110, 0b0110, 0b0110, 0b1001, 0b0000],
  Y: [0b1001, 0b1001, 0b0110, 0b0100, 0b0100, 0b0000],
  Z: [0b1111, 0b0010, 0b0100, 0b1000, 0b1111, 0b0000],
  "0": [0b0110, 0b1011, 0b1101, 0b1001, 0b0110, 0b0000],
  "1": [0b0100, 0b1100, 0b0100, 0b0100, 0b1110, 0b0000],
  "2": [0b1110, 0b0001, 0b0110, 0b1000, 0b1111, 0b0000],
  "3": [0b1110, 0b0001, 0b0110, 0b0001, 0b1110, 0b0000],
  "4": [0b1001, 0b1001, 0b1111, 0b0001, 0b0001, 0b0000],
  "5": [0b1111, 0b1000, 0b1110, 0b0001, 0b1110, 0b0000],
  "6": [0b0111, 0b1000, 0b1110, 0b1001, 0b0110, 0b0000],
  "7": [0b1111, 0b0001, 0b0010, 0b0100, 0b0100, 0b0000],
  "8": [0b0110, 0b1001, 0b0110, 0b1001, 0b0110, 0b0000],
  "9": [0b0110, 0b1001, 0b0111, 0b0001, 0b1110, 0b0000],
  ":": [0b0000, 0b0100, 0b0000, 0b0100, 0b0000, 0b0000],
  "-": [0b0000, 0b0000, 0b1110, 0b0000, 0b0000, 0b0000],
  "+": [0b0000, 0b0100, 0b1110, 0b0100, 0b0000, 0b0000],
  "!": [0b0100, 0b0100, 0b0100, 0b0000, 0b0100, 0b0000],
  "/": [0b0001, 0b0010, 0b0100, 0b1000, 0b0000, 0b0000],
  ".": [0b0000, 0b0000, 0b0000, 0b0000, 0b0100, 0b0000],
  " ": [0b0000, 0b0000, 0b0000, 0b0000, 0b0000, 0b0000],
};

function drawBitmapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  align: "left" | "center" | "right" = "left",
  scale = 1,
  shadow = true
) {
  const upper = text.toUpperCase();
  const charW = 5 * scale;
  const totalW = Math.max(0, upper.length * charW - scale);
  let startX = Math.round(x);
  if (align === "center") startX = Math.round(x - totalW / 2);
  else if (align === "right") startX = Math.round(x - totalW);
  const startY = Math.round(y);

  for (let i = 0; i < upper.length; i++) {
    const rows = BITMAP_FONT[upper[i]] ?? BITMAP_FONT[" "];
    const gx = startX + i * charW;
    if (shadow) {
      ctx.fillStyle = "#000000";
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 4; c++) {
          if ((rows[r] >> (3 - c)) & 1) {
            ctx.fillRect(gx + c * scale + scale, startY + r * scale + scale, scale, scale);
          }
        }
      }
    }
    ctx.fillStyle = color;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 4; c++) {
        if ((rows[r] >> (3 - c)) & 1) {
          ctx.fillRect(gx + c * scale, startY + r * scale, scale, scale);
        }
      }
    }
  }
}

function buildSpriteFromGrid(rows: string[]): SpritePair {
  const h = rows.length;
  const w = rows[0].length;
  const normal = document.createElement("canvas");
  normal.width = w;
  normal.height = h;
  const nCtx = normal.getContext("2d")!;
  nCtx.imageSmoothingEnabled = false;

  const flash = document.createElement("canvas");
  flash.width = w;
  flash.height = h;
  const fCtx = flash.getContext("2d")!;
  fCtx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x] || ".";
      if (ch === "." || ch === "0") continue;
      const col = PALETTE[ch] || "#fff1e8";
      nCtx.fillStyle = col;
      nCtx.fillRect(x, y, 1, 1);
      fCtx.fillStyle = "#fff1e8";
      fCtx.fillRect(x, y, 1, 1);
    }
  }
  return { normal, flash, w, h };
}

function expandSymSprite(halfRows: string[]): string[] {
  return halfRows.map((left) => left + left.split("").reverse().join(""));
}

function createAllSprites() {
  // 16x16 Player Fighter (crisp sleek silver/cyan/amber jet)
  const player = buildSpriteFromGrid(
    expandSymSprite([
      ".......1",
      "......18",
      "......1D",
      ".....18D",
      ".....17E",
      "....177E",
      "...178DD",
      "..17E88B",
      ".177777E",
      "1A77E77E",
      "1B77.177",
      ".11..167",
      ".....16.",
      "....1A..",
      "....19..",
      "........",
    ])
  );

  // 16x16 E1 Scout
  const E1 = buildSpriteFromGrid(
    expandSymSprite([
      "........",
      ".....16.",
      "....1677",
      "...17899",
      "..16779A",
      ".1667777",
      "16766677",
      ".1166677",
      "...16667",
      "....167E",
      ".....17E",
      ".....1A.",
      "......19",
      ".......1",
      "........",
      "........",
    ])
  );

  // 16x16 E2 Swooper
  const E2 = buildSpriteFromGrid(
    expandSymSprite([
      "........",
      ".1....1.",
      "13...1E.",
      "1E1.1EE7",
      ".1E1E997",
      ".1EEEE7B",
      "..13EE77",
      "..113E7E",
      "...1333E",
      "....13EE",
      ".....13E",
      ".....19.",
      "......1.",
      "........",
      "........",
      "........",
    ])
  );

  // 16x16 E3 Interceptor (sharp dart-wing diver)
  const E3 = buildSpriteFromGrid(
    expandSymSprite([
      ".......1",
      "......1A",
      "......19",
      ".....19B",
      "....1699",
      "...1679A",
      "..1677A1",
      ".167761.",
      "197761..",
      "11761...",
      "..11....",
      ".....16.",
      "....169.",
      "....1A..",
      ".....1..",
      "........",
    ])
  );

  // 16x16 E4 Turret (armored platform)
  const E4 = buildSpriteFromGrid(
    expandSymSprite([
      "........",
      "..111111",
      ".1666677",
      "16777766",
      "1679A76E",
      "167AB76E",
      "16777766",
      "16666666",
      ".1661666",
      "..111166",
      ".....177",
      ".....19A",
      ".....11.",
      "........",
      "........",
      "........",
    ])
  );

  // 16x16 E5 Heavy Bomber (broad twin-engine gunship)
  const E5 = buildSpriteFromGrid(
    expandSymSprite([
      "........",
      "...111..",
      "..16771.",
      ".1667761",
      "166A9767",
      "169BA767",
      "16666677",
      "16777778",
      "16788777",
      ".1166667",
      "..19A67E",
      "..11.179",
      ".....169",
      "......11",
      "........",
      "........",
    ])
  );

  // 16x16 E6 Kamikaze Drone
  const E6 = buildSpriteFromGrid(
    expandSymSprite([
      "........",
      "....1...",
      "...191..",
      "..19A91.",
      ".19ABA91",
      "198BB891",
      ".166661.",
      "..16761.",
      "..16961.",
      "...191..",
      "...1A1..",
      "....1B..",
      "....19..",
      ".....1..",
      "........",
      "........",
    ])
  );

  // 8x8 Pickups: [P] Power & [H] Repair
  const pickupP = buildSpriteFromGrid([
    ".111111.",
    "1AAAAAA1",
    "1ABBBB11",
    "1AB11BA1",
    "1ABBBB11",
    "1AB11111",
    "1ABAAAA1",
    ".111111.",
  ]);
  const pickupH = buildSpriteFromGrid([
    ".111111.",
    "1CCCCCC1",
    "1CC88CC1",
    "1C8888C1",
    "1C8888C1",
    "1CC88CC1",
    "1CCCCCC1",
    ".111111.",
  ]);

  // 7x6 Heart icon (full & empty)
  const heartFull = buildSpriteFromGrid([
    ".11.11.",
    "1991991",
    "1989991",
    "1999991",
    ".19991.",
    "..111..",
  ]);
  const heartEmpty = buildSpriteFromGrid([
    ".11.11.",
    "1661661",
    "1666661",
    "1666661",
    ".16661.",
    "..111..",
  ]);

  // Boss 1: Gunboat Carrier (32x32)
  const boss1 = buildSpriteFromGrid(
    expandSymSprite([
      "................",
      "...........11111",
      "..........166667",
      ".........1677778",
      "....111..1679A77",
      "...16761.167AB76",
      "..16777611666666",
      ".167887761677777",
      "166777776677D777",
      "169A7776667DD776",
      "1666666666677666",
      ".16777766666666.",
      "..167A966777761.",
      "...16666679A761.",
      "....1111666661..",
      ".......1677761..",
      ".......167961...",
      ".......16661....",
      "........111.....",
      ".......19A91....",
      ".......1ABA1....",
      "........111.....",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
    ])
  );

  // Boss 2: Twin-Rotor Fortress (40x32)
  const boss2 = buildSpriteFromGrid(
    expandSymSprite([
      "....................",
      "..111111............",
      ".18877881.....1111..",
      "1776666771...155551.",
      "1667BB7661..15FF5561",
      ".16666661..15F99F561",
      "..167761...155AA5561",
      "..167761..1666666661",
      ".1677776116777777761",
      "167888776677E88E7761",
      "167777776677E99E7761",
      "16666666666666666661",
      ".1677A966667777A961.",
      "..1666666116666661..",
      "...111111..167761...",
      "...........169A61...",
      "...........16B961...",
      "............1111....",
      "...19A1......191....",
      "...1ABA1............",
      "....111.............",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
    ])
  );

  // Boss 3: Sky Dreadnought (48x36)
  const boss3 = buildSpriteFromGrid(
    expandSymSprite([
      "........................",
      ".............11111111111",
      "............166667777666",
      "...........167777888776E",
      "....1111...167D88DDD876E",
      "...13EE31..167DD999DD766",
      "..13E77E31.16779ABA97766",
      ".13E7887E31166798B897666",
      "13E77DD77E36666699966667",
      "136677776666777666667777",
      "1369A66A966678D77777D877",
      ".16666666666777777777766",
      "..13E77E31166679A77A9661",
      "...133331..166666666661.",
      "....19A1....1677777761..",
      "....1B91.....169AA961...",
      ".....11.......16BB61....",
      "..............169961....",
      "...............1111.....",
      "......19A1.....1AA1.....",
      "......111......1991.....",
      "................11......",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
    ])
  );

  return {
    player,
    E1,
    E2,
    E3,
    E4,
    E5,
    E6,
    pickupP,
    pickupH,
    heartFull,
    heartEmpty,
    boss1,
    boss2,
    boss3,
  };
}

class RetroSynth {
  private ctx: AudioContext | null = null;
  public muted: boolean;
  private lastVoiceMs = new Map<string, number>();
  private activeOsc = new Map<string, OscillatorNode>();

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AC) this.ctx = new AC();
  }

  private beep(
    slot: string,
    minGapMs: number,
    freq: number,
    endFreq: number,
    dur: number,
    type: OscillatorType = "square",
    baseVol = 0.08
  ) {
    const audioSnap = audioManager.getState();
    const sfxScale = Math.max(0, Math.min(1, audioSnap.sfxVolume / 100));
    if (this.muted || audioSnap.muted || sfxScale <= 0 || !this.ctx) return;
    if (this.ctx.state === "suspended") void this.ctx.resume();

    const nowMs = performance.now();
    const prev = this.lastVoiceMs.get(slot) ?? 0;
    if (nowMs - prev < minGapMs) return;
    this.lastVoiceMs.set(slot, nowMs);

    const prevOsc = this.activeOsc.get(slot);
    if (prevOsc) {
      try {
        prevOsc.stop();
      } catch {
        // already stopped
      }
      this.activeOsc.delete(slot);
    }

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      gain.gain.setValueAtTime(baseVol * sfxScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.activeOsc.set(slot, osc);
      osc.onended = () => {
        if (this.activeOsc.get(slot) === osc) this.activeOsc.delete(slot);
      };
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch {
      // ignore audio glitches
    }
  }

  public shoot() {
    this.beep("shoot", 65, 780, 260, 0.055, "square", 0.055);
  }
  public hit() {
    this.beep("hit", 50, 280, 110, 0.05, "triangle", 0.075);
  }
  public explosion() {
    this.beep("explosion", 80, 180, 48, 0.19, "sawtooth", 0.1);
  }
  public pickup() {
    this.beep("pickup", 70, 520, 980, 0.14, "square", 0.09);
  }
  public damage() {
    this.beep("damage", 120, 160, 62, 0.24, "sawtooth", 0.12);
  }
  public warning() {
    this.beep("warning", 150, 440, 220, 0.25, "square", 0.095);
  }

  public close() {
    try {
      void this.ctx?.close();
    } catch {
      // ignore
    }
    this.ctx = null;
  }
}

export const PixelPlaneGame = {
  init(containerElement: HTMLElement, options: PixelPlaneOptions = {}): PixelPlaneInstance {
    // Inject clean responsive pixelated wrapper inside container
    containerElement.innerHTML = "";
    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    wrapper.style.width = "100%";
    wrapper.style.height = "100%";
    wrapper.style.aspectRatio = "9 / 16";
    wrapper.style.maxHeight = "80vh";
    wrapper.style.margin = "0 auto";
    wrapper.style.userSelect = "none";
    wrapper.style.touchAction = "none";
    wrapper.style.backgroundColor = "#000000";
    wrapper.style.overflow = "hidden";

    const canvas = document.createElement("canvas");
    canvas.width = VIRTUAL_W;
    canvas.height = VIRTUAL_H;
    canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", "Retro 3-Stage Pixel Plane Mini-Game");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.imageRendering = "pixelated";
    canvas.style.touchAction = "none";
    canvas.style.cursor = "crosshair";

    // Top-right corner utility controls (Pause + Auto-Fire + SFX/Mute)
    const controls = document.createElement("div");
    controls.style.position = "absolute";
    controls.style.top = "18px";
    controls.style.right = "4px";
    controls.style.display = "flex";
    controls.style.gap = "3px";
    controls.style.zIndex = "8";

    const makeBtn = (label: string) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.style.fontFamily = '"Share Tech Mono", monospace';
      b.style.fontSize = "11px";
      b.style.lineHeight = "1";
      b.style.padding = "3px 5px";
      b.style.backgroundColor = "rgba(13, 29, 35, 0.92)";
      b.style.color = "#ECEAE0";
      b.style.border = "1px solid #38D5D8";
      b.style.cursor = "pointer";
      return b;
    };

    const pauseBtn = makeBtn("PAUSE");
    pauseBtn.setAttribute("data-region", "pixel-plane-pause-btn");
    const autoBtn = makeBtn("AUTO:ON");
    const initAudioState = audioManager.getState();
    const initialGameMuted = Boolean(
      options.initialMuted || initAudioState.muted || initAudioState.miniGameMuted
    );
    const muteBtn = makeBtn(initialGameMuted ? "SFX:OFF" : "SFX:ON");
    muteBtn.setAttribute("data-region", "pixel-plane-mute-btn");

    controls.appendChild(pauseBtn);
    controls.appendChild(autoBtn);
    controls.appendChild(muteBtn);

    // Interactive Pause & Resume Overlay Menu (with BGM/SFX sliders + Resume/Restart/Mute)
    const pauseMenu = document.createElement("div");
    pauseMenu.setAttribute("data-region", "pixel-plane-pause-menu");
    pauseMenu.style.position = "absolute";
    pauseMenu.style.inset = "0";
    pauseMenu.style.display = "none";
    pauseMenu.style.alignItems = "center";
    pauseMenu.style.justifyContent = "center";
    pauseMenu.style.backgroundColor = "rgba(3, 8, 12, 0.82)";
    pauseMenu.style.padding = "12px";
    pauseMenu.style.zIndex = "12";

    const pauseCard = document.createElement("div");
    pauseCard.style.width = "100%";
    pauseCard.style.maxWidth = "220px";
    pauseCard.style.backgroundColor = "#0d1d23";
    pauseCard.style.border = "2px solid #DBD8CC";
    pauseCard.style.padding = "10px";
    pauseCard.style.display = "flex";
    pauseCard.style.flexDirection = "column";
    pauseCard.style.gap = "8px";
    pauseCard.style.fontFamily = '"Share Tech Mono", monospace';
    pauseCard.style.color = "#ECEAE0";

    const pauseTitle = document.createElement("div");
    pauseTitle.textContent = "PAUSED";
    pauseTitle.style.fontSize = "14px";
    pauseTitle.style.fontWeight = "700";
    pauseTitle.style.color = "#E59F28";
    pauseTitle.style.textAlign = "center";
    pauseTitle.style.borderBottom = "1px solid #26424d";
    pauseTitle.style.paddingBottom = "4px";

    const pauseMeta = document.createElement("div");
    pauseMeta.style.fontSize = "11px";
    pauseMeta.style.color = "#38D5D8";
    pauseMeta.style.textAlign = "center";

    const makeMenuBtn = (text: string, region: string, primary = false) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-region", region);
      btn.textContent = text;
      btn.style.fontFamily = '"Public Sans", sans-serif';
      btn.style.fontSize = "12px";
      btn.style.fontWeight = "700";
      btn.style.padding = "6px 8px";
      btn.style.cursor = "pointer";
      btn.style.backgroundColor = primary ? "#DBD8CC" : "#152b34";
      btn.style.color = primary ? "#161D26" : "#ECEAE0";
      btn.style.border = primary ? "1.5px solid #F4F2EA" : "1px solid #38D5D8";
      return btn;
    };

    const resumeBtn = makeMenuBtn("RESUME MISSION", "pixel-plane-resume-btn", true);
    const restartBtn = makeMenuBtn("RESTART STAGE 1", "pixel-plane-restart-btn", false);
    const pauseMuteBtn = makeMenuBtn(
      initialGameMuted ? "UNMUTE GAME" : "MUTE GAME ONLY",
      "pixel-plane-pause-mute-btn",
      false
    );

    const makeSliderRow = (title: string, initialVal: number) => {
      const row = document.createElement("label");
      row.style.display = "flex";
      row.style.flexDirection = "column";
      row.style.gap = "2px";
      row.style.fontSize = "11px";
      const top = document.createElement("div");
      top.style.display = "flex";
      top.style.justifyContent = "space-between";
      const nameSpan = document.createElement("span");
      nameSpan.textContent = title;
      const valSpan = document.createElement("span");
      valSpan.style.color = "#E59F28";
      valSpan.textContent = `${initialVal}%`;
      top.appendChild(nameSpan);
      top.appendChild(valSpan);
      const input = document.createElement("input");
      input.type = "range";
      input.min = "0";
      input.max = "100";
      input.step = "1";
      input.value = String(initialVal);
      input.style.width = "100%";
      input.style.cursor = "pointer";
      row.appendChild(top);
      row.appendChild(input);
      return { row, valSpan, input };
    };

    const initAudio = initAudioState;
    const bgmSlider = makeSliderRow("BGM VOL", initAudio.muted ? 0 : initAudio.bgmVolume);
    const sfxSlider = makeSliderRow("GAME SFX", initialGameMuted ? 0 : initAudio.sfxVolume);

    pauseCard.appendChild(pauseTitle);
    pauseCard.appendChild(pauseMeta);
    pauseCard.appendChild(resumeBtn);
    pauseCard.appendChild(restartBtn);
    pauseCard.appendChild(pauseMuteBtn);
    pauseCard.appendChild(bgmSlider.row);
    pauseCard.appendChild(sfxSlider.row);
    pauseMenu.appendChild(pauseCard);

    wrapper.appendChild(canvas);
    wrapper.appendChild(controls);
    wrapper.appendChild(pauseMenu);
    containerElement.appendChild(wrapper);

    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;

    const sprites = createAllSprites();
    const synth = new RetroSynth(initialGameMuted);

    let state: GameState = "TITLE";
    let stage: 1 | 2 | 3 = 1;
    let score = 0;
    let highScore = 0;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) highScore = Math.max(0, Number.parseInt(raw, 10) || 0);
    } catch {
      // ignore
    }

    let autoFire = true;
    let stageElapsed = 0;
    let spawnTimer = 0.8;
    let bossWarnTimer = 0;
    let stageClearTimer = 0;
    let shakeTimer = 0;
    let canyonScroll = 0;
    let playerBullets: PlayerBullet[] = [];
    let enemyBullets: EnemyBullet[] = [];
    let enemies: Enemy[] = [];
    let boss: Boss | null = null;
    let pickups: Pickup[] = [];
    let particles: Particle[] = [];
    let bgItems: BgItem[] = [];

    const player: Player = {
      x: Math.floor(VIRTUAL_W / 2 - 8),
      y: VIRTUAL_H - 42,
      w: 16,
      h: 16,
      hp: 3,
      maxHp: 3,
      tier: 1,
      invulnTimer: 0,
      fireCooldown: 0,
    };

    const keys = new Set<string>();
    let touchActive = false;
    let lastTouchX = 0;
    let lastTouchY = 0;
    let rafId = 0;
    let lastTime = performance.now();
    let destroyed = false;

    const saveHighScore = (val: number) => {
      if (val <= highScore) return;
      highScore = val;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(highScore));
      } catch {
        // ignore
      }
      options.onHighScoreChange?.(highScore);
    };

    const addScore = (pts: number) => {
      score += pts;
      saveHighScore(score);
    };

    const seedBgForStage = (stg: 1 | 2 | 3) => {
      bgItems = [];
      if (stg === 1) {
        for (let i = 0; i < 24; i++) {
          bgItems.push({
            x: Math.random() * (VIRTUAL_W - 8),
            y: Math.random() * VIRTUAL_H,
            speed: 26 + Math.random() * 20,
            w: 4 + Math.floor(Math.random() * 5),
            h: 1,
            color: "#29adff",
            variant: 0,
          });
        }
        for (let i = 0; i < 4; i++) {
          bgItems.push({
            x: 14 + Math.random() * (VIRTUAL_W - 44),
            y: i * 84,
            speed: 18,
            w: 14 + Math.floor(Math.random() * 12),
            h: 10 + Math.floor(Math.random() * 8),
            color: "#00e436",
            variant: 1,
          });
        }
      } else if (stg === 2) {
        for (let i = 0; i < 22; i++) {
          bgItems.push({
            x: 18 + Math.random() * (VIRTUAL_W - 40),
            y: Math.random() * VIRTUAL_H,
            speed: 44 + Math.random() * 10,
            w: 3 + Math.floor(Math.random() * 6),
            h: 2 + Math.floor(Math.random() * 4),
            color: Math.random() < 0.5 ? "#ffccaa" : "#7e2553",
            variant: 2,
          });
        }
      } else {
        for (let i = 0; i < 36; i++) {
          bgItems.push({
            x: Math.random() * VIRTUAL_W,
            y: Math.random() * VIRTUAL_H,
            speed: 35 + Math.random() * 55,
            w: 1,
            h: 1 + (Math.random() > 0.7 ? 1 : 0),
            color: Math.random() < 0.65 ? "#fff1e8" : "#29adff",
            variant: 3,
          });
        }
        for (let i = 0; i < 7; i++) {
          bgItems.push({
            x: Math.random() * (VIRTUAL_W - 30),
            y: i * 48,
            speed: 82,
            w: 22 + Math.floor(Math.random() * 18),
            h: 8 + Math.floor(Math.random() * 6),
            color: "#fff1e8",
            variant: 4,
          });
        }
      }
    };

    const startStage = (nextStage: 1 | 2 | 3, preserveStats: boolean) => {
      stage = nextStage;
      stageElapsed = 0;
      spawnTimer = 0.6;
      bossWarnTimer = 0;
      boss = null;
      enemies = [];
      playerBullets = [];
      enemyBullets = [];
      pickups = [];
      particles = [];
      if (!preserveStats) {
        score = 0;
        player.hp = 3;
        player.tier = 1;
      }
      player.x = Math.floor(VIRTUAL_W / 2 - 8);
      player.y = VIRTUAL_H - 42;
      player.invulnTimer = 1.0;
      player.fireCooldown = 0;
      seedBgForStage(nextStage);
      state = "PLAYING";
      prePauseState = "PLAYING";
      audioManager.setMiniGameActive(true);
      if (typeof pauseMenu !== "undefined") {
        pauseMenu.style.display = "none";
        pauseBtn.style.display = "inline-block";
        pauseBtn.textContent = "PAUSE";
      }
    };

    const startBossForStage = (stg: 1 | 2 | 3) => {
      bossWarnTimer = 0;
      if (stg === 1) {
        boss = {
          stage: 1,
          name: "GUNBOAT CARRIER",
          x: Math.floor(VIRTUAL_W / 2 - 16),
          y: -36,
          w: 32,
          h: 32,
          hp: 30,
          maxHp: 30,
          flashTimer: 0,
          age: 0,
          attackTimer: 1.1,
          patternStep: 0,
          spiralAngle: 0,
          dir: 1,
        };
      } else if (stg === 2) {
        boss = {
          stage: 2,
          name: "TWIN-ROTOR FORTRESS",
          x: Math.floor(VIRTUAL_W / 2 - 20),
          y: -36,
          w: 40,
          h: 32,
          hp: 50,
          maxHp: 50,
          flashTimer: 0,
          age: 0,
          attackTimer: 0.9,
          patternStep: 0,
          spiralAngle: 0,
          dir: 1,
        };
      } else {
        boss = {
          stage: 3,
          name: "SKY DREADNOUGHT",
          x: Math.floor(VIRTUAL_W / 2 - 24),
          y: -40,
          w: 48,
          h: 36,
          hp: 80,
          maxHp: 80,
          flashTimer: 0,
          age: 0,
          attackTimer: 0.9,
          patternStep: 0,
          spiralAngle: 0,
          dir: 1,
        };
      }
      state = "PLAYING";
    };

    const spawnBurst = (x: number, y: number, count: number, warm = true) => {
      const colors = warm ? ["#fff1e8", "#ffec27", "#ffa300", "#ff004d"] : ["#fff1e8", "#29adff", "#00e436"];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 85;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.25 + Math.random() * 0.28,
          maxLife: 0.52,
          color: colors[i % colors.length],
          size: Math.random() < 0.35 ? 2 : 1,
        });
      }
    };

    const spawnEnemy = (kind: EnemyKind, customX?: number, customY?: number) => {
      const x =
        customX ??
        (kind === "E4"
          ? Math.random() < 0.5
            ? 14
            : VIRTUAL_W - 30
          : 12 + Math.random() * (VIRTUAL_W - 40));
      const y = customY ?? -18;
      const defs: Record<
        EnemyKind,
        { hp: number; vy: number; scoreVal: number; phase: number }
      > = {
        E1: { hp: 1, vy: 58, scoreVal: 100, phase: 0 },
        E2: { hp: 2, vy: 44, scoreVal: 180, phase: 0 },
        E3: { hp: 2, vy: 70, scoreVal: 220, phase: 0.6 },
        E4: { hp: 4, vy: 28, scoreVal: 300, phase: 1.8 },
        E5: { hp: 6, vy: 22, scoreVal: 450, phase: 2.2 },
        E6: { hp: 1, vy: 48, scoreVal: 160, phase: 0.85 },
      };
      const d = defs[kind];
      enemies.push({
        kind,
        x,
        y,
        w: 16,
        h: 16,
        vx: 0,
        vy: d.vy,
        hp: d.hp,
        maxHp: d.hp,
        flashTimer: 0,
        age: 0,
        phaseTimer: d.phase,
        firedSpecial: false,
        baseX: x,
        scoreVal: d.scoreVal,
      });
    };

    const fireAimedBullet = (sx: number, sy: number, speed: number, color = "#ffec27") => {
      const dx = player.x + 8 - sx;
      const dy = player.y + 8 - sy;
      const len = Math.hypot(dx, dy) || 1;
      enemyBullets.push({
        x: sx,
        y: sy,
        vx: (dx / len) * speed,
        vy: (dy / len) * speed,
        color,
      });
    };

    const firePlayerWeapons = () => {
      const cx = player.x + 7;
      const cy = player.y - 2;
      if (player.tier === 1) {
        playerBullets.push({ x: cx, y: cy, vx: 0, vy: -245 });
      } else if (player.tier === 2) {
        playerBullets.push({ x: player.x + 3, y: cy + 2, vx: 0, vy: -250 });
        playerBullets.push({ x: player.x + 11, y: cy + 2, vx: 0, vy: -250 });
      } else {
        const rad = (15 * Math.PI) / 180;
        const speed = 255;
        playerBullets.push({ x: cx, y: cy, vx: 0, vy: -speed });
        playerBullets.push({
          x: cx - 3,
          y: cy + 2,
          vx: -Math.sin(rad) * speed,
          vy: -Math.cos(rad) * speed,
        });
        playerBullets.push({
          x: cx + 3,
          y: cy + 2,
          vx: Math.sin(rad) * speed,
          vy: -Math.cos(rad) * speed,
        });
      }
      synth.shoot();
    };

    const damagePlayer = () => {
      if (player.invulnTimer > 0) return;
      player.hp -= 1;
      player.tier = Math.max(1, player.tier - 1) as 1 | 2 | 3;
      player.invulnTimer = 1.5;
      shakeTimer = 0.2;
      spawnBurst(player.x + 8, player.y + 8, 12, true);
      synth.damage();
      if (player.hp <= 0) {
        state = "GAME_OVER";
        syncHudAndAudio();
      }
    };

    const maybeDropPickup = (cx: number, cy: number) => {
      if (Math.random() <= 0.15) {
        const kind: PickupKind = Math.random() < 0.68 ? "P" : "H";
        pickups.push({ kind, x: cx - 4, y: cy - 4, vy: 42, age: 0 });
      }
    };

    const syncHudAndAudio = (pauseReasonText?: string) => {
      const curAudio = audioManager.getState();
      const effectiveGameMuted = synth.muted || curAudio.muted || curAudio.miniGameMuted;
      muteBtn.textContent = effectiveGameMuted ? "SFX:OFF" : "SFX:ON";
      pauseMuteBtn.textContent = curAudio.miniGameMuted || curAudio.muted
        ? "UNMUTE GAME"
        : "MUTE GAME ONLY";
      bgmSlider.input.value = String(curAudio.muted ? 0 : curAudio.bgmVolume);
      bgmSlider.valSpan.textContent = `${curAudio.muted ? 0 : curAudio.bgmVolume}%`;
      sfxSlider.input.value = String(effectiveGameMuted ? 0 : curAudio.sfxVolume);
      sfxSlider.valSpan.textContent = `${effectiveGameMuted ? 0 : curAudio.sfxVolume}%`;

      const inActiveRun = state === "PLAYING" || state === "BOSS_WARNING";
      audioManager.setMiniGameActive(inActiveRun);

      pauseBtn.textContent = state === "PAUSED" ? "RESUME" : "PAUSE";
      pauseBtn.style.display =
        inActiveRun || state === "PAUSED" ? "inline-block" : "none";

      if (state === "PAUSED") {
        pauseMenu.style.display = "flex";
        pauseMeta.textContent = pauseReasonText
          ? `${pauseReasonText} · STG ${stage} · ${score}`
          : `STG ${stage} · SCORE ${String(score).padStart(6, "0")}`;
      } else {
        pauseMenu.style.display = "none";
      }
    };

    const pauseGame = (reason?: string) => {
      if (state === "PLAYING" || state === "BOSS_WARNING") {
        prePauseState = state;
        state = "PAUSED";
        touchActive = false;
        keys.clear();
        syncHudAndAudio(reason);
      }
    };

    const resumeGame = () => {
      if (state === "PAUSED") {
        state = prePauseState;
        syncHudAndAudio();
        canvas.focus({ preventScroll: true });
      }
    };

    let prePauseState: "PLAYING" | "BOSS_WARNING" = "PLAYING";

    const unsubAudioState = audioManager.subscribe(() => {
      const cur = audioManager.getState();
      const gameMuted = cur.muted || cur.miniGameMuted;
      synth.muted = gameMuted;
      if (state === "PAUSED") {
        syncHudAndAudio();
      } else {
        muteBtn.textContent = gameMuted ? "SFX:OFF" : "SFX:ON";
      }
    });

    // Requirement: if user taps Mute button or adjusts any volume slider anywhere, active mini-game pauses itself
    const unsubAudioAutoPause = audioManager.onUserAudioControl(() => {
      if (state === "PLAYING" || state === "BOSS_WARNING") {
        pauseGame("Audio Control");
      }
    });

    const onPauseBtnClick = (e: MouseEvent) => {
      e.stopPropagation();
      audioManager.playButtonClick();
      if (state === "PAUSED") resumeGame();
      else pauseGame("Mission Paused");
    };

    const onResumeClick = (e: MouseEvent) => {
      e.stopPropagation();
      audioManager.playButtonClick();
      resumeGame();
    };

    const onRestartClick = (e: MouseEvent) => {
      e.stopPropagation();
      audioManager.playButtonClick();
      startStage(1, false);
      syncHudAndAudio();
      canvas.focus({ preventScroll: true });
    };

    const onPauseMuteClick = (e: MouseEvent) => {
      e.stopPropagation();
      // Mute ONLY mini-game SFX & game BGM without touching desktop music player BGM
      audioManager.toggleMiniGameMuted();
      const cur = audioManager.getState();
      synth.muted = cur.muted || cur.miniGameMuted;
      options.onMuteChange?.(synth.muted);
      syncHudAndAudio(cur.miniGameMuted ? "Game Audio Muted" : "Game Audio Unmuted");
    };

    const onPauseBgmSlider = (e: Event) => {
      e.stopPropagation();
      const val = Number((e.target as HTMLInputElement).value);
      audioManager.setBgmVolume(val, false);
      syncHudAndAudio();
    };

    const onPauseSfxSlider = (e: Event) => {
      e.stopPropagation();
      const val = Number((e.target as HTMLInputElement).value);
      if (val > 0 && audioManager.getState().miniGameMuted) {
        audioManager.setMiniGameMuted(false);
      }
      audioManager.setSfxVolume(val, false);
      syncHudAndAudio();
    };

    const onMuteClick = (e: MouseEvent) => {
      e.stopPropagation();
      synth.unlock();
      // Mute ONLY mini-game audio & auto-pause active gameplay into Pause Menu
      audioManager.toggleMiniGameMuted();
      const cur = audioManager.getState();
      synth.muted = cur.muted || cur.miniGameMuted;
      options.onMuteChange?.(synth.muted);
      if (state === "PLAYING" || state === "BOSS_WARNING") {
        pauseGame(cur.miniGameMuted ? "Game Audio Muted" : "Game Audio On");
      } else {
        syncHudAndAudio();
      }
    };

    const onAutoClick = (e: MouseEvent) => {
      e.stopPropagation();
      synth.unlock();
      audioManager.playButtonClick();
      autoFire = !autoFire;
      autoBtn.textContent = autoFire ? "AUTO:ON" : "AUTO:OFF";
    };

    pauseBtn.addEventListener("click", onPauseBtnClick);
    resumeBtn.addEventListener("click", onResumeClick);
    restartBtn.addEventListener("click", onRestartClick);
    pauseMuteBtn.addEventListener("click", onPauseMuteClick);
    bgmSlider.input.addEventListener("input", onPauseBgmSlider);
    sfxSlider.input.addEventListener("input", onPauseSfxSlider);
    muteBtn.addEventListener("click", onMuteClick);
    autoBtn.addEventListener("click", onAutoClick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight" ||
        e.key === " "
      ) {
        e.preventDefault();
      }
      synth.unlock();

      if ((e.key === "p" || e.key === "P" || e.key === "Escape") && (state === "PLAYING" || state === "BOSS_WARNING" || state === "PAUSED")) {
        if (state === "PAUSED") resumeGame();
        else pauseGame("Mission Paused");
        return;
      }
      if (e.key === "f" || e.key === "F") {
        autoFire = !autoFire;
        autoBtn.textContent = autoFire ? "AUTO:ON" : "AUTO:OFF";
        return;
      }
      if (e.key === "m" || e.key === "M") {
        audioManager.toggleMiniGameMuted();
        const cur = audioManager.getState();
        synth.muted = cur.muted || cur.miniGameMuted;
        options.onMuteChange?.(synth.muted);
        if (state === "PLAYING" || state === "BOSS_WARNING") {
          pauseGame(cur.miniGameMuted ? "Game Audio Muted" : "Game Audio On");
        } else {
          syncHudAndAudio();
        }
        return;
      }

      if (
        (e.key === " " || e.key === "Enter" || e.key === "z" || e.key === "Z") &&
        (state === "TITLE" || state === "GAME_OVER" || state === "VICTORY")
      ) {
        startStage(1, false);
        return;
      }

      keys.add(e.key.toLowerCase());
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
    };

    const onCanvasClick = () => {
      synth.unlock();
      canvas.focus({ preventScroll: true });
      if (state === "TITLE" || state === "GAME_OVER" || state === "VICTORY") {
        startStage(1, false);
      }
    };

    const toVirtualDelta = (clientDx: number, clientDy: number) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return { dx: 0, dy: 0 };
      return {
        dx: (clientDx / rect.width) * VIRTUAL_W,
        dy: (clientDy / rect.height) * VIRTUAL_H,
      };
    };

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      synth.unlock();
      if (state === "TITLE" || state === "GAME_OVER" || state === "VICTORY") {
        startStage(1, false);
      }
      if (state !== "PLAYING" && state !== "BOSS_WARNING") return;
      if (e.touches.length > 0) {
        touchActive = true;
        lastTouchX = e.touches[0].clientX;
        lastTouchY = e.touches[0].clientY;
        // Shift plane upward smoothly if initial finger landing sits directly over its sprite
        const rect = canvas.getBoundingClientRect();
        if (rect.height > 0) {
          const touchVy = ((lastTouchY - rect.top) / rect.height) * VIRTUAL_H;
          if (Math.abs(touchVy - (player.y + 8)) < 20) {
            player.y = Math.max(18, touchVy - 24);
          }
        }
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (!touchActive || e.touches.length === 0 || state !== "PLAYING") return;
      const t = e.touches[0];
      const { dx, dy } = toVirtualDelta(t.clientX - lastTouchX, t.clientY - lastTouchY);
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;
      player.x = Math.max(2, Math.min(VIRTUAL_W - player.w - 2, player.x + dx));
      player.y = Math.max(18, Math.min(VIRTUAL_H - player.h - 4, player.y + dy));
    };

    const onTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      if (e.touches.length === 0) touchActive = false;
    };

    // Auto-pause whenever user interacts outside the Pixel Plane window, focuses another app/iframe, or leaves tab
    const gameWindowEl =
      containerElement.closest('[data-region="win-pixel-plane"], [data-region="mobile-pixel-plane"]') ??
      containerElement;

    const onOutsidePointerDown = (e: PointerEvent) => {
      if (state !== "PLAYING" && state !== "BOSS_WARNING") return;
      if (e.target instanceof Node && !gameWindowEl.contains(e.target)) {
        pauseGame("Paused — Outside Interaction");
      }
    };

    const onOutsideFocusIn = (e: FocusEvent) => {
      if (state !== "PLAYING" && state !== "BOSS_WARNING") return;
      if (e.target instanceof Node && !gameWindowEl.contains(e.target)) {
        pauseGame("Paused — Focus Left Game");
      }
    };

    const onWindowBlur = () => {
      if (state === "PLAYING" || state === "BOSS_WARNING") {
        pauseGame("Paused — Window Inactive");
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden && (state === "PLAYING" || state === "BOSS_WARNING")) {
        pauseGame("Paused — Tab Hidden");
      }
    };

    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onWindowBlur);
    document.addEventListener("pointerdown", onOutsidePointerDown, true);
    document.addEventListener("focusin", onOutsideFocusIn, true);
    document.addEventListener("visibilitychange", onVisibilityChange);
    canvas.addEventListener("click", onCanvasClick);
    canvas.addEventListener("touchstart", onTouchStart, { passive: false });
    canvas.addEventListener("touchmove", onTouchMove, { passive: false });
    canvas.addEventListener("touchend", onTouchEnd, { passive: false });
    canvas.addEventListener("touchcancel", onTouchEnd, { passive: false });

    seedBgForStage(1);

    const update = (dt: number) => {
      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

      // Update background parallax smoothly in PLAYING / BOSS_WARNING / TITLE
      if (state === "TITLE" || state === "PLAYING" || state === "BOSS_WARNING") {
        canyonScroll = (canyonScroll + dt * 42) % 32;
        for (const bg of bgItems) {
          bg.y += bg.speed * dt;
          if (bg.y > VIRTUAL_H + 16) {
            bg.y = -20;
            bg.x = bg.variant === 2 ? 18 + Math.random() * (VIRTUAL_W - 40) : Math.random() * (VIRTUAL_W - bg.w);
          }
        }
      }

      if (state === "BOSS_WARNING") {
        bossWarnTimer -= dt;
        if (bossWarnTimer <= 0) {
          startBossForStage(stage);
        }
        return;
      }

      if (state === "STAGE_CLEAR") {
        stageClearTimer -= dt;
        if (stageClearTimer <= 0) {
          if (stage < 3) {
            startStage((stage + 1) as 1 | 2 | 3, true);
          } else {
            state = "VICTORY";
            syncHudAndAudio();
          }
        }
        return;
      }

      if (state !== "PLAYING") return;

      // Movement
      const moveSpeed = 112;
      let mx = 0;
      let my = 0;
      if (keys.has("arrowleft") || keys.has("a")) mx -= 1;
      if (keys.has("arrowright") || keys.has("d")) mx += 1;
      if (keys.has("arrowup") || keys.has("w")) my -= 1;
      if (keys.has("arrowdown") || keys.has("s")) my += 1;
      if (mx !== 0 && my !== 0) {
        mx *= Math.SQRT1_2;
        my *= Math.SQRT1_2;
      }
      player.x = Math.max(2, Math.min(VIRTUAL_W - player.w - 2, player.x + mx * moveSpeed * dt));
      player.y = Math.max(18, Math.min(VIRTUAL_H - player.h - 4, player.y + my * moveSpeed * dt));

      if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
      if (player.fireCooldown > 0) player.fireCooldown -= dt;

      const wantsFire = autoFire || touchActive || keys.has(" ") || keys.has("z");
      if (wantsFire && player.fireCooldown <= 0) {
        firePlayerWeapons();
        player.fireCooldown = player.tier === 1 ? 0.14 : 0.16;
      }

      // Stage wave scheduler -> triggers 2s Boss Warning after ~38s
      if (!boss) {
        stageElapsed += dt;
        if (stageElapsed >= STAGE_DURATION_SEC) {
          bossWarnTimer = 2.0;
          state = "BOSS_WARNING";
          synth.warning();
          return;
        }
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          const pools: Record<1 | 2 | 3, EnemyKind[]> = {
            1: ["E1", "E1", "E2"],
            2: ["E2", "E3", "E4"],
            3: ["E3", "E5", "E6", "E6"],
          };
          const pool = pools[stage];
          const pick = pool[Math.floor(Math.random() * pool.length)];
          spawnEnemy(pick);
          spawnTimer = Math.max(0.55, 1.35 - stage * 0.22 - (stageElapsed / STAGE_DURATION_SEC) * 0.3);
        }
      } else {
        // Boss logic
        boss.age += dt;
        if (boss.flashTimer > 0) boss.flashTimer = Math.max(0, boss.flashTimer - dt);
        if (boss.y < 24) {
          boss.y += 28 * dt;
        } else if (boss.stage === 1) {
          boss.x += boss.dir * 38 * dt;
          if (boss.x <= 8) boss.dir = 1;
          if (boss.x + boss.w >= VIRTUAL_W - 8) boss.dir = -1;
          boss.attackTimer -= dt;
          if (boss.attackTimer <= 0) {
            boss.patternStep += 1;
            const bx = boss.x + boss.w / 2;
            const by = boss.y + boss.h - 2;
            if (boss.patternStep % 3 === 0) {
              // Spawn 2 Scouts
              spawnEnemy("E1", Math.max(8, boss.x - 10), boss.y + 18);
              spawnEnemy("E1", Math.min(VIRTUAL_W - 24, boss.x + boss.w - 6), boss.y + 18);
            } else {
              // 3-bullet spread fan
              for (const vx of [-36, 0, 36]) {
                enemyBullets.push({ x: bx, y: by, vx, vy: 82, color: "#ffec27" });
              }
            }
            boss.attackTimer = 1.25;
          }
        } else if (boss.stage === 2) {
          // Smooth figure-eight pattern
          const centerX = (VIRTUAL_W - boss.w) / 2;
          boss.x = centerX + Math.sin(boss.age * 1.45) * 48;
          boss.y = 32 + Math.sin(boss.age * 2.9) * 14;
          boss.attackTimer -= dt;
          if (boss.attackTimer <= 0) {
            // Dual vertical bullet streams leaving weave lanes
            enemyBullets.push({ x: boss.x + 8, y: boss.y + boss.h, vx: 0, vy: 108, color: "#ffa300" });
            enemyBullets.push({ x: boss.x + boss.w - 8, y: boss.y + boss.h, vx: 0, vy: 108, color: "#ffa300" });
            boss.attackTimer = 0.42;
          }
        } else {
          // Stage 3: Sky Dreadnought (Phase 1: 80-41 HP, Phase 2: <=40 HP +40% speed)
          const p2 = boss.hp <= 40;
          const mult = p2 ? 1.4 : 1.0;
          boss.x += boss.dir * 34 * mult * dt;
          if (boss.x <= 6) boss.dir = 1;
          if (boss.x + boss.w >= VIRTUAL_W - 6) boss.dir = -1;
          boss.attackTimer -= dt;
          if (boss.attackTimer <= 0) {
            const cx = boss.x + boss.w / 2;
            const cy = boss.y + boss.h - 4;
            boss.patternStep += 1;
            if (!p2) {
              // Phase 1 sweeping arc
              for (let k = -2; k <= 2; k++) {
                const a = Math.PI / 2 + Math.sin(boss.age * 1.8) * 0.4 + k * 0.22;
                enemyBullets.push({
                  x: cx,
                  y: cy,
                  vx: Math.cos(a) * 86,
                  vy: Math.sin(a) * 86,
                  color: "#ff004d",
                });
              }
              boss.attackTimer = 0.95;
            } else {
              // Phase 2: alternating expanding spiral ring & 3-round aimed burst
              if (boss.patternStep % 2 === 0) {
                for (let k = 0; k < 8; k++) {
                  const ang = boss.spiralAngle + (k * Math.PI * 2) / 8;
                  enemyBullets.push({
                    x: cx,
                    y: cy,
                    vx: Math.cos(ang) * 78,
                    vy: Math.sin(ang) * 78,
                    color: "#29adff",
                  });
                }
                boss.spiralAngle += 0.35;
                boss.attackTimer = 0.68;
              } else {
                fireAimedBullet(cx - 8, cy, 118, "#ffec27");
                fireAimedBullet(cx, cy, 124, "#ffec27");
                fireAimedBullet(cx + 8, cy, 118, "#ffec27");
                boss.attackTimer = 0.72;
              }
            }
          }
        }
      }

      // Player Bullets vs Enemies / Boss
      for (let i = playerBullets.length - 1; i >= 0; i--) {
        const b = playerBullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.y < -8 || b.x < -8 || b.x > VIRTUAL_W + 8) {
          playerBullets.splice(i, 1);
          continue;
        }

        let consumed = false;
        for (let j = enemies.length - 1; j >= 0; j--) {
          const en = enemies[j];
          if (b.x + 2 >= en.x && b.x <= en.x + en.w && b.y + 5 >= en.y && b.y <= en.y + en.h) {
            en.hp -= 1;
            en.flashTimer = 0.1;
            consumed = true;
            if (en.hp <= 0) {
              addScore(en.scoreVal);
              spawnBurst(en.x + 8, en.y + 8, 10, true);
              maybeDropPickup(en.x + 8, en.y + 8);
              shakeTimer = Math.max(shakeTimer, 0.08);
              synth.explosion();
              enemies.splice(j, 1);
            } else {
              synth.hit();
            }
            break;
          }
        }

        if (!consumed && boss) {
          if (b.x + 2 >= boss.x && b.x <= boss.x + boss.w && b.y + 5 >= boss.y && b.y <= boss.y + boss.h) {
            boss.hp -= 1;
            boss.flashTimer = 0.1;
            consumed = true;
            shakeTimer = Math.max(shakeTimer, 0.06);
            if (boss.hp <= 0) {
              addScore(boss.stage * 1500);
              const hpBonus = player.hp * 300;
              addScore(hpBonus);
              spawnBurst(boss.x + boss.w / 2, boss.y + boss.h / 2, 26, true);
              shakeTimer = 0.35;
              audioManager.playMiniGameLevelBeat();
              boss = null;
              enemies = [];
              enemyBullets = [];
              stageClearTimer = 3.0;
              state = "STAGE_CLEAR";
              playerBullets.splice(i, 1);
              return;
            } else {
              synth.hit();
            }
          }
        }

        if (consumed) playerBullets.splice(i, 1);
      }

      // Enemies update & collision with Player 4x4 center hitbox
      const hx1 = player.x + 6;
      const hy1 = player.y + 6;
      const hx2 = hx1 + 4;
      const hy2 = hy1 + 4;

      for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        en.age += dt;
        if (en.flashTimer > 0) en.flashTimer = Math.max(0, en.flashTimer - dt);

        if (en.kind === "E1") {
          en.y += en.vy * dt;
        } else if (en.kind === "E2") {
          en.y += en.vy * dt;
          en.x = Math.max(4, Math.min(VIRTUAL_W - 20, en.baseX + Math.sin(en.age * 3.4) * 24));
          if (!en.firedSpecial && en.y >= 88) {
            en.firedSpecial = true;
            fireAimedBullet(en.x + 8, en.y + 14, 88, "#ffec27");
          }
        } else if (en.kind === "E3") {
          if (!en.firedSpecial && en.y < 32) {
            en.y += 65 * dt;
          } else if (en.phaseTimer > 0) {
            en.phaseTimer -= dt;
          } else {
            en.firedSpecial = true;
            en.y += 175 * dt;
          }
        } else if (en.kind === "E4") {
          en.y += en.vy * dt;
          en.phaseTimer -= dt;
          if (en.phaseTimer <= 0) {
            en.phaseTimer = 1.8;
            fireAimedBullet(en.x + 8, en.y + 8, 68, "#ffa300");
          }
        } else if (en.kind === "E5") {
          en.y += en.vy * dt;
          en.phaseTimer -= dt;
          if (en.phaseTimer <= 0) {
            en.phaseTimer = 2.2;
            const cx = en.x + 8;
            const cy = en.y + 8;
            for (const [vx, vy] of [
              [-65, -65],
              [65, -65],
              [-65, 65],
              [65, 65],
            ]) {
              enemyBullets.push({ x: cx, y: cy, vx, vy, color: "#ff004d" });
            }
          }
        } else if (en.kind === "E6") {
          if (!en.firedSpecial) {
            en.y += 38 * dt;
            const dx = player.x - en.x;
            en.x += Math.sign(dx) * Math.min(Math.abs(dx), 62 * dt);
            en.phaseTimer -= dt;
            if (en.phaseTimer <= 0) {
              en.firedSpecial = true;
              en.flashTimer = 0.1;
            }
          } else {
            en.y += 185 * dt;
          }
        }

        if (en.y > VIRTUAL_H + 20) {
          enemies.splice(i, 1);
          continue;
        }

        if (en.x < hx2 && en.x + en.w > hx1 && en.y < hy2 && en.y + en.h > hy1) {
          enemies.splice(i, 1);
          damagePlayer();
        }
      }

      // Enemy bullets vs 4x4 player hitbox
      for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const eb = enemyBullets[i];
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        if (eb.y > VIRTUAL_H + 6 || eb.y < -6 || eb.x < -6 || eb.x > VIRTUAL_W + 6) {
          enemyBullets.splice(i, 1);
          continue;
        }
        if (eb.x + 3 > hx1 && eb.x - 1 < hx2 && eb.y + 3 > hy1 && eb.y - 1 < hy2) {
          enemyBullets.splice(i, 1);
          damagePlayer();
        }
      }

      // Pickups vs player body (16x16 generous pickup box)
      for (let i = pickups.length - 1; i >= 0; i--) {
        const pk = pickups[i];
        pk.age += dt;
        pk.y += pk.vy * dt;
        if (pk.y > VIRTUAL_H + 10) {
          pickups.splice(i, 1);
          continue;
        }
        if (
          pk.x < player.x + player.w &&
          pk.x + 8 > player.x &&
          pk.y < player.y + player.h &&
          pk.y + 8 > player.y
        ) {
          if (pk.kind === "P") {
            if (player.tier < 3) player.tier = (player.tier + 1) as 1 | 2 | 3;
            else addScore(250);
          } else {
            if (player.hp < player.maxHp) player.hp += 1;
            else addScore(500);
          }
          spawnBurst(pk.x + 4, pk.y + 4, 8, false);
          synth.pickup();
          pickups.splice(i, 1);
        }
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
    };

    const drawBackground = () => {
      if (stage === 1) {
        ctx.fillStyle = "#1d2b53";
        ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
        for (const bg of bgItems) {
          if (bg.variant === 1) {
            ctx.fillStyle = "#008751";
            ctx.fillRect(Math.round(bg.x), Math.round(bg.y), bg.w, bg.h);
            ctx.fillStyle = "#00e436";
            ctx.fillRect(Math.round(bg.x + 2), Math.round(bg.y + 2), Math.max(2, bg.w - 4), Math.max(2, bg.h - 4));
          } else {
            ctx.fillStyle = "#29adff";
            ctx.fillRect(Math.round(bg.x), Math.round(bg.y), bg.w, 1);
          }
        }
      } else if (stage === 2) {
        ctx.fillStyle = "#ab5236";
        ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
        for (const bg of bgItems) {
          ctx.fillStyle = bg.color;
          ctx.fillRect(Math.round(bg.x), Math.round(bg.y), bg.w, bg.h);
        }
        // Scrolling raised canyon cliffs on left & right borders
        const cliffOffset = Math.round(canyonScroll);
        for (let y = -32; y < VIRTUAL_H + 32; y += 16) {
          const sy = y + cliffOffset;
          const notch = ((y / 16) & 1) * 3;
          ctx.fillStyle = "#7e2553";
          ctx.fillRect(0, sy, 14 + notch, 16);
          ctx.fillRect(VIRTUAL_W - 14 - notch, sy, 14 + notch, 16);
          ctx.fillStyle = "#ffccaa";
          ctx.fillRect(12 + notch, sy, 2, 16);
          ctx.fillRect(VIRTUAL_W - 14 - notch, sy, 2, 16);
        }
      } else {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, VIRTUAL_W, Math.floor(VIRTUAL_H * 0.55));
        ctx.fillStyle = "#1d2b53";
        ctx.fillRect(0, Math.floor(VIRTUAL_H * 0.55), VIRTUAL_W, Math.ceil(VIRTUAL_H * 0.45));
        for (const bg of bgItems) {
          ctx.fillStyle = bg.color;
          if (bg.variant === 4) {
            ctx.globalAlpha = 0.22;
            ctx.fillRect(Math.round(bg.x), Math.round(bg.y), bg.w, bg.h);
            ctx.globalAlpha = 1;
          } else {
            ctx.fillRect(Math.round(bg.x), Math.round(bg.y), bg.w, bg.h);
          }
        }
      }
    };

    const drawHud = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
      ctx.fillRect(0, 0, VIRTUAL_W, 14);
      // Left Hearts
      for (let h = 0; h < player.maxHp; h++) {
        const sp = h < player.hp ? sprites.heartFull : sprites.heartEmpty;
        ctx.drawImage(sp.normal, 4 + h * 9, 4);
      }
      // Center Zero-Padded Score
      drawBitmapText(ctx, String(score).padStart(6, "0"), VIRTUAL_W / 2 + 2, 4, "#fff1e8", "center");
      // Right Stage Label
      drawBitmapText(ctx, `STG ${stage}`, VIRTUAL_W - 4, 4, "#29adff", "right");

      if (boss && state === "PLAYING") {
        ctx.fillStyle = "#000000";
        ctx.fillRect(28, 16, VIRTUAL_W - 56, 5);
        const pct = Math.max(0, boss.hp / boss.maxHp);
        ctx.fillStyle = boss.stage === 3 && boss.hp <= 40 ? "#ff004d" : "#ffa300";
        ctx.fillRect(29, 17, Math.round((VIRTUAL_W - 58) * pct), 3);
      }
    };

    const render = () => {
      ctx.save();
      if (shakeTimer > 0) {
        const sx = Math.round((Math.random() - 0.5) * 4);
        const sy = Math.round((Math.random() - 0.5) * 4);
        ctx.translate(sx, sy);
      }

      drawBackground();

      if (state !== "TITLE") {
        // Pickups
        for (const pk of pickups) {
          const sp = pk.kind === "P" ? sprites.pickupP : sprites.pickupH;
          ctx.drawImage(sp.normal, Math.round(pk.x), Math.round(pk.y));
        }

        // Player Bullets
        for (const b of playerBullets) {
          ctx.fillStyle = "#ffec27";
          ctx.fillRect(Math.round(b.x), Math.round(b.y), 2, 5);
          ctx.fillStyle = "#fff1e8";
          ctx.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
        }

        // Enemies
        for (const en of enemies) {
          const sp = sprites[en.kind];
          const telegraph = en.kind === "E3" && !en.firedSpecial && en.y >= 28 && Math.floor(en.age * 16) % 2 === 0;
          const img = en.flashTimer > 0 || telegraph ? sp.flash : sp.normal;
          ctx.drawImage(img, Math.round(en.x), Math.round(en.y));
        }

        // Boss
        if (boss) {
          const bsp = boss.stage === 1 ? sprites.boss1 : boss.stage === 2 ? sprites.boss2 : sprites.boss3;
          ctx.drawImage(boss.flashTimer > 0 ? bsp.flash : bsp.normal, Math.round(boss.x), Math.round(boss.y));
        }

        // Enemy Bullets
        for (const eb of enemyBullets) {
          ctx.fillStyle = "#000000";
          ctx.fillRect(Math.round(eb.x - 2), Math.round(eb.y - 2), 4, 4);
          ctx.fillStyle = eb.color;
          ctx.fillRect(Math.round(eb.x - 1), Math.round(eb.y - 1), 2, 2);
        }

        // Particles
        for (const p of particles) {
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }

        // Player Sprite (1.5s blink on hit)
        if (state !== "GAME_OVER" && (player.invulnTimer <= 0 || Math.floor(player.invulnTimer * 16) % 2 === 0)) {
          ctx.drawImage(sprites.player.normal, Math.round(player.x), Math.round(player.y));
          // Show pinpoint 4x4 center hitbox dot when tiered/focused
          ctx.fillStyle = "#29adff";
          ctx.fillRect(Math.round(player.x + 7), Math.round(player.y + 7), 2, 2);
        }
      }

      ctx.restore();
      drawHud();

      // Overlay State Screens
      if (state === "TITLE") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
        ctx.fillRect(14, 72, VIRTUAL_W - 28, 176);
        ctx.strokeStyle = "#ffa300";
        ctx.lineWidth = 2;
        ctx.strokeRect(14, 72, VIRTUAL_W - 28, 176);

        ctx.drawImage(sprites.player.normal, VIRTUAL_W / 2 - 8, 92);
        drawBitmapText(ctx, "PIXEL PLANE", VIRTUAL_W / 2, 118, "#ffec27", "center", 2);
        drawBitmapText(ctx, "3-STAGE SKY STRIKER", VIRTUAL_W / 2, 138, "#29adff", "center");
        drawBitmapText(ctx, `HI SCORE: ${String(highScore).padStart(6, "0")}`, VIRTUAL_W / 2, 158, "#fff1e8", "center");
        drawBitmapText(ctx, "ARROWS/WASD + SPACE/Z", VIRTUAL_W / 2, 180, "#ffccaa", "center");
        drawBitmapText(ctx, "DRAG TO FLY ON TOUCH", VIRTUAL_W / 2, 192, "#ffccaa", "center");
        drawBitmapText(ctx, "PRESS SPACE OR CLICK", VIRTUAL_W / 2, 218, "#00e436", "center");
      } else if (state === "PAUSED") {
        // Rendered via interactive DOM pauseMenu overlay above canvas for touch/mouse sliders & buttons
      } else if (state === "BOSS_WARNING") {
        if (Math.floor(bossWarnTimer * 8) % 2 === 0) {
          ctx.fillStyle = "rgba(126, 37, 83, 0.85)";
          ctx.fillRect(10, 132, VIRTUAL_W - 20, 48);
          ctx.strokeStyle = "#ff004d";
          ctx.lineWidth = 2;
          ctx.strokeRect(10, 132, VIRTUAL_W - 20, 48);
          drawBitmapText(ctx, "WARNING!", VIRTUAL_W / 2, 142, "#ffec27", "center", 2);
          drawBitmapText(ctx, "BOSS APPROACHING", VIRTUAL_W / 2, 162, "#fff1e8", "center");
        }
      } else if (state === "STAGE_CLEAR") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
        ctx.fillRect(18, 114, VIRTUAL_W - 36, 88);
        ctx.strokeStyle = "#00e436";
        ctx.lineWidth = 2;
        ctx.strokeRect(18, 114, VIRTUAL_W - 36, 88);
        drawBitmapText(ctx, `STAGE ${stage} CLEAR!`, VIRTUAL_W / 2, 128, "#00e436", "center", 1);
        drawBitmapText(ctx, `HP BONUS: +${player.hp * 300}`, VIRTUAL_W / 2, 150, "#ffec27", "center");
        drawBitmapText(ctx, stage < 3 ? `NEXT: STAGE ${stage + 1}` : "FINAL CLEAR!", VIRTUAL_W / 2, 174, "#29adff", "center");
      } else if (state === "VICTORY" || state === "GAME_OVER") {
        const won = state === "VICTORY";
        ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
        ctx.fillRect(16, 102, VIRTUAL_W - 32, 114);
        ctx.strokeStyle = won ? "#00e436" : "#ff004d";
        ctx.lineWidth = 2;
        ctx.strokeRect(16, 102, VIRTUAL_W - 32, 114);
        drawBitmapText(ctx, won ? "MISSION COMPLETE" : "GAME OVER", VIRTUAL_W / 2, 118, won ? "#00e436" : "#ff004d", "center", 1);
        drawBitmapText(ctx, `SCORE: ${String(score).padStart(6, "0")}`, VIRTUAL_W / 2, 142, "#fff1e8", "center");
        drawBitmapText(ctx, `BEST:  ${String(highScore).padStart(6, "0")}`, VIRTUAL_W / 2, 156, "#ffec27", "center");
        drawBitmapText(ctx, "CLICK OR SPACE", VIRTUAL_W / 2, 184, "#29adff", "center");
        drawBitmapText(ctx, "TO PLAY AGAIN", VIRTUAL_W / 2, 196, "#29adff", "center");
      }
    };

    const tick = (now: number) => {
      if (destroyed) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      update(dt);
      render();
      rafId = window.requestAnimationFrame(tick);
    };

    syncHudAndAudio();
    rafId = window.requestAnimationFrame(tick);

    return {
      setMuted(muted: boolean) {
        synth.muted = muted;
        syncHudAndAudio();
      },
      isMuted() {
        return synth.muted;
      },
      pause() {
        pauseGame("Mission Paused");
      },
      resume() {
        resumeGame();
      },
      destroy() {
        destroyed = true;
        audioManager.setMiniGameActive(false);
        unsubAudioState();
        unsubAudioAutoPause();
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        window.removeEventListener("blur", onWindowBlur);
        document.removeEventListener("pointerdown", onOutsidePointerDown, true);
        document.removeEventListener("focusin", onOutsideFocusIn, true);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        canvas.removeEventListener("click", onCanvasClick);
        canvas.removeEventListener("touchstart", onTouchStart);
        canvas.removeEventListener("touchmove", onTouchMove);
        canvas.removeEventListener("touchend", onTouchEnd);
        canvas.removeEventListener("touchcancel", onTouchEnd);
        pauseBtn.removeEventListener("click", onPauseBtnClick);
        resumeBtn.removeEventListener("click", onResumeClick);
        restartBtn.removeEventListener("click", onRestartClick);
        pauseMuteBtn.removeEventListener("click", onPauseMuteClick);
        bgmSlider.input.removeEventListener("input", onPauseBgmSlider);
        sfxSlider.input.removeEventListener("input", onPauseSfxSlider);
        muteBtn.removeEventListener("click", onMuteClick);
        autoBtn.removeEventListener("click", onAutoClick);
        synth.close();
        containerElement.innerHTML = "";
      },
    };
  },
};

export default PixelPlaneGame;
