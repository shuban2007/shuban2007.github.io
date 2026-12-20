<div align="center">
  <img src="./public/logo.png" alt="Shuban Shinde logo" width="84" height="84" />
  <h1>Shuban Shinde — Interactive Retro OS Portfolio</h1>
  <p>
    <strong>An interactive retro workstation portfolio built with Next.js static export.</strong><br />
    Creative Technologist · Full-Stack Builder · VISTA 2026 ML-2 Web-A-Thon Hackathon Winner
  </p>
  <p>
    <a href="https://shuban2007.github.io/"><img src="https://img.shields.io/badge/Host-GitHub%20Pages-0A0F14?style=flat-square&logo=github&logoColor=E59F28" alt="GitHub Pages" /></a>
    <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16%20Static%20Export-0A0F14?style=flat-square&logo=nextdotjs&logoColor=38D5D8" alt="Next.js" /></a>
    <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5-0A0F14?style=flat-square&logo=typescript&logoColor=38D5D8" alt="TypeScript" /></a>
    <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind%20CSS-3.4-0A0F14?style=flat-square&logo=tailwindcss&logoColor=38D5D8" alt="Tailwind CSS" /></a>
  </p>
  <p><strong>Live Site:</strong> <a href="https://shuban2007.github.io/">https://shuban2007.github.io/</a></p>
</div>

---

## Overview

**`SHUBAN_OS`** is a static, client-first developer portfolio designed around an interactive retro CRT workstation UI (`v2.6`). Instead of static project cards, visitors boot into a responsive desktop workspace featuring movable OS windows, live sandboxed project demos, an original 3-stage arcade mini-game, spatial LCD shader overlays, ambient seasonal music playback, and local geolocation weather telemetry—without backend databases or analytics tracking.

---

## Core OS Capabilities

