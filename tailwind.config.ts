import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "gca-black": "#000000",
        "gca-red": "#E50914",
        "gca-gold": "#D4AF37"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(229, 9, 20, 0.25), 0 16px 40px rgba(229, 9, 20, 0.12)"
      }
    }
  },
  plugins: []
} satisfies Config;

