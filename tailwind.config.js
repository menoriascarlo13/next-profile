/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/**/*.{js,ts,jsx,tsx,mdx}'
    // './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    // './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    // './src/blocks/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      // The menu is in the bar from here, see WIDE_SCREEN in src/configs/menu.ts
      wide: '1200px',
      xl: '1280px',
      '2xl': '1536px'
    },
    extend: {
      borderRadius: {
        button: '6px'
      },
      colors: {
        // By their use. They change in dark mode, see src/styles/custom-base.css.
        deep: 'var(--deep)',
        field: {
          DEFAULT: 'var(--field)',
          line: 'var(--field-line)'
        },
        ground: 'var(--ground)',
        ink: 'var(--ink)',
        label: 'var(--label)',
        'on-ink': 'var(--on-ink)',
        paper: 'var(--paper)',
        tile: 'var(--tile)',
        tint: 'var(--tint)',
        xp: {
          DEFAULT: 'var(--xp)',
          disc: 'var(--xp-disc)',
          ink: 'var(--xp-ink)'
        },
        // The same in both modes
        lilac: '#F6DDF9',
        mango: '#FFB52E',
        ube: {
          DEFAULT: '#3C1A78',
          dark: '#2B0F5C'
        }
      },
      fontFamily: {
        body: ['var(--font-body)', 'sans-serif'],
        heading: ['var(--font-heading)', 'sans-serif'],
        sans: ['var(--font-body)', 'sans-serif']
      }
    }
  },
  plugins: []
};