| Application / Module             | Description                                                                                                                                                                                                                                                                                                                                 |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`SHUBAN BIOS v2.6`**   | Authentic 4.0-second cold boot sequence (`BootScreenOverlay`) with sequential hardware/audio diagnostics, paired with SPA session continuity when closing subpages.                                                                                                                                                                       |
| **`DEV_ROADMAP.EXE`**    | Movable, maximizable, pan-and-inspect 7-stage engineering journey (`Early 2024` through `2026 – Present`) adapting dynamically via `ResizeObserver` to any viewport ratio.                                                                                                                                                           |
| **`PIXEL_PLANE.EXE`**    | Zero-dependency **HTML5 Canvas (`180x320`)** vertical-scrolling 3-stage shooter with procedural 16-color pixel bitmaps, 6 enemy classes, 3 bosses, Web Audio 8-bit synth SFX, **game-only audio mute** (preserving OS music), interactive Pause/Resume overlay, and automatic pause when interacting outside the game window. |
| **`AUDIO_DECK.EXE`**     | Docked bottom-right mini music player with Core (`Default BGM`, `Techno Pulse`, `Beach Vibes`) and Seasonal (`Summer`, `Winter`, `Rain`) themes, shuffle/transport controls, independent `25%` BGM / `50%` SFX defaults, and non-overlapping HTML5 Audio channels.                                                          |
| **`WEATHER.SYS` & Tray** | Top-right desktop & mobile weather widget + taskbar clock (`12H`/`24H` calendar popover) pulling live [Open-Meteo](https://open-meteo.com/) telemetry via browser geolocation or instant city presets (`Mumbai`, `Tokyo`, `London`, `Reykjavik`), with `°C`/`°F` toggling and seasonal track sync.                         |
| **Animated LCD Shader**    | Toggleable `GLITCH` (V-sync sweep + dual wandering sync-tear bands), `LOW`, and `CLEAN` CRT overlays honoring `prefers-reduced-motion`.                                                                                                                                                                                             |

---

## Featured Open-Source Projects

Every flagship project is accessible directly inside sandboxed OS windows (`Live Demo` + `Specs & Stack`) and from the Start Menu and taskbar pins:

| Project                                   | Domain                                                     | Repository                                                             | Live Demo                                                                         |
| :---------------------------------------- | :--------------------------------------------------------- | :--------------------------------------------------------------------- | :-------------------------------------------------------------------------------- |
| **RexMusic**                        | Android Audio Player · Kotlin DSP & 48 kHz PCM Auto DJ    | [shuban2007/rexmusic](https://github.com/shuban2007/rexmusic)           | [rexmusic.antideploy.app](https://rexmusic.antideploy.app/)                        |
| **Astra** *(By R3DL1NE.CO)*       | AI Athlete Digital Twin · Three.js & Python ML            | [shuban2007/Astra.](https://github.com/shuban2007/Astra.)               | [astra-sports.vercel.app](https://astra-sports.vercel.app/)                        |
| **ConCom**                          | Zero-Upload WebAssembly File Converter & Archive Workbench | [shuban2007/ConCom](https://github.com/shuban2007/ConCom)               | [concom.antideploy.app](https://concom.antideploy.app/)                            |
| **PhishGuard AI** *(By SlixCrew)* | Hybrid FastAPI & ML Phishing Scanner + Chrome Extension    | [shuban2007/PhishGuard_AI](https://github.com/shuban2007/PhishGuard_AI) | [phishguardai-byslixcrew.netlify.app](https://phishguardai-byslixcrew.netlify.app) |
| **ENV.MONITOR**                     | ESP8266 NodeMCU Environmental Telemetry over MQTT-TLS      | [shuban2007/EnvMonitor](https://github.com/shuban2007/EnvMonitor)       | [one-env-monitor.vercel.app](https://one-env-monitor.vercel.app)                   |
| **Data Peel**                       | Client-Side Canvas & `ffmpeg.wasm` Metadata Sanitizer    | [shuban2007/DataPeel](https://github.com/shuban2007/DataPeel)           | [data-peel.vercel.app](https://data-peel.vercel.app)                               |

---

## Routes & Privacy Architecture

- `/` — Main `SHUBAN_OS` retro desktop workstation (plus `?app=<id>` deep-linking and handheld UI `< 1024px`).
- `/about` — Complete profile, VISTA 2026 achievement breakdown, 7-phase timeline, skills matrix, and repository launcher.
- `/privacy-policy` — Transparent documentation of zero-upload architecture and opt-in browser APIs (Open-Meteo weather / BigDataCloud reverse geocoding only when requested).
- `/cookie-policy` — Live interactive `localStorage` inspector and one-click reset registry covering all client preferences (`shuban_os_*` and `pixel_plane_highscore`).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, `output: "export"`, `trailingSlash: true`)
- **UI & Motion:** React 19, TypeScript 5, Tailwind CSS 3.4, Framer Motion 12, Lucide React
- **Audio & Graphics:** Custom `OsAudioCoordinator` (Web Audio API + isolated `HTMLAudioElement` buses), procedural Canvas sprites (`ctx.imageSmoothingEnabled = false`)
- **Hosting:** GitHub Pages via [GitHub Actions](./.github/workflows/deploy.yml) (`ubuntu-latest` -> `out/`)

---

## Local Development & Static Build

### Prerequisites

- Node.js 20+ (22 recommended)
- npm 10+

### Commands

```bash
# Install dependencies
npm ci

# Start local development server (http://localhost:3000)
npm run dev

# Run ESLint validation
npm run lint

# Build root-relative static bundle into ./out
npm run build
```

To build locally with an optional subpath (for forked project pages):

```bash
# macOS / Linux
PAGES_BASE_PATH=/portfolio npm run build

# Windows PowerShell
$env:PAGES_BASE_PATH="/portfolio"; npm run build
```

Preview the generated `./out` static output using any static file server (e.g., `npx serve out`).

---

## GitHub Pages Deployment (`shuban2007.github.io`)

Deployment is automated by [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) on every push to `main`:

1. Resolves the repository base path via `actions/configure-pages` (root `/` when hosted in `shuban2007/shuban2007.github.io`).
2. Runs `npm run lint` and `npm run build` (`./out`, `.nojekyll`, and mirrored RSC `.txt` routes).
3. Publishes `./out` via `actions/upload-pages-artifact` and `actions/deploy-pages`.

Make sure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions** in `shuban2007/shuban2007.github.io`.

---

## Project Structure

```text
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deploy workflow
├── app/                           # App Router routes (/, /about, /privacy-policy, /cookie-policy)
├── components/                    # OS workstation, widgets, subpage shell & window chrome
├── lib/                           # Portfolio catalog, audio bus, weather API, Pixel Plane engine
├── public/                        # Static fonts, chassis overlay, wallpaper, logos, icons & audio
├── next.config.mjs                # Static export + conditional GitHub Pages basePath config
└── tailwind.config.ts             # Dark CRT phosphor & retro putty design tokens
```

---

## Author & Contact

**Shuban Shinde** — B.Tech in Artificial Intelligence & Data Science (TCET, Mumbai)

- **GitHub:** [github.com/shuban2007](https://github.com/shuban2007)
- **LinkedIn:** [linkedin.com/in/shuban-shinde-58437838b](https://www.linkedin.com/in/shuban-shinde-58437838b)
- **Email:** [shuban1227@gmail.com](mailto:shuban1227@gmail.com)
