import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        espresso: {
          DEFAULT: "#2C1810",
          950: "#1B0E09",
          900: "#2C1810",
          800: "#3B2219",
          700: "#543328",
          600: "#6F483B",
        },
        roast: {
          DEFAULT: "#4A2C2A",
          800: "#4A2C2A",
          700: "#613C39",
          600: "#7A4F4B",
        },
        terracotta: {
          DEFAULT: "#C85A32",
          50: "#FDF3EF",
          100: "#FAE5DC",
          500: "#C85A32",
          600: "#B24A24",
          700: "#913A1A",
        },
        cream: {
          DEFAULT: "#FAF6F0",
          50: "#FDFBF7",
          100: "#FAF6F0",
          200: "#F0E6D8",
          300: "#E2D2BC",
        },
        sand: {
          DEFAULT: "#F0E6D8",
          100: "#F6EFE5",
          200: "#F0E6D8",
          300: "#E1D0BA",
        },
        cardamom: {
          DEFAULT: "#3E5C45",
          50: "#EEF4EF",
          100: "#DCE8DF",
          600: "#3E5C45",
          700: "#2F4735",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
