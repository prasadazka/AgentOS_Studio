import type { Config } from "tailwindcss";

/** A colour from src/styles/tokens.css, with Tailwind opacity modifiers still working. */
const tok = (rgbVar: string) => `rgb(var(--rgb-${rgbVar}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // The old indigo action scale, now the Sydiqa ink scale.
        primary: {
          50: tok("sunken"),
          100: tok("skip-bg"),
          200: tok("beige-200"),
          300: tok("faint"),
          400: tok("mute"),
          500: tok("ink-2"),
          600: tok("ink"),
          700: tok("ink-hover"),
          800: tok("ink"),
          900: tok("ink"),
        },
        // Warm greys on the same tokens.
        gray: {
          50: tok("paper-2"),
          100: tok("sunken"),
          200: tok("gray-200"),
          300: tok("gray-300"),
          400: tok("gray-400"),
          500: tok("mute"),
          600: tok("gray-600"),
          700: tok("ink-2"),
          800: tok("gray-800"),
          900: tok("ink"),
        },
        ink: tok("ink"),
        "ink-2": tok("ink-2"),
        paper: tok("paper"),
        "paper-2": tok("paper-2"),
        surface: tok("surface"),
        sunken: tok("sunken"),
        mute: tok("mute"),
        faint: tok("faint"),
        rule: "var(--rule)",
        "rule-2": "var(--rule-2)",
        success: tok("ok"),
        warning: tok("wait-line"),
        danger: tok("no"),
        background: "var(--bg-primary)",
        foreground: "var(--text-primary)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        DEFAULT: "8px",
      },
      backgroundImage: {
        "brand-gradient": "var(--brand-gradient)",
      },
      keyframes: {
        "fade-in-down": {
          "0%": { opacity: "0", transform: "translateX(-50%) translateY(-6px)" },
          "100%": { opacity: "1", transform: "translateX(-50%) translateY(0)" },
        },
      },
      animation: {
        "fade-in-down": "fade-in-down 0.15s ease-out",
      },
      boxShadow: {
        // Structure comes from hairlines; shadows are for floating layers only.
        card: "none",
        "card-hover": "none",
        elevated: "var(--shadow-float)",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
