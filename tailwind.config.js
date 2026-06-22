/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#ede9fe',
          DEFAULT: '#7c3aed',
          dark: '#6d28d9',
        },
        accent: {
          DEFAULT: '#2563eb',
          light: '#dbeafe',
        },
        surface: '#ffffff',
        background: '#f5f3ff',
        text: {
          DEFAULT: '#2e1065',
          muted: '#6b7280',
        }
      }
    },
  },
  plugins: [],
}
