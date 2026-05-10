/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./App.tsx", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Brand palette — tweak to taste
        nyangu: {
          50: "#f5f7ff",
          100: "#e8edff",
          500: "#5b6cff",
          600: "#4655e6",
          900: "#1a1f4a",
        },
      },
    },
  },
  plugins: [],
};
