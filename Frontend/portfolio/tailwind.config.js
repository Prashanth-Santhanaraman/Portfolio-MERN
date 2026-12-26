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
        "view-enter": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "view-enter": "view-enter 200ms ease-out",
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