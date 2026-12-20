import type { Config } from "tailwindcss";

const rgb = (v: string) => `rgb(var(${v}) / <alpha-value>)`;

/**
 * Design system tokens. Semantic colours are CSS variables (see globals.css) so the
 * light/dark palettes from the reference design switch with the `.dark` class.
 * Legacy aliases (bg/surface/surface2/ink/muted/line/accent) map onto the same tokens so
 * existing tool components inherit the new palette.
 */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: "#0EA5E9",
        success: "#047857",
        warning: "#B45309",

        primary: rgb("--primary"),
        "on-primary": rgb("--on-primary"),
        "primary-container": rgb("--primary-container"),
        "on-primary-container": rgb("--on-primary-container"),
        secondary: rgb("--secondary"),
        "on-secondary": rgb("--on-secondary"),
        "secondary-container": rgb("--secondary-container"),
        "on-secondary-container": rgb("--on-secondary-container"),
        tertiary: rgb("--tertiary"),
        "on-tertiary": rgb("--on-tertiary"),
        "tertiary-container": rgb("--tertiary-container"),
        "on-tertiary-container": rgb("--on-tertiary-container"),
        error: rgb("--error"),
        "on-error": rgb("--on-error"),
        background: rgb("--background"),
        "on-background": rgb("--on-background"),
        surface: rgb("--surface"),
        "surface-container-lowest": rgb("--surface-container-lowest"),
        "surface-container-low": rgb("--surface-container-low"),
        "surface-container": rgb("--surface-container"),
        "surface-container-high": rgb("--surface-container-high"),
        "on-surface": rgb("--on-surface"),
        "on-surface-variant": rgb("--on-surface-variant"),
        outline: rgb("--outline"),
        "outline-variant": rgb("--outline-variant"),
        "inverse-surface": rgb("--inverse-surface"),
        "inverse-on-surface": rgb("--inverse-on-surface"),

        /* legacy aliases */
        bg: rgb("--background"),
        ink: rgb("--on-surface"),
        muted: rgb("--on-surface-variant"),
        line: rgb("--outline-variant"),
        surface2: rgb("--surface-container-low"),
      },
      borderRadius: { sm: "6px", DEFAULT: "8px", md: "10px", lg: "12px", xl: "16px", full: "9999px" },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "section-md": "48px",
        "section-lg": "72px",
        "page-margin": "32px",
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        headline: ["var(--font-space-grotesk)", "sans-serif"],
        title: ["var(--font-instrument-sans)", "sans-serif"],
        body: ["var(--font-instrument-sans)", "sans-serif"],
        label: ["var(--font-instrument-sans)", "sans-serif"],
        mono: ["var(--font-space-mono)", "monospace"],
      },
      fontSize: {
        "display-lg": ["52px", { lineHeight: "58px", letterSpacing: "-1.2px", fontWeight: "700" }],
        "display-lg-mobile": ["32px", { lineHeight: "38px", letterSpacing: "-0.6px", fontWeight: "700" }],
        "headline-lg": ["36px", { lineHeight: "42px", letterSpacing: "-0.8px", fontWeight: "700" }],
        "headline-lg-mobile": ["26px", { lineHeight: "32px", letterSpacing: "-0.4px", fontWeight: "700" }],
        "headline-md": ["24px", { lineHeight: "30px", letterSpacing: "-0.3px", fontWeight: "600" }],
        "title-lg": ["18px", { lineHeight: "24px", letterSpacing: "-0.1px", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "600" }],
        "body-lg": ["18px", { lineHeight: "28px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["15px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "19px", letterSpacing: "0px", fontWeight: "400" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "600" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.6px", fontWeight: "700" }],
        "mono-md": ["13px", { lineHeight: "18px", letterSpacing: "0px", fontWeight: "400" }],
      },
      transitionDuration: { "state-change": "120ms", "surface-enter": "220ms", "surface-exit": "150ms" },
      transitionTimingFunction: { "state-change": "ease-out", "surface-enter": "cubic-bezier(0.2, 0, 0, 1)", "surface-exit": "cubic-bezier(0.3, 0, 1, 1)" },
    },
  },
  plugins: [],
};
export default config;
