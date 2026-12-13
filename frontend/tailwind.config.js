/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        pista: {
          50: '#F4F9F2',
          100: '#E2EFE0',
          200: '#C8DFC2',
          300: '#A3CB98',
          400: '#7FB270',
          500: '#588B4B',
          600: '#426F37',
          700: '#355A2B',
          800: '#2A4722',
          900: '#1D3318',
          950: '#132210',
        },
        blush: {
          50: '#FFF5F8',
          100: '#FCE7EE',
          200: '#FAD2DF',
          300: '#F5ADC4',
          400: '#EC7EA2',
          500: '#D95782',
          600: '#B83D68',
          700: '#982B52',
          800: '#7D2445',
          900: '#67203B',
        },
      },
    },
  },
  plugins: [],
};
