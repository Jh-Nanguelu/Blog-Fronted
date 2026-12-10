/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', "Inter", "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        paper: "#F7F7F5",
        ink: "#141413",
        graphite: "#111110",
        graphiteSurface: "#191918",
        accent: {
          DEFAULT: "#EA580C",
          bright: "#F97316",
          dark: "#FB923C",
        },
      },
    },
  },
  plugins: [],
};
