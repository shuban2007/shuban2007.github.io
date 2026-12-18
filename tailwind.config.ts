import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "#0A0F14",
        console: "#141820",
        "console-edge": "#222A33",
        crt: "#0F242B",
        "crt-deep": "#09181D",
        putty: "#DBD8CC",
        "putty-light": "#ECEAE0",
        "putty-dark": "#A8A59A",
        ink: "#161D26",
        "title-bar": "#343D48",
        "title-inactive": "#525D6A",
        amber: "#E59F28",
        vermilion: "#D04A29",
        cyan: "#38D5D8",
        emerald: "#10B981",
      },
      fontFamily: {
        marquee: ['"Finlandica Headline"', '"Finlandica"', "sans-serif"],
        display: ['"Chakra Petch"', "sans-serif"],
        ui: ['"Public Sans"', "sans-serif"],
        mono: ['"Share Tech Mono"', "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
