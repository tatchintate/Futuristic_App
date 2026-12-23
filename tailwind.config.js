/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./script.js"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#6C5DD3", dark: "#5A4BC2", light: "#EDEBFB" },
        ink: { DEFAULT: "#0E1220", soft: "#171C2E", line: "#262C40" },
        mist: "#F5F6FA",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
