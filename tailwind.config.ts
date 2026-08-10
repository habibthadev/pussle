/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        // neutral, not gray — with the three half-stops the system needed
        neutral: {
          50: '#fafafa',
          100: '#f5f5f5',
          150: '#ededed',
          200: '#e5e5e5',
          300: '#d4d4d4',
          350: '#bababa',
          400: '#a1a1a1',
          450: '#8a8a8a',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
          950: '#0a0a0a',
        },
        // brand accent — dense orange
        orange: {
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
        },
        // information accent — blue
        blue: {
          300: '#7cb3ff',
          400: '#54a2ff',
          500: '#3b82f6',
          600: '#155dfc',
        },
      },
      borderRadius: {
        md: '0.375rem', // interactive controls
        lg: '0.5rem', // containers
        xl: '0.75rem', // reserved, larger containers
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'piece-shake': 'pieceShake 0.35s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pieceShake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-2px)' },
          '50%': { transform: 'translateX(2px)' },
          '75%': { transform: 'translateX(-1px)' },
        },
      },
    },
  },
  plugins: [],
}
