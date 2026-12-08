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
        navy: {
          deep: "rgb(var(--rgb-navy-deep) / <alpha-value>)",
          DEFAULT: "rgb(var(--rgb-navy) / <alpha-value>)",
        },
        cobalt: {
          DEFAULT: "rgb(var(--rgb-cobalt) / <alpha-value>)",
          hover: "rgb(var(--rgb-cobalt-hover) / <alpha-value>)",
        },
        sky: {
          accent: "rgb(var(--rgb-sky) / <alpha-value>)",
        },
        silver: "rgb(var(--rgb-silver) / <alpha-value>)",
        ice: "rgb(var(--rgb-ice) / <alpha-value>)",

        canvas: "rgb(var(--rgb-canvas) / <alpha-value>)",
        surface: "rgb(var(--rgb-surface) / <alpha-value>)",
        subtle: "rgb(var(--rgb-subtle) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--rgb-ink) / <alpha-value>)",
          elevated: "rgb(var(--rgb-ink-elevated) / <alpha-value>)",
        },
        text: {
          primary: "rgb(var(--rgb-text-primary) / <alpha-value>)",
          secondary: "rgb(var(--rgb-text-secondary) / <alpha-value>)",
          muted: "rgb(var(--rgb-text-muted) / <alpha-value>)",
          onInk: "rgb(var(--rgb-text-on-ink) / <alpha-value>)",
          onInkMuted: "rgb(var(--rgb-text-on-ink-muted) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--rgb-accent-primary) / <alpha-value>)",
          hover: "rgb(var(--rgb-accent-primary-hover) / <alpha-value>)",
          sky: "rgb(var(--rgb-accent-sky) / <alpha-value>)",
          whatsapp: "rgb(var(--rgb-accent-whatsapp) / <alpha-value>)",
          whatsappHover: "rgb(var(--rgb-accent-whatsapp-hover) / <alpha-value>)",
        },
        border: {
          subtle: "rgb(var(--rgb-border-subtle) / <alpha-value>)",
          strong: "rgb(var(--rgb-border-strong) / <alpha-value>)",
        },
        status: {
          success: "rgb(var(--rgb-status-success) / <alpha-value>)",
          warning: "rgb(var(--rgb-status-warning) / <alpha-value>)",
          error: "rgb(var(--rgb-status-error) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "-apple-system", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)",
        pillar: "var(--shadow-pillar)",
        sticky: "var(--shadow-sticky)",
        drawer: "var(--shadow-drawer)",
        floating: "var(--shadow-floating)",
      },
      maxWidth: {
        container: "var(--container-max)",
      },
    },
  },
  plugins: [],
};

export default config;
