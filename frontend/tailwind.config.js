/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        pista: {
          50: '#F4F9F2',
          100: '#E3F0DF',
          200: '#C6E0BE',
          300: '#9ECA92',
          400: '#76B067',
          500: '#58944B',
          600: '#45783A',
          700: '#375E2F',
          800: '#2C4A26',
          900: '#20381C',
          950: '#11210F',
        },
        blush: {
          50: '#FFF5F8',
          100: '#FFE6EE',
          200: '#FFCADB',
          300: '#FFA1BF',
          400: '#F56F9C',
          500: '#E3487C',
          600: '#C93064',
          700: '#A62250',
          800: '#891F45',
          900: '#731D3D',
        },
      },
    },
  },
  plugins: [],
};
