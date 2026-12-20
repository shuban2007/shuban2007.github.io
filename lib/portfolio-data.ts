import { assetUrl } from "@/lib/asset-path";

export interface ProjectRepo {
  id: string;
  name: string;
  shortLabel: string;
  category: string;
  tagline: string;
  description: string;
  highlights: string[];
  stack: string[];
  liveUrl: string;
  githubUrl: string;
  logoPath?: string;
  accentColor: string;
  version?: string;
  creatorCredit?: string;
  isNativeMobile?: boolean;
  apkReleaseUrl?: string;
  embedNotes: string;
}

export interface TimelinePhase {
  id: number;
  date: string;
  title: string;
  tag: string;
  desc: string;
  insight: string;
  xpBonus: number;
}

export interface SkillGroup {
  category: string;
  skills: string[];
}

export const PROFILE = {
  name: "Shuban Shinde",
  handle: "shuban2007",
  role: "Creative Technologist & Full-Stack Builder",
  headline: "Creative Technologist.",
  location: "Mumbai, India",
  college: "Thakur College of Engineering and Technology (TCET)",
  degree: "B.Tech in Artificial Intelligence & Data Science",
  summary:
    "I'm Shuban Shinde — a B.Tech student in Artificial Intelligence & Data Science at Thakur College of Engineering and Technology. I'm a creative developer with expertise in visual design, motion graphics, and digital media production. Hackathon winner with a passion for AI application development and privacy-centric software solutions. I turn ideas into functional, visually compelling products.",
  tagline:
    "I build privacy-first web tools and AI-driven products — where clean design meets functional engineering.",
  philosophy: [
    "Build fast, local-first software wherever possible.",
    "Respect user privacy by default, sweat every interface detail, and keep systems clean and explainable.",
    "Focus on user experience and visual storytelling; keep systems simple, clean, and intentional.",
  ],
  identityTags: [
    "AI & Data Science",
    "Privacy-First",
    "Creative Automation",
    "Motion Graphics",
    "UI Design",
    "Prompt Engineering",
    "Open Source",
    "Hackathon Winner",
  ],
  achievement: {
    title: "Winner — ML-2 Web-A-Thon Hackathon",
    event: "VISTA 2026",
    detail: "Recognized for creative implementation and project presentation.",
  },
  contact: {
    email: "shuban1227@gmail.com",
    github: "https://github.com/shuban2007",
    linkedin: "https://www.linkedin.com/in/shuban-shinde-58437838b",
    portfolioUrl: "https://shuban2007.github.io/",
    ctaNote: "Open to collaborations, freelance work, and interesting ideas.",
  },
  copyrightYear: 2026,
} as const;

export const TIMELINE_PHASES: TimelinePhase[] = [
  {
    id: 1,
    date: "Early 2024",
    title: "Curiosity & First Exposure",
    desc: "Discovered AI tools for coding help, debugging, and learning concepts. AI acted like an advanced search and learning assistant.",
    tag: "Beginner",
    insight: "AI changes how you learn — not just what you learn.",
    xpBonus: 150,
  },
  {
    id: 2,
    date: "Mid 2024",
    title: "First Real Use in Projects",
    desc: "Started building small projects like CLI tools and simple applications. Learned effective prompting and began understanding code better.",
    tag: "Learner",
    insight: "Prompting is a skill. The better your input, the better your output.",
    xpBonus: 250,
  },
  {
    id: 3,
    date: "Late 2024",
    title: "Web Development + AI Integration",
    desc: "Built web-based tools using HTML, CSS, and JavaScript with AI assistance. Focus shifted to faster development and UI/UX improvements.",
    tag: "Builder",
    insight: "Building in the browser taught me to think in systems.",
    xpBonus: 350,
  },
  {
    id: 4,
    date: "Early 2025",
    title: "Building Real AI-Driven Ideas",
    desc: "Moved from small tools to product thinking. Built portfolio projects and automation systems using AI for planning and development.",
    tag: "Builder with AI",
    insight: "The shift from coder to product thinker changes everything.",
    xpBonus: 450,
  },
  {
    id: 5,
    date: "Mid 2025",
    title: "Game Dev & Hardware Systems",
    desc: "Built interactive experiences in Roblox Studio and gained hands-on hardware exposure through an ESP32-based environmental monitoring system. Connected real-time software logic with physical sensors, live telemetry, and practical real-world use cases.",
    tag: "Engineer",
    insight: "Software hits differently when it drives both interactive worlds and real hardware.",
    xpBonus: 600,
  },
  {
    id: 6,
    date: "Late 2025",
    title: "Product-Level Thinking",
    desc: "Developed practical solutions like logistics platforms and inventory systems. Focused on solving real-world business problems.",
    tag: "Engineer designing systems",
    insight: "Real problems need real solutions — not just demos.",
    xpBonus: 750,
  },
  {
    id: 7,
    date: "2026 – Present",
    title: "AI-Native Development",
    desc: "Using AI as a full collaborator for building complete applications. Capable of designing, developing, and scaling full-stack projects.",
    tag: "AI-Native Creator",
    insight: "AI isn't a tool anymore. It's a collaborator.",
    xpBonus: 1000,
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Design & Visual Communication",
    skills: [
      "Graphic Design",
      "Branding",
      "Poster Design",
      "Thumbnail Design",
      "Photo Editing & Retouching",
      "Layout Composition",
      "Visual Storytelling",
    ],
  },
  {
    category: "Animation & Video Production",
    skills: [
      "2D Animation",
      "Motion Graphics",
      "Video Editing",
      "Short-form Content Editing",
      "Transitions & Effects",
    ],
  },
  {
    category: "Technical & Product",
    skills: [
      "AI-Assisted Workflows",
      "Prompt Engineering",
      "Creative Automation",
      "UI Concept Design",
      "Rapid Prototyping",
    ],
  },
  {
    category: "Engineering & Media Tools",
    skills: [
      "TypeScript",
      "Python",
      "Kotlin",
      "Next.js",
      "React",
      "Three.js",
      "FastAPI",
      "Scikit-learn",
      "Jetpack Compose",
      "ESP8266 / MQTT",
      "ffmpeg.wasm",
      "Canvas API",
      "CorelDRAW",
      "Adobe Photoshop",
      "Adobe Animate",
      "CapCut",
      "Canva",
    ],
  },
];

