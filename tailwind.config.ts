import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        accentRed: "#E50914",
        accentGold: "#D4AF37"
      },
      backgroundImage: {
        "hero-fade":
          "radial-gradient(circle at center, rgba(229,9,20,0.18) 0%, rgba(0,0,0,0.96) 60%)"
      },
      boxShadow: {
        card: "0 12px 35px rgba(0,0,0,0.55)"
      }
    }
  },
  plugins: []
};

export default config;
