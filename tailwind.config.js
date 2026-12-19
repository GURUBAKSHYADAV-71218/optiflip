/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: token('forest'),
        brand: token('brand'),
        'on-accent': token('on-accent'),
        deep: token('deep'),
        marigold: token('marigold'),
        saffron: token('saffron'),
        coral: token('coral'),
        'coral-dark': token('coral-dark'),
        indigo: token('indigo'),
        ivory: token('ivory'),
        parchment: token('parchment'),
        card: token('card'),
        ink: token('ink'),
        muted: token('muted'),
        line: token('line'),
        sage: token('sage'),
      },
      fontFamily: {
        hand: ['"Caveat Variable"', '"Segoe Script"', '"Bradley Hand"', 'cursive'],
        display: ['"Fraunces Variable"', 'Georgia', 'ui-serif', 'serif'],
        sans: ['"Instrument Sans Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgb(36 78 59 / 0.06), 0 8px 24px -8px rgb(36 78 59 / 0.14)',
        lift: '0 2px 4px rgb(36 78 59 / 0.08), 0 16px 32px -12px rgb(36 78 59 / 0.22)',
      },
    },
  },
  plugins: [],
};
