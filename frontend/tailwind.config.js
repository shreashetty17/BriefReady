/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        sage: {
          50: "#f3f6f3",
          100: "#e3ebe4",
          200: "#c7d8c8",
          600: "#3a5a40",
          700: "#2f4a34",
          800: "#243a28",
        },
        stonebg: "#f5f5f0",
        cardbg: "#fcfcfa",
      },
      fontFamily: {
        serif: ['"Newsreader"', "Georgia", "Cambria", "serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
