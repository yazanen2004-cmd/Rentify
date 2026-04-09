/** @type {import('tailwindcss').Config} */
export default {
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
          DEFAULT: '#ba0036',
          50: '#fff5f7',
          100: '#ffe0e6',
          200: '#ffb2b6',
          300: '#ff8fa3',
          400: '#FF385C',
          500: '#e21e4a',
          600: '#ba0036',
          700: '#920029',
          800: '#6b001e',
          900: '#40000d',
        },
      },
    },
  },
  plugins: [],
}
