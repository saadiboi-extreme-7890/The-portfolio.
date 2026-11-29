/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#050507',
        surface: '#0A0A0E',
        crimson: '#FF2A54',
        violet: '#E040FB',
        iris: '#D6A6FF',
        alabaster: '#F4F4F6',
        ash: '#C2C2D0',
        steel: '#9E9EB2',
        hairline: 'rgba(255,255,255,0.1)',
      },
      fontFamily: {
        display: ['Syne', 'Oswald', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
      screens: {
        '3xl': '1920px',
      },
    },
  },
  plugins: [],
};
