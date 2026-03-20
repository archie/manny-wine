/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        wine: {
          50:  '#fdf2f4',
          100: '#fce7eb',
          200: '#f9c2cc',
          300: '#f48ea2',
          400: '#ec5a74',
          500: '#c0274a',
          600: '#9b1d3a',
          700: '#7e1530',
          800: '#5c1025',
          900: '#3d0a19',
          950: '#220510',
        },
        gold: {
          400: '#d4a843',
          500: '#b8902e',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
      },
    },
  },
  plugins: [],
};
