/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      animation: {
        marquee: 'marquee 28s linear infinite',
        'slow-float': 'slowFloat 7s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        slowFloat: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      colors: {
        vh: {
          chocolate: '#211B1B',
          'chocolate-soft': '#2D2524',
          blush: '#FBE9DF',
          peach: '#EFC0AB',
          'soft-peach': '#F7D5C5',
          champagne: '#E8C8B4',
          ivory: '#FFF8F1',
          beige: '#D9BBA8',
          border: '#E8D6CB',
          ink: '#261E1C',
          muted: '#79665D',
          accent: '#A77B68',
          'accent-dark': '#8C6352',
          white: '#FFFFFF',
        },
        // Mapped legacy aliases so existing utility classes blend seamlessly with Varam House
        brand: {
          purple: '#A77B68',
          purpledark: '#8C6352',
          gold: '#EFC0AB',
          golddark: '#E8C8B4',
          ivory: '#FFF8F1',
          lavender: '#D9BBA8',
          ink: '#261E1C',
          teal: '#A77B68',
          tealdark: '#8C6352',
          cream: '#FFF8F1',
          sand: '#D9BBA8',
          magenta: '#A77B68',
          rose: '#C59A86',
          pink: '#EFC0AB',
          green: '#A77B68',
          deepgreen: '#211B1B',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Cormorant Garamond', 'Georgia', 'serif'],
        heading: ['var(--font-heading)', 'Playfair Display', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'Outfit', 'system-ui', 'sans-serif'],
        script: ['var(--font-script)', 'Allura', 'cursive'],
      },
      boxShadow: {
        soft: '0 10px 35px -12px rgba(33, 27, 27, 0.12)',
        luxe: '0 20px 50px -20px rgba(33, 27, 27, 0.18)',
        card: '0 4px 20px -8px rgba(33, 27, 27, 0.08)',
      },
      borderRadius: {
        xl2: '1.25rem',
        editorial: '2px',
      },
    },
  },
  plugins: [],
};
