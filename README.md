<div align="center">

<img src="./public/logo.png" alt="shuban.githubpages logo" width="84" height="84" />

# shuban.githubpages — SHUBAN_OS // Arcade Workstation 2.6

**An interactive retro desktop OS portfolio crafted as a static Next.js application.**  
Built by **Shuban Shinde** — Creative Technologist, Full-Stack Builder, and VISTA 2026 ML-2 Web-A-Thon Hackathon Winner.

[![GitHub Pages](https://img.shields.io/badge/Host-GitHub%20Pages-0A0F14?style=flat-square&logo=github&logoColor=E59F28)](https://shuban2007.github.io/portfolio/)
[![Next.js](https://img.shields.io/badge/Next.js-16%20Static%20Export-0A0F14?style=flat-square&logo=nextdotjs&logoColor=38D5D8)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0A0F14?style=flat-square&logo=typescript&logoColor=38D5D8)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-0A0F14?style=flat-square&logo=tailwindcss&logoColor=38D5D8)](https://tailwindcss.com/)

**Live Site:** [https://shuban2007.github.io/portfolio/](https://shuban2007.github.io/portfolio/)

</div>

---

## Overview

**`shuban.githubpages`** reimagines a personal software portfolio as a responsive, dark-mode retro CRT workstation (`SHUBAN_OS v2.6`). Instead of static project cards, visitors boot into an interactive desktop shell featuring movable OS windows, live sandboxed project demos, an original 3-stage arcade mini-game, spatial LCD shader overlays, ambient seasonal music playback, and local geolocation telemetry—exported 100% statically with zero backend tracking.

---

## Core OS Capabilities

| Application / Module | Description |
| :--- | :--- |
| **`SHUBAN BIOS v2.6`** | Authentic 6.0-second cold boot sequence (`BootScreenOverlay`) with sequential hardware/audio diagnostics, paired with SPA session continuity when closing subpages. |
| **`DEV_ROADMAP.EXE`** | Movable, maximizable, pan-and-inspect 7-stage engineering journey (`Early 2024` through `2026 – Present`) adapting dynamically via `ResizeObserver` to any viewport ratio. |
| **`PIXEL_PLANE.EXE`** | Zero-dependency **HTML5 Canvas (`180x320`)** vertical-scrolling 3-stage shooter with procedural 16-color pixel bitmaps, 6 enemy classes, 3 bosses, Web Audio 8-bit synth SFX, **game-only audio mute** (preserving OS music), interactive Pause/Resume overlay, and automatic pause when interacting outside the game window. |
| **`AUDIO_DECK.EXE`** | Docked bottom-right mini music player with Core (`Default BGM`, `Techno Pulse`, `Beach Vibes`) and Seasonal (`Summer`, `Winter`, `Rain`) themes, shuffle/transport controls, independent `25%` BGM / `50%` SFX defaults, and non-overlapping HTML5 Audio channels. |
| **`WEATHER.SYS` & Tray** | Top-right desktop & mobile weather widget + taskbar clock (`12H`/`24H` calendar popover) pulling live [Open-Meteo](https://open-meteo.com/) telemetry via browser geolocation or instant city presets (`Mumbai`, `Tokyo`, `London`, `Reykjavik`), with `°C`/`°F` toggling and seasonal track sync. |
| **Animated LCD Shader** | Toggleable `GLITCH` (V-sync sweep + dual wandering sync-tear bands), `LOW`, and `CLEAN` CRT overlays honoring `prefers-reduced-motion`. |

---

## Featured Open-Source Projects

Every flagship project is accessible directly inside sandboxed OS windows (`Live Demo` + `Specs & Stack`) and from the Start Menu and taskbar pins:

| Project | Domain | Repository | Live Demo |
| :--- | :--- | :--- | :--- |
| **RexMusic** | Android Audio Player · Kotlin DSP & 48 kHz PCM Auto DJ | [shuban2007/rexmusic](https://github.com/shuban2007/rexmusic) | [rexmusic.antideploy.app](https://rexmusic.antideploy.app/) |
| **Astra** *(By R3DL1NE.CO)* | AI Athlete Digital Twin · Three.js & Python ML | [shuban2007/Astra.](https://github.com/shuban2007/Astra.) | [astra-sports.vercel.app](https://astra-sports.vercel.app/) |
| **ConCom** | Zero-Upload WebAssembly File Converter & Archive Workbench | [shuban2007/ConCom](https://github.com/shuban2007/ConCom) | [concom.antideploy.app](https://concom.antideploy.app/) |
| **PhishGuard AI** *(By SlixCrew)* | Hybrid FastAPI & ML Phishing Scanner + Chrome Extension | [shuban2007/PhishGuard_AI](https://github.com/shuban2007/PhishGuard_AI) | [phishguardai-byslixcrew.netlify.app](https://phishguardai-byslixcrew.netlify.app) |
| **ENV.MONITOR** | ESP8266 NodeMCU Environmental Telemetry over MQTT-TLS | [shuban2007/EnvMonitor](https://github.com/shuban2007/EnvMonitor) | [one-env-monitor.vercel.app](https://one-env-monitor.vercel.app) |
| **Data Peel** | Client-Side Canvas & `ffmpeg.wasm` Metadata Sanitizer | [shuban2007/DataPeel](https://github.com/shuban2007/DataPeel) | [data-peel.vercel.app](https://data-peel.vercel.app) |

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

To build locally with the exact GitHub Pages `/portfolio` subpath:

```bash
# macOS / Linux
GITHUB_PAGES=1 npx next build

# Windows PowerShell
$env:GITHUB_PAGES="1"; npx next build
```

Preview the generated `./out` static output using any static file server (e.g., `npx serve out`).

---

## GitHub Pages Deployment

Deployment is automated by [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) on every push to `main`:

1. Sets `GITHUB_PAGES=1` so Next.js exports static assets configured cleanly for `/portfolio/`.
2. Runs `npm run lint` and `npx next build` (`./out` + `.nojekyll`).
3. Publishes `./out` via `actions/upload-pages-artifact` and `actions/deploy-pages`.

Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions** in the `shuban2007/portfolio` repository.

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
