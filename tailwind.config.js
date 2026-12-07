/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // ── THEME ───────────────────────────────────────
      // Colours are named by role, so a new theme only means
      // changing the values here.
      colors: {
        page:    '#f5f5f4',   // app background
        surface: '#ffffff',   // cards, inputs
        subtle:  '#f4f3f1',   // sunken areas: tracks, tiles, inactive rows

        line: {
          DEFAULT: '#e7e5e4', // dividers, card borders
          strong:  '#d6d3d1', // input borders, empty checkboxes
        },

        ink: {
          DEFAULT: '#1c1917', // main text
          muted:   '#57534e', // secondary text
          faint:   '#78716c', // hints, placeholders
        },

        accent: {
          DEFAULT: '#4f46e5',
          soft:    '#eef2ff',
        },

        success: { DEFAULT: '#15803d', soft: '#f0fdf4' },
        warn:    { DEFAULT: '#b45309', soft: '#fffbeb' },
        danger:  { DEFAULT: '#b91c1c', soft: '#fef2f2' },
      },

      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },

      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out both',
      },
    },
  },
  plugins: [],
}
