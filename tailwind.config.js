/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        aura: {
          primary: "#1e40af",
          primaryHover: "#1d4ed8",
          primaryLight: "#eff6ff",
          secondary: "#0d9488",
          secondaryHover: "#0f766e",
          ink: "#1e293b",
          muted: "#64748b",
          bg: "#f8fafc",
          border: "#e2e8f0",
        },
      },
      fontFamily: {
        sans: [
          "'Plus Jakarta Sans'",
          "-apple-system",
          "BlinkMacSystemFont",
          "'Segoe UI'",
          "Roboto",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        aura: "0 20px 25px -5px rgba(30,64,175,0.10), 0 10px 10px -5px rgba(30,64,175,0.04)",
      },
    },
  },
  plugins: [],
};
