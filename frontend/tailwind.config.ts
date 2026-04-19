import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#f6f3ea",
        foreground: "#17212b",
        card: "#fffdf8",
        muted: "#ece5d8",
        border: "#d5ccb9",
        primary: "#0f766e",
        accent: "#b45309",
        ink: "#223040",
      },
      boxShadow: {
        panel: "0 24px 80px rgba(23, 33, 43, 0.10)",
      },
      backgroundImage: {
        grain:
          "radial-gradient(circle at 10% 20%, rgba(15,118,110,0.18), transparent 26%), radial-gradient(circle at 80% 10%, rgba(180,83,9,0.18), transparent 28%), linear-gradient(180deg, #fbf8f0 0%, #f3ecdf 100%)",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
