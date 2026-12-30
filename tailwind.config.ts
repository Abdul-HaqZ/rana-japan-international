import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#E10600", dark: "#B00500", soft: "#FFF1F0" },
        ink: "#0A0A0C",
        coal: "#141416",
        smoke: "#F2F2F0",
      },
      fontFamily: {
        sans: [
          "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue",
          "Arial", "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 0 rgba(10,10,12,0.08), 0 18px 40px rgba(10,10,12,0.07)",
        lift: "0 24px 54px rgba(10,10,12,0.20)",
      },
    },
  },
  plugins: [],
};

export default config;
