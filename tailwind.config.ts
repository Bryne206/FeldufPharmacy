import type { Config } from "tailwindcss";

/*  FELDUF COLOURS: the ONLY place you need to edit colours */
const colors = {
  brand: "#1F6AD2", // Felduf blue: links, headings, outlines
  "brand-dark": "#164EA0", // hover colour
  "brand-soft": "#E4F0FD", // pale blue backgrounds
  accent: "#F6A029", // Felduf orange
  ink: "#0F1C32", // main text
  paper: "#F7FAFE", // page background
  card: "#FFFFFF", // cards and inputs
  muted: "#5C6C80", // grey text
  line: "#DFE6F0", // borders
};

/* THE FELDUF GRADIENT:
   Used by buttons, banners and the logo files in /public/brand. */
const gradient = {
  from: "#1b70d8ff",
  mid: "#4BAFEC",
  to: "#40E8FC",
  angle: "165deg",
  orangeFrom: "#F8B73D",
  orangeTo: "#F6A029",
};

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ...colors, grad: { from: gradient.from, mid: gradient.mid, to: gradient.to } },
      // read in globals.css with theme('felduf.angle') and so on
      felduf: gradient,
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgb(23 37 42 / 0.04), 0 8px 24px -8px rgb(23 37 42 / 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
