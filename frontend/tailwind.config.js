/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#05080D",
        surface: "#0D1420",
        surface2: "#121B2B",
        surface3: "#182541",
        emerald: {
          DEFAULT: "#12E19F",
          dim: "#0B9B70",
        },
        cyan: {
          DEFAULT: "#33C7FF",
          dim: "#1C87AD",
        },
        amber: "#FFB454",
        danger: "#FF5470",
        ink: "#E7F0FA",
        muted: "#7C8DA6",
      },
      fontFamily: {
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px -6px rgba(51,199,255,0.45)",
        glowEmerald: "0 0 24px -6px rgba(18,225,159,0.45)",
        glowDanger: "0 0 24px -6px rgba(255,84,112,0.45)",
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(rgba(51,199,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(51,199,255,0.06) 1px, transparent 1px)",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        blob: {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(30px, -40px) scale(1.1)" },
          "66%": { transform: "translate(-20px, 20px) scale(0.95)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
        radarSweep: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        scan: "scan 2.2s ease-in-out infinite",
        blob: "blob 14s infinite ease-in-out",
        pulseGlow: "pulseGlow 2.4s ease-in-out infinite",
        radarSweep: "radarSweep 3s linear infinite",
      },
    },
  },
  plugins: [],
};
