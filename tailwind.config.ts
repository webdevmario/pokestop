import packPlay from "@webdevmario/pack-play/tailwind-preset";
import type { Config } from "tailwindcss";

/**
 * The semantic colour, radius, shadow and type-scale tokens come from the
 * pack-play preset, which the engine's UI primitives are written against. The
 * values behind them are CSS variables, declared in the engine's styles.css and
 * overridable in globals.css — so re-skinning is a variable change, not a
 * config change.
 *
 * Only what is specific to this app lives here.
 */
const config: Config = {
  presets: [packPlay],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    // Tailwind only emits classes it can see, and the primitives live here.
    "./node_modules/@webdevmario/pack-play/src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Pokemon types — also consumed from TYPE_COLORS in lib/pokemon.ts for
        // inline styles where the type is only known at runtime.
        type: {
          normal: "#A8A77A",
          fire: "#EE8130",
          water: "#6390F0",
          electric: "#F7D02C",
          grass: "#7AC74C",
          ice: "#96D9D6",
          fighting: "#C22E28",
          poison: "#A33EA1",
          ground: "#E2BF65",
          flying: "#A98FF3",
          psychic: "#F95587",
          bug: "#A6B91A",
          rock: "#B6A136",
          ghost: "#735797",
          dragon: "#6F35FC",
          dark: "#705746",
          steel: "#B7B7CE",
          fairy: "#D685AD",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        fadeInUp: {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        float: "float 3s ease-in-out infinite",
        "fade-in-up": "fadeInUp 0.5s ease-out forwards",
        "spin-slow": "spin-slow 8s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
