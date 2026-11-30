/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ice: { 50: '#f0f9ff', 500: '#0ea5e9', 900: '#0c4a6e' },
        ember: {
          50: '#fff1ec',
          100: '#ffe0d2',
          300: '#ff9c6b',
          400: '#ff7a42',
          500: '#ff5722',
          600: '#e8430f',
          700: '#c2340c',
          800: '#9a2a0f',
          900: '#7a240f',
        },
      },
      fontFamily: {
        display: ['Oswald', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    }
  },
  plugins: []
}
