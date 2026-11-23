import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Agent OS brand indigo — #1C2FBA is the action colour, #5166ED the mark
        primary: {
          50: "#EEF0FD",
          100: "#DBDEF4",
          200: "#BFC6F7",
          300: "#9292FA",
          400: "#7480F2",
          500: "#5166ED",
          600: "#1C2FBA",
          700: "#1829A3",
          800: "#15238A",
          900: "#2D264B",
        },
        gray: {
          50: "#F7F8FB",
          100: "#F1F2F7",
          200: "#E4E5EC",
          300: "#D4D6E0",
          400: "#A9ABBC",
          500: "#77788C",
          600: "#65667C",
          700: "#55566F",
          800: "#2B3147",
          900: "#081426",
        },
        success: "#1BA97B",
        warning: "#F5A524",
        danger: "#E5484D",
        background: "var(--bg-primary)",
        foreground: "var(--text-primary)",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: ["var(--font-museo)", '"MuseoModerno"', "system-ui", "sans-serif"],
        mono: ['"Geist Mono"', "ui-monospace", "monospace"],
      },
      borderRadius: {
        DEFAULT: "8px",
      },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(90deg, #2D264B 0%, #1C2FBA 50%, #9292FA 100%)",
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
        card: "0 1px 2px 0 rgba(8,20,38,0.06), 0 1px 3px 1px rgba(8,20,38,0.05)",
        "card-hover":
          "0 1px 3px 0 rgba(8,20,38,0.08), 0 6px 16px -4px rgba(28,47,186,0.12)",
        elevated:
          "0 8px 24px -6px rgba(8,20,38,0.14), 0 2px 6px rgba(8,20,38,0.06)",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
