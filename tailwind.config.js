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
    extend: {
      borderRadius: {
        button: '6px'
      },
      colors: {
        lilac: '#F6DDF9',
        mango: '#FFB52E',
        ube: {
          DEFAULT: '#3C1A78',
          dark: '#2B0F5C'
        }
      },
      fontFamily: {
        anicons: ['var(--font-anicons)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
        heading: ['var(--font-heading)', 'sans-serif'],
        sans: ['var(--font-body)', 'sans-serif']
      }
    }
  },
  plugins: []
};