export const PROJECTS: ProjectRepo[] = [
  {
    id: "rexmusic",
    name: "RexMusic",
    shortLabel: "RexMusic",
    category: "Mobile & Audio DSP",
    version: "v1.0.22",
    tagline: "Offline-first audiophile Android player built for wired IEMs and USB-C DACs.",
    description:
      "Native Kotlin & Jetpack Compose offline audiophile player featuring real-time Liquid Glass shaders, a Dieter Rams-inspired Vinyl Turntable UI, 48 kHz PCM dual-deck Auto DJ mixing, per-device EQ/DSP profiles, synced karaoke lyrics, and zero tracking.",
    highlights: [
      "Two handcrafted UI modes: optical Liquid Glass shaders & Vinyl Turntable (Dark & Cream)",
      "Per-device sound profiles recalling saved EQ curves per IEM, USB-C DAC, or Bluetooth headset",
      "12-stage Audio Lab DSP: 10-band EQ, parametric EQ, BS2B crossfeed, stereo width, limiter",
      "Shared 48 kHz PCM dual-deck Auto DJ engine with equal-power crossfade & BPM matching",
      "Word-by-word karaoke lyrics via offline .lrc sidecars, embedded tags & LRCLIB",
    ],
    stack: ["Kotlin", "Jetpack Compose", "Android 8-15", "48 kHz PCM DSP", "Media3", "Three.js"],
    liveUrl: "https://rexmusic.antideploy.app/",
    githubUrl: "https://github.com/shuban2007/rexmusic",
    apkReleaseUrl:
      "https://github.com/shuban2007/rexmusic/releases/download/v1.0.22/RexMusic-1.0.22.apk",
    logoPath: assetUrl("/logos/rexmusic.jpeg"),
    accentColor: "#10B981",
    isNativeMobile: true,
    embedNotes: "Official showcase portal & APK download hub at rexmusic.antideploy.app.",
  },
  {
    id: "astra",
    name: "Astra",
    shortLabel: "Astra",
    category: "AI & 3D Systems",
    creatorCredit: "By R3DL1NE.CO",
    tagline: "AI-powered Athlete Digital Twin & explainable performance intelligence engine.",
    description:
      "Measures physiological and training deviations against each athlete's personalized baseline history rather than population averages, pairing a procedural Three.js 3D centerpiece with separate Athlete and Coach dashboards.",
    highlights: [
      "Decision support chain: Baseline -> Deviation -> Contributors -> Confidence -> Recommendation",
      "Computes Readiness, PPI Performance, Recovery, Fatigue, and Injury/Overtraining risk indicators",
      "Procedural Three.js Liquid Chrome centerpiece with automatic 2D Canvas fallback",
      "Permission-controlled Coach & Athlete portals backed by Python ML microservices",
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "Three.js", "Python", "Scikit-learn", "XGBoost"],
    liveUrl: "https://astra-sports.vercel.app/",
    githubUrl: "https://github.com/shuban2007/Astra.",
    logoPath: assetUrl("/logos/astra.png"),
    accentColor: "#22D3EE",
    embedNotes: "Live sports performance frontend hosted at astra-sports.vercel.app.",
  },
  {
    id: "concom",
    name: "ConCom",
    shortLabel: "ConCom",
    category: "Privacy & WebAssembly",
    tagline: "Private, 100% on-device file converter, compressor & archive workbench.",
    description:
      "Drop photos, videos, audio, PDFs, Office documents, structured data, or archives — converted, compressed, and bundled locally via WebAssembly codecs (FFmpeg, 7z-wasm, jSquash) with zero server uploads.",
    highlights: [
      "45 registered formats across 7 categories with batch-compatible target route filtration",
      "3-step mix-and-match pipeline: Convert Format + Compress + Zip/7z/TAR.GZ Archive",
      "Pre-flight magic-byte integrity inspector catching truncated containers & encrypted PDFs",
      "Device-aware batch scheduler scaling concurrency via CPU cores, RAM, and SharedArrayBuffer",
    ],
    stack: ["React 19", "TypeScript", "Vite 6", "FFmpeg WASM", "7z-wasm", "jSquash", "Vitest"],
    liveUrl: "https://concom.antideploy.app/",
    githubUrl: "https://github.com/shuban2007/ConCom",
    logoPath: assetUrl("/logos/concom.png"),
    accentColor: "#E59F28",
    embedNotes: "Live client-side WASM workbench at concom.antideploy.app.",
  },
  {
    id: "phishguard",
    name: "PhishGuard AI",
    shortLabel: "PhishGuard",
    category: "Cybersecurity & ML",
    creatorCredit: "By SlixCrew",
    tagline: "Hybrid real-time phishing detection system & browser extension.",
    description:
      "Analyzes suspicious URLs and SMS/text messages in real time by combining Scikit-learn classification models, Google Safe Browsing threat intelligence, trusted domain validation, and scam keyword scoring.",
    highlights: [
      "Dual scanners: /scan url (Safe Browsing + ML + domain trust) and /scan message (NLP + intent)",
      "Fail-safe scoring architecture returning explainable risk verdicts without storing user input logs",
      "Includes Manifest Chrome Browser Extension for instant in-page URL safety scanning",
    ],
    stack: ["Python", "FastAPI", "Scikit-learn", "Google Safe Browsing", "React 19", "Vite"],
    liveUrl: "https://phishguardai-byslixcrew.netlify.app",
    githubUrl: "https://github.com/shuban2007/PhishGuard_AI",
    logoPath: assetUrl("/logos/phishguard.png"),
    accentColor: "#D94E28",
    embedNotes: "Live URL & SMS phishing scanner hosted at phishguardai-byslixcrew.netlify.app.",
  },
  {
    id: "envmonitor",
    name: "ENV.MONITOR",
    shortLabel: "EnvMonitor",
    category: "IoT & Hardware",
    tagline: "Real-time ESP8266 environmental telemetry dashboard over MQTT-TLS.",
    description:
      "Full-stack IoT monitoring system streaming live temperature (DHT11), humidity, and air quality (MQ-135) readings from an ESP8266 NodeMCU with OLED readout over HiveMQ Cloud MQTT-TLS to a Next.js dashboard.",
    highlights: [
      "Hardware stack: ESP8266 NodeMCU + DHT11 + MQ-135 air quality sensor + local OLED display",
      "Encrypted MQTT over TLS (ports 8883/8884, topic env/data) via HiveMQ Cloud",
      "Automatic live telemetry updates with indoor vs. outdoor environmental comparison",
    ],
    stack: ["ESP8266", "MQTT-TLS", "HiveMQ Cloud", "Next.js 14", "React", "MQTT.js"],
    liveUrl: "https://one-env-monitor.vercel.app",
    githubUrl: "https://github.com/shuban2007/EnvMonitor",
    accentColor: "#34D399",
    embedNotes: "Live IoT MQTT telemetry dashboard at one-env-monitor.vercel.app.",
  },
  {
    id: "datapeel",
    name: "Data Peel",
    shortLabel: "Data Peel",
    category: "Privacy & Web Media",
    tagline: "Peel away hidden EXIF, GPS & device metadata before you share.",
    description:
      "Zero-upload client-side media sanitizer that inspects hidden metadata via exifr and strips EXIF, GPS coordinates, timestamps, and hidden video streams locally using HTML5 Canvas API and ffmpeg.wasm Web Workers.",
    highlights: [
      "Images up to 100 MB sanitized via HTML5 Canvas API redraw with zero metadata retained",
      "Videos up to 1 GB stripped of hidden streams, chapters & metadata via ffmpeg.wasm Web Workers",
      "Interactive Metadata Inspector + itemized Sanitization Report before & after cleaning",
    ],
    stack: ["Next.js 16", "React 19", "ffmpeg.wasm", "exifr", "Canvas API", "Web Workers"],
    liveUrl: "https://data-peel.vercel.app",
    githubUrl: "https://github.com/shuban2007/DataPeel",
    accentColor: "#60A5FA",
    embedNotes:
      "Live metadata stripper at data-peel.vercel.app (COOP/COEP headers isolate WASM workers).",
  },
];
