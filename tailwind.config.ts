import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#080808",
        cream: "#080808",
        lime: "#f4f4f4",
        moss: "#929292",
        line: "#262626",
      },
      boxShadow: { soft: "0 12px 38px rgba(38, 48, 39, .06)" },
      fontFamily: { sans: ["DM Sans", "Manrope", "ui-sans-serif", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
