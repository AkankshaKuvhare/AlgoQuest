/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        quest: {
          bg: "#0B0F19",
          card: "#111827",
          border: "#1F2937",
          accent: "#6366F1",
          secondary: "#8B5CF6",
          cyan: "#06B6D4",
        }
      }
    },
  },
  plugins: [],
}
