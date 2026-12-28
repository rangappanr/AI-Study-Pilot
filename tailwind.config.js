/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Sora', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ice: {
          50: '#f0faff',
          100: '#e0f5fe',
          200: '#b9ebfd',
          300: '#7ddcfb',
          400: '#3ac7f0',
          500: '#0ea9e5',
          600: '#0286c4',
          700: '#0768a2',
          800: '#0a5585',
          900: '#0c466c',
          950: '#082f49',
        },
        navy: {
          50: '#f2f8fc',
          100: '#e3f0f8',
          200: '#c0ddef',
          300: '#93c2df',
          400: '#5fa0c9',
          500: '#3d83ae',
          600: '#2d6a92',
          700: '#275678',
          800: '#22455e',
          900: '#142c40',
          950: '#0a1a2a',
        },
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(2, 134, 201, 0.35)',
      },
    },
  },
  plugins: [],
};
