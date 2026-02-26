/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        emerald: {
          950: '#022c22',
        },
        msajce: {
          dark: '#0B4F3A',
          emerald: '#0E5C43',
          mint: '#CFE8DC',
          grey: '#F4F6F8',
          red: '#E53935',
        },
      },
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
