import type { Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  theme: {
    extend: {
      // =====================================================================
      // PALETTE PABPS — Charte institutionnelle
      // Inspirée du fleuve Congo, de la logistique et de l'autorité publique
      // =====================================================================
      colors: {
        // Bleu marine institutionnel — couleur principale
        "pabps-navy": {
          DEFAULT: "#0A2342",
          50: "#E8EDF5",
          100: "#C5D2E8",
          200: "#8EA8D1",
          300: "#5580BB",
          400: "#2D5EA3",
          500: "#1A4A8C",
          600: "#163E78",
          700: "#0E2D5E",
          800: "#0A2342",
          900: "#071830",
          950: "#040F1F",
        },
        // Bleu fleuve — couleur secondaire (fleuve Congo)
        "pabps-blue": {
          DEFAULT: "#1565C0",
          50: "#E3F2FD",
          100: "#BBDEFB",
          200: "#90CAF9",
          300: "#64B5F6",
          400: "#42A5F5",
          500: "#2196F3",
          600: "#1E88E5",
          700: "#1976D2",
          800: "#1565C0",
          900: "#0D47A1",
        },
        // Or institutionnel — accentuation, prestige, textes officiels
        "pabps-gold": {
          DEFAULT: "#B8860B",
          50: "#FFF8E1",
          100: "#FFECB3",
          200: "#FFE082",
          300: "#FFD54F",
          400: "#FFCA28",
          500: "#FFC107",
          600: "#FFB300",
          700: "#FFA000",
          800: "#D4A017",
          900: "#B8860B",
          950: "#7A5A07",
        },
        // Teal port — touche maritime
        "pabps-teal": {
          DEFAULT: "#0D6E6E",
          50: "#E0F4F4",
          100: "#B3E3E3",
          500: "#0D6E6E",
          600: "#0A5858",
          700: "#084545",
        },
        // Vert émeraude — forêt équatoriale congolaise (identité nationale)
        "pabps-green": {
          DEFAULT: "#1B7A4E",
          50: "#E8F5EE",
          100: "#C3E6D3",
          200: "#86CCA7",
          300: "#4DB37B",
          400: "#2A9E5F",
          500: "#1B7A4E",
          600: "#16623F",
          700: "#104A30",
          800: "#0B3220",
          900: "#061910",
        },
        // Rouge Congo — alertes, urgences (usage parcimonieux)
        "pabps-red": {
          DEFAULT: "#C0392B",
          50: "#FDEDEC",
          100: "#FADBD8",
          400: "#E74C3C",
          500: "#C0392B",
          600: "#A93226",
          700: "#922B21",
        },
        // Cyan fluvial — eau douce, dynamisme des échanges
        "pabps-cyan": {
          DEFAULT: "#0288D1",
          50: "#E1F5FE",
          100: "#B3E5FC",
          200: "#81D4FA",
          300: "#4FC3F7",
          400: "#29B6F6",
          500: "#03A9F4",
          600: "#039BE5",
          700: "#0288D1",
          800: "#0277BD",
          900: "#01579B",
        },
        // Ocre / Sable — rives du fleuve Congo
        "pabps-ochre": {
          DEFAULT: "#C19A49",
          50: "#FBF5E6",
          100: "#F5E5C0",
          200: "#EACB81",
          300: "#DEB142",
          400: "#C19A49",
          500: "#A47B32",
          600: "#875E1B",
          700: "#6A4A14",
        },
        // Gris institutionnel — fonds, bordures, textes secondaires
        "pabps-gray": {
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#0F172A",
        },
      },

      // =====================================================================
      // TYPOGRAPHIE
      // =====================================================================
      fontFamily: {
        sans: ["var(--font-inter)", ...fontFamily.sans],
        display: ["var(--font-inter)", ...fontFamily.sans],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },

      fontSize: {
        "display-xl": ["3.75rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "display-lg": ["3rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "display-md": ["2.25rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        "display-sm": ["1.875rem", { lineHeight: "1.3" }],
        "body-lg": ["1.125rem", { lineHeight: "1.75" }],
        "body-md": ["1rem", { lineHeight: "1.7" }],
        "body-sm": ["0.875rem", { lineHeight: "1.6" }],
        "label-lg": ["1rem", { lineHeight: "1.5", letterSpacing: "0.01em" }],
        "label-sm": ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.05em" }],
      },

      // =====================================================================
      // ESPACEMENTS
      // =====================================================================
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "88": "22rem",
        "104": "26rem",
        "128": "32rem",
      },

      // =====================================================================
      // OMBRES
      // =====================================================================
      boxShadow: {
        "card": "0 1px 3px 0 rgba(0,0,0,0.08), 0 1px 2px -1px rgba(0,0,0,0.06)",
        "card-hover": "0 4px 16px 0 rgba(10,35,66,0.12), 0 2px 4px -1px rgba(10,35,66,0.08)",
        "nav": "0 4px 6px -1px rgba(10,35,66,0.1)",
        "hero": "0 25px 50px -12px rgba(10,35,66,0.35)",
        "button": "0 1px 2px 0 rgba(10,35,66,0.15)",
      },

      // =====================================================================
      // BORDURES
      // =====================================================================
      borderRadius: {
        "xl": "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },

      // =====================================================================
      // ANIMATIONS
      // =====================================================================
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out",
        "slide-in-right": "slide-in-right 0.3s ease-out",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },

      // =====================================================================
      // BREAKPOINTS (standard)
      // =====================================================================
      screens: {
        "xs": "480px",
        "sm": "640px",
        "md": "768px",
        "lg": "1024px",
        "xl": "1280px",
        "2xl": "1536px",
      },
    },
  },

  plugins: [
    require("@tailwindcss/typography"),
    require("@tailwindcss/forms"),
  ],
};

export default config;
