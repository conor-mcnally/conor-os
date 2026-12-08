/** @type {import('tailwindcss').Config} */

// Colours come from CSS variables set by the active theme (see src/themes.css),
// written as "R G B" so Tailwind's opacity modifiers (bg-accent/20) still work.
const role = name => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        page:    role('page'),     // app background
        surface: role('surface'),  // cards, inputs
        subtle:  role('subtle'),   // sunken areas: tracks, tiles, inactive rows

        line: {
          DEFAULT: role('line'),         // dividers, card borders
          strong:  role('line-strong'),  // input borders, empty checkboxes
        },

        ink: {
          DEFAULT: role('ink'),        // main text
          muted:   role('ink-muted'),  // secondary text
          faint:   role('ink-faint'),  // hints, placeholders
        },

        accent: {
          DEFAULT: role('accent'),
          soft:    role('accent-soft'),
        },
        'on-accent': role('on-accent'),  // text on an accent background

        success: { DEFAULT: role('success'), soft: role('success-soft') },
        warn:    { DEFAULT: role('warn'),    soft: role('warn-soft') },
        danger:  { DEFAULT: role('danger'),  soft: role('danger-soft') },

        // Progress bar colours (the names are the ones stored in your data)
        bar: {
          ice:   role('bar-ice'),
          fire:  role('bar-fire'),
          void:  role('bar-void'),
          storm: role('bar-storm'),
          gold:  role('bar-gold'),
        },
      },

      fontFamily: {
        sans:    ['var(--font-body)'],
        display: ['var(--font-display)'],  // header and panel titles
      },

      // Corner rounding is set by the theme too (rounded-full stays a pill)
      borderRadius: {
        sm:      'var(--radius-sm)',
        DEFAULT: 'var(--radius)',
        md:      'var(--radius-md)',
        lg:      'var(--radius-lg)',
        xl:      'var(--radius-xl)',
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
