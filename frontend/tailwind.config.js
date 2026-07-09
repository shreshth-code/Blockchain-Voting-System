/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#E7EAD9",
          raised: "#F4F5EC",
          line: "#C9CFB8",
        },
        ink: {
          DEFAULT: "#1E2420",
          muted: "#5B6358",
          faint: "#8B9285",
        },
        stamp: {
          DEFAULT: "#8C2F39",
          dark: "#6E232B",
          light: "#F3E3E1",
        },
        seal: {
          DEFAULT: "#A9823D",
          light: "#EFE2C4",
        },
        verified: {
          DEFAULT: "#3F6B4F",
          light: "#DEE9DF",
        },
      },
      fontFamily: {
        display: ["\"IBM Plex Serif\"", "serif"],
        sans: ["\"IBM Plex Sans\"", "sans-serif"],
        mono: ["\"IBM Plex Mono\"", "monospace"],
      },
      backgroundImage: {
        "ledger-lines":
          "repeating-linear-gradient(transparent, transparent 39px, rgba(30,36,32,0.06) 40px)",
      },
    },
  },
  plugins: [],
};
