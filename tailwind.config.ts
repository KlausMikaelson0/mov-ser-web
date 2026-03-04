import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      colors: {
        gc: {
          black: "#000000",
          panel: "#0b0b0b",
          panel2: "#111111",
          border: "rgba(255,255,255,0.10)",
          text: "rgba(255,255,255,0.92)",
          muted: "rgba(255,255,255,0.70)",
          red: "#E50914",
          gold: "#D4AF37"
        }
      },
      boxShadow: {
        glowRed: "0 0 0 1px rgba(229,9,20,0.35), 0 20px 60px rgba(229,9,20,0.15)"
      }
    }
  },
  plugins: []
} satisfies Config;

