import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";
import typography from "@tailwindcss/typography";

const color = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: color("border"),
        input: color("border"),
        ring: color("primary"),
        background: color("background"),
        foreground: color("foreground"),
        primary: { DEFAULT: color("primary"), foreground: color("primary-foreground") },
        secondary: { DEFAULT: color("muted"), foreground: color("foreground") },
        destructive: { DEFAULT: color("destructive"), foreground: color("primary-foreground") },
        muted: { DEFAULT: color("muted"), foreground: color("muted-foreground") },
        accent: { DEFAULT: color("accent-soft"), foreground: color("foreground") },
        popover: { DEFAULT: color("surface-raised"), foreground: color("foreground") },
        card: { DEFAULT: color("surface-raised"), foreground: color("foreground") },
        surface: { DEFAULT: color("surface"), raised: color("surface-raised") },
        ink: { DEFAULT: color("ink"), soft: color("ink-soft") },
        sidebar: {
          DEFAULT: color("surface"),
          foreground: color("foreground"),
          primary: color("primary"),
          "primary-foreground": color("primary-foreground"),
          accent: color("accent-soft"),
          "accent-foreground": color("foreground"),
          border: color("border"),
          ring: color("primary"),
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)"],
        sans: ["var(--font-sans)"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
      },
      maxWidth: {
        reading: "42rem",
      },
      boxShadow: {
        window: "0 24px 60px -32px hsl(var(--ink) / 0.45), 0 2px 6px hsl(var(--ink) / 0.06)",
        soft: "0 1px 2px hsl(var(--ink) / 0.04), 0 8px 24px -18px hsl(var(--ink) / 0.35)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        rise: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.28s ease-out both",
        rise: "rise 0.32s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [animate, typography],
} satisfies Config;
