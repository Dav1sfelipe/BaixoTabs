/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#101114',
        surface: '#1B1D22',
        raised: '#292D34',
        line: '#30343B',
        brand: { DEFAULT: '#16B978', hover: '#1FD18A', ink: '#04140D' },
        ink: '#F2F2F2',
        muted: '#A0A5AE',
        danger: '#F2777A',
        warning: '#F5C04E'
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'Consolas', 'monospace']
      },
      keyframes: {
        enter: { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } }
      },
      animation: { enter: 'enter .25s ease-out' }
    }
  },
  plugins: []
};
