/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // ── SKYRIM PALETTE ──────────────────────────────
      colors: {
        // Backgrounds
        void:  '#0b0f15',
        deep:  '#0e1318',
        panel: 'rgb(12 18 28 / 0.82)',
        card:  '#121c2c',          // use with opacity: bg-card/55
        well:  '#142337',          // sunken tracks & markers: bg-well/90

        // Borders
        edge: {
          faint:   '#151f2e',
          DEFAULT: '#1e3048',
          mid:     '#2a3f58',
          glow:    '#3a5878',
        },

        // Text
        ink: {
          bright:  '#c8cdd8',
          DEFAULT: '#8aaabf',
          muted:   '#4a6880',
          dim:     '#2a3a4e',
        },

        // Accents
        ice:    { DEFAULT: '#6aaad8', dim: '#3a6898' },
        fire:   { DEFAULT: '#c04828', dim: '#7a2e14' },
        arcane: '#7a44c0',
        storm:  '#3888c8',
        gold:   { DEFAULT: '#b08840', dim: '#7a5820' },

        // Status
        success: '#3a7858',
        warn:    '#8a7020',
        danger:  '#8a3020',
      },

      fontFamily: {
        title: ['Cinzel', 'serif'],
        body:  ['"Crimson Pro"', 'serif'],
      },

      backgroundImage: {
        atmosphere: [
          'radial-gradient(ellipse at 15% 0%, rgba(30,60,100,0.18) 0%, transparent 55%)',
          'radial-gradient(ellipse at 85% 100%, rgba(10,20,40,0.25) 0%, transparent 50%)',
        ].join(', '),
      },

      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.6' },
          '50%':      { opacity: '1' },
        },
      },
      animation: {
        'fade-in':    'fade-in 0.4s ease both',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
