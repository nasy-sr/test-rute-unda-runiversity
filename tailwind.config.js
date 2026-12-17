/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        royal: '#0B4DA2',
        navy: '#082F6B',
        accent: '#F7941D',
        highlight: '#FFC93C',
        pinred: '#E31E24',
      },
      fontFamily: {
        display: ['Montserrat', 'sans-serif'],
        sans: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
