/** @type {import('tailwindcss').Config} */
import daisyui from "daisyui";

export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--portfolio-bg) / <alpha-value>)",
        surface: "rgb(var(--portfolio-surface) / <alpha-value>)",
        text: "rgb(var(--portfolio-text) / <alpha-value>)",
        muted: "rgb(var(--portfolio-muted) / <alpha-value>)",
        border: "rgb(var(--portfolio-border) / <alpha-value>)",
        accent: "rgb(var(--portfolio-accent) / <alpha-value>)",
        "accent-hover": "rgb(var(--portfolio-accent-hover) / <alpha-value>)",
        "on-accent": "rgb(var(--portfolio-on-accent) / <alpha-value>)",
        overlay: "var(--portfolio-overlay)",
        page: "rgb(var(--portfolio-bg) / <alpha-value>)",
        ink: "rgb(var(--portfolio-text) / <alpha-value>)",
        hairline: "rgb(var(--portfolio-border) / <alpha-value>)",
        line: "rgb(var(--portfolio-border) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Inter Tight", "sans-serif"],
        display: ["Bricolage Grotesque", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      keyframes: {
        "loading-enter": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "loading-progress": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(333%)" },
        },
        "loading-skeleton": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        "overlay-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "panel-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "view-enter": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "tab-enter": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "loading-enter": "loading-enter 200ms ease-out",
        "loading-progress": "loading-progress 1.2s ease-in-out infinite",
        "loading-skeleton": "loading-skeleton 1.6s ease-in-out infinite",
        "overlay-in": "overlay-in 150ms ease-out",
        "panel-in": "panel-in 200ms ease-out",
        "view-enter": "view-enter 200ms ease-out",
        "tab-enter": "tab-enter 200ms ease-out",
      },
    },
  },
  plugins: [
    daisyui,
  ],
  daisyui: {
    themes: ["light", "dark", "cupcake"],
  },
}