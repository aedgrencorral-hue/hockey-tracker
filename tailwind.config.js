/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ice: { 50: '#f0f9ff', 500: '#0ea5e9', 900: '#0c4a6e' },
        ember: {
          50: '#fef2f2',
          100: '#fde2e1',
          300: '#f29c99',
          400: '#e2605c',
          500: '#c41f1f',
          600: '#ae0e0e',
          700: '#8f0c0c',
          800: '#710909',
          900: '#560707',
        },
      },
      fontFamily: {
        display: ['Oswald', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    }
  },
  plugins: []
}
