import { type Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Soft lavender/purple
        lavender: {
          50: "#faf8ff",
          100: "#f3efff",
          200: "#e9e0ff",
          300: "#d4c5fe",
          400: "#b89dfc",
          500: "#9b71f8",
          600: "#8b4fef",
          700: "#7c3ddb",
          800: "#6832b7",
          900: "#562b95",
        },
        // Warm gold
        gold: {
          50: "#fffcf0",
          100: "#fff6d4",
          200: "#ffedaa",
          300: "#ffe07a",
          400: "#ffd24d",
          500: "#f4b740",
          600: "#d49520",
          700: "#a87118",
        },
        // Soft mint
        mint: {
          50: "#f0fdf6",
          100: "#dbfce8",
          200: "#b9f8d3",
          300: "#84f0b1",
          400: "#48de84",
          500: "#20c663",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Outfit", "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 2px 20px rgba(0, 0, 0, 0.04)",
        "soft-lg": "0 8px 40px rgba(0, 0, 0, 0.06)",
        "soft-xl": "0 12px 60px rgba(0, 0, 0, 0.08)",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out forwards",
        "slide-up": "slideUp 0.6s ease-out forwards",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
