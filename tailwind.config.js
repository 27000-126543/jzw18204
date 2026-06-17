/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f0f4f9",
          100: "#d9e2ed",
          200: "#b3c5db",
          300: "#85a3c4",
          400: "#527ea8",
          500: "#2e5d8c",
          600: "#1e3a5f",
          700: "#182f4c",
          800: "#122439",
          900: "#0c1926",
        },
        accent: {
          50: "#fdf9ed",
          100: "#f9efc9",
          200: "#f3dd8e",
          300: "#eac853",
          400: "#e0b42f",
          500: "#d4af37",
          600: "#b88d28",
          700: "#946922",
          800: "#7a5522",
          900: "#684721",
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', "serif"],
        sans: ['"Inter"', "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.4s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
