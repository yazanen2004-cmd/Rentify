/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'sans-serif'],
        headline: ['Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        rentify: {
          DEFAULT: '#4238FF',
          50: '#eef0ff',
          100: '#d9dafe',
          200: '#b0b4fd',
          300: '#8385fc',
          400: '#5b54fa',
          500: '#4a3ff7',
          600: '#4238FF',
          700: '#3328d4',
          800: '#261da8',
          900: '#180f70',
        },
      },
    },
  },
  plugins: [],
}
