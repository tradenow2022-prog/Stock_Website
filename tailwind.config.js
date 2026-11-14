/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060B13',
          900: '#0A1120',
          850: '#0F172A',
          800: '#131E35',
          750: '#182542',
          700: '#1E2D4E',
          600: '#2A3C64',
          500: '#3D5485',
        },
        trade: {
          green: '#10B981',
          greenDark: '#047857',
          greenGlow: 'rgba(16, 185, 129, 0.15)',
          red: '#EF4444',
          redDark: '#B91C1C',
          redGlow: 'rgba(239, 68, 68, 0.15)',
          amber: '#F59E0B',
          cyan: '#06B6D4',
          blue: '#3B82F6',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Roboto Mono', 'monospace'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
