/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Suit', 'system-ui', 'sans-serif'],
        'suit': ['Suit', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f0f4ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#5b21b6',
          700: '#4c1d95',
          800: '#3730a3',
          900: '#312e81',
          purple: '#8b5cf6',
          blue: '#3b82f6',
        },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
        'brand-gradient-light': 'linear-gradient(135deg, #a78bfa 0%, #60a5fa 100%)',
        'brand-gradient-dark': 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
      },
    },
  },
  plugins: [],
}