/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        synora: {
          darkest: "#070605",
          bg: "#0C0907",
          card: "#14100C",
          cardHover: "#1C1610",
          cardMuted: "#100D0A",
          border: "rgba(255, 240, 220, 0.08)",
          borderGold: "rgba(212, 150, 58, 0.35)",
          textPrimary: "#F4EDE4",
          textSecondary: "#BFB3A2",
          textMuted: "#857969",
          gold: "#D4963A",
          goldLight: "#E5A94C",
          goldPale: "#F3C87B",
          bronze: "#8C6228",
          emerald: "#5FA876",
          amber: "#D4963A",
          rose: "#C95B5B",
        },
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "SFMono-Regular", "Menlo", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-up": "slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
