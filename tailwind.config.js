/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          red: "#E63946",
          deep: "#C8102E",
          crimson: "#6B0716",
          gold: "#C9A961",
        },
        surface: {
          0: "#0A0A0A",
          1: "#14141A",
          2: "#1B1B24",
          3: "#24242E",
        },
        bone: "#F5F5F7",
        success: "#3FB950",
      },
      fontFamily: {
        display: ["Sora_700Bold"],
        "display-extra": ["Sora_800ExtraBold"],
        body: ["Manrope_400Regular"],
        "body-medium": ["Manrope_500Medium"],
        "body-semibold": ["Manrope_600SemiBold"],
        mono: ["JetBrainsMono_500Medium"],
      },
      borderRadius: {
        "2xl": "20px",
        "3xl": "28px",
      },
    },
  },
  plugins: [],
};
