import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.5rem", lg: "2.5rem" },
      screens: {
        "2xl": "1240px",
      },
    },
    extend: {
      fontFamily: {
        display: ['Archivo', 'Segoe UI', 'system-ui', 'sans-serif'],
        body: ['Archivo', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        cta: {
          DEFAULT: "hsl(var(--cta))",
          foreground: "hsl(var(--cta-foreground))",
          hover: "hsl(var(--cta-hover))",
        },
        // Logotypens fyra blå + baser (redesign 2026-12). Använd namnen i ny kod.
        sky: "#99DAFF",
        mid: "#5CA3FF",
        royal: "#1F48FF",
        indigo: "#1800AD",
        navy: { DEFAULT: "#0A1836", 2: "#13254B" },
        paper: "#F4F6FA",
        line: { DEFAULT: "#DCE1EB", 2: "#C6CEDC" },
        ink: {
          DEFAULT: "hsl(var(--ink))",
          foreground: "hsl(var(--ink-foreground))",
        },
        seafoam: {
          DEFAULT: "hsl(var(--seafoam))",
          light: "hsl(var(--seafoam-light))",
        },
        marine: {
          DEFAULT: "hsl(var(--marine))",
          foreground: "hsl(var(--marine-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        trust: {
          DEFAULT: "hsl(var(--primary))",
          glow: "hsl(var(--trust-glow))",
        },
        warm: "hsl(var(--section-warm))",
      },
      // Redesign "Trappan": raka hörn överallt (loggans kvadrater). rounded-full behålls för punkter och ikonringar.
      borderRadius: {
        none: "0px",
        sm: "0px",
        DEFAULT: "0px",
        md: "0px",
        lg: "0px",
        xl: "0px",
        "2xl": "0px",
        "3xl": "0px",
      },
      // Inga fallskuggor: hierarkin bärs av hårlinjer och ytor.
      boxShadow: {
        sm: "none",
        DEFAULT: "none",
        md: "none",
        lg: "none",
        xl: "none",
        "2xl": "none",
        elevated: "none",
        card: "none",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "subtle-pulse": {
          "0%, 100%": { transform: "scale(1)", boxShadow: "0 0 0 0 hsl(var(--primary) / 0.25)" },
          "50%": { transform: "scale(1.015)", boxShadow: "0 0 0 5px hsl(var(--primary) / 0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        // Pulsen är avstängd i redesignen (sparsamma animationer). Klassen finns kvar i komponenter.
        "subtle-pulse": "none",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;