/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "#0D0F0E",
        surface: "#151918",
        "surface-2": "#1B201E",
        signal: {
          invest: "#22C55E",
          pass: "#EF4444",
          watch: "#D4A72C",
        },
        neon: {
          cyan: "#22C55E",
          violet: "#D4A72C",
          gold: "#D4A72C",
        },
        ink: {
          DEFAULT: "#F5F3EA",
          muted: "#9CA3AF",
          faint: "#6B7280",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        "neon-cyan": "0 2px 12px rgba(34,197,94,0.25), 0 0 30px rgba(34,197,94,0.08)",
        "neon-invest": "0 2px 12px rgba(34,197,94,0.25), 0 0 30px rgba(34,197,94,0.08)",
        "neon-pass": "0 2px 12px rgba(239,68,68,0.25), 0 0 30px rgba(239,68,68,0.08)",
        "neon-violet": "0 2px 12px rgba(212,167,44,0.25), 0 0 30px rgba(212,167,44,0.08)",
        glass: "0 4px 20px rgba(0,0,0,0.4)",
      },
      backgroundImage: {
        "grid-glow":
          "radial-gradient(circle at 20% 0%, rgba(212,167,44,0.06), transparent 45%), radial-gradient(circle at 85% 15%, rgba(34,197,94,0.06), transparent 40%), radial-gradient(circle at 50% 100%, rgba(34,197,94,0.04), transparent 45%)",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.55 },
        },
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        floatUp: {
          "0%": { transform: "translateY(8px)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 },
        },
      },
      animation: {
        pulseGlow: "pulseGlow 2.4s ease-in-out infinite",
        scanline: "scanline 2.4s linear infinite",
        floatUp: "floatUp 0.5s ease forwards",
      },
    },
  },
  plugins: [],
};
