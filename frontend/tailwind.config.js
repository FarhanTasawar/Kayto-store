/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#13131b',
          light: '#1e1e29',
          soft: '#2a2a38',
        },
        gold: {
          DEFAULT: '#c9a227',
          light: '#e9c767',
          dark: '#8f7118',
        },
        cream: '#faf8f4',
        line: '#eae6db',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 20px -4px rgba(19,19,27,0.08)',
        cardHover: '0 12px 32px -8px rgba(19,19,27,0.18)',
        gold: '0 0 0 1px rgba(201,162,39,0.35)',
      },
      backgroundImage: {
        'gold-foil': 'linear-gradient(120deg, #8f7118 0%, #e9c767 45%, #c9a227 60%, #8f7118 100%)',
      },
    },
  },
  plugins: [],
}
