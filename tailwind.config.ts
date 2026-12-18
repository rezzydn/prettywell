import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.25rem",
        sm: "1.5rem",
        lg: "2rem",
        xl: "3rem",
      },
      screens: {
        "2xl": "1320px",
      },
    },
    extend: {
      colors: {
        paper: token("--paper"),
        surface: token("--surface"),
        ink: token("--ink"),
        "ink-muted": token("--ink-muted"),
        "ink-soft": token("--ink-soft"),
        line: token("--line"),
        brand: {
          DEFAULT: token("--brand"),
          ink: token("--brand-ink"),
          soft: token("--brand-soft"),
          tint: token("--brand-tint"),
        },
        peach: token("--peach"),
        sage: token("--sage"),
        bone: token("--bone"),
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      fontSize: {
        eyebrow: ["0.6875rem", { lineHeight: "1", letterSpacing: "0.18em" }],
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        sm: "0.125rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
      },
      boxShadow: {
        soft: "0 1px 0 0 rgb(0 0 0 / 0.02), 0 8px 24px -12px rgb(60 22 40 / 0.12)",
        ring: "0 0 0 1px var(--line)",
      },
      transitionTimingFunction: {
        "out-quart": "cubic-bezier(0.25, 1, 0.5, 1)",
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fade: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pop: {
          "0%": { opacity: "0", transform: "translateY(8px) scale(0.97)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        rise: "rise 0.7s cubic-bezier(0.25, 1, 0.5, 1) both",
        fade: "fade 0.6s ease-out both",
        pop: "pop 0.45s cubic-bezier(0.16, 1, 0.3, 1) both",
        marquee: "marquee 40s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;

/**
 * Colour tokens are OKLCH CSS variables. Plain `var(--x)` colours make Tailwind silently
 * drop opacity modifiers (`bg-paper/20`), so mix with transparent when one is used.
 */
function token(name: string): string {
  // Function colours are supported at runtime but missing from Tailwind's config type.
  return (({ opacityValue }: { opacityValue?: string }) =>
    opacityValue === undefined || opacityValue === "1"
      ? `var(${name})`
      : `color-mix(in oklch, var(${name}) calc(${opacityValue} * 100%), transparent)`) as unknown as string;
}
