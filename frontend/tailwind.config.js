/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dungeon: {
          dark: '#1a1a2e',
          darker: '#0f0f1e',
          accent: '#e94560',
          gold: '#f4a261',
        },
      },
    },
  },
  plugins: [],
}

