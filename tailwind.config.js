/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/context/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "var(--font-roboto)", "sans-serif"],
        serif: ["var(--font-roboto)", "sans-serif"],
      },
      colors: {
        brand: {
          dark: "#0F172A",
          emerald: "#059669",
          indigo: "#4F46E5",
          surface: "#F8F9FA",
        },
      },
    },
  },
  plugins: [],
};
