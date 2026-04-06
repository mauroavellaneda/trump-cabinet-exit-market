/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          800: '#112240',
          900: '#0A192F',
          950: '#060F1F',
        },
        alert: {
          red: '#E63946',
          'red-dark': '#B42D38',
        },
        gold: {
          400: '#FFD700',
          500: '#DAA520',
        },
        fire: {
          low: '#2D6A4F',
          mid: '#E9C46A',
          high: '#F4845F',
          critical: '#E63946',
        }
      },
      fontFamily: {
        display: ['Oswald', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'ticker': 'ticker 60s linear infinite',
        'pulse-fire': 'pulse-fire 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.3s ease-out',
        'glow-red': 'glow-red 2s ease-in-out infinite alternate',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'pulse-fire': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'glow-red': {
          '0%': { boxShadow: '0 0 5px rgba(230, 57, 70, 0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(230, 57, 70, 0.8)' },
        },
      },
    },
  },
  plugins: [],
}
