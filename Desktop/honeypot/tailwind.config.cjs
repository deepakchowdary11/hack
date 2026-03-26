/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#050d1a',
          surface: '#0a1628',
          accent: '#00ff64',
          text: '#e0ffe8',
          muted: '#4a7060',
          critical: '#ff2d55',
          high: '#ff9500',
          medium: '#ffd60a',
          low: '#30d158',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
