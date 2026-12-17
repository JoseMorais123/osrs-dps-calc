const { fontFamily } = require('tailwindcss/defaultTheme');

module.exports = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['var(--font-pts)', ...fontFamily.serif],
        sans: ['var(--font-ibm)', ...fontFamily.sans],
      },
      colors: {
        /**
         * This colour palette is black with red and orange accents.
         * @see https://oldschool.runescape.wiki/w/RuneScape:Theme
         */
        body: {
          100: '#efe6e4',
          200: '#ddd0cd',
          300: '#c9b6b2',
          400: '#a98f8a',
          500: '#8a6660',
        },
        btns: {
          100: '#4a2824',
          200: '#261a1a',
          300: '#2e1512',
          400: '#5a1c12',
          500: '#0d0909',
        },
        link: '#e0481f',
        gray: {
          100: '#f9f9f9',
          200: '#eeeeee',
          300: '#cccccc',
          400: '#777777',
          500: '#4c4c4c',
          600: '#333333',
        },
        tile: '#f9f3eb',
        red: {
          100: '#feecea',
          200: '#fbc0ba',
          300: '#ee4231',
          400: '#9f261e',
          500: '#801c13',
        },
        orange: {
          100: '#ffede6',
          200: '#ffc2a8',
          300: '#ff6a1f',
          400: '#d9360b',
          500: '#8c1f08',
        },
        yellow: {
          100: '#fef9de',
          200: '#fcea94',
          300: '#f9d000',
          400: '#a48900',
          500: '#786300',
        },
        green: {
          100: '#ecf8e3',
          200: '#c3e8a3',
          300: '#6bc71f',
          400: '#3c780a',
          500: '#2e5e05',
        },
        blue: {
          100: '#e5f3fc',
          200: '#aad9f5',
          300: '#3ea6e6',
          400: '#0b5884',
          500: '#03436b',
        },
        purple: {
          100: '#f0ecfa',
          200: '#cfc0f0',
          300: '#855cd8',
          400: '#4f348b',
          500: '#3d276b',
        },
        pink: {
          100: '#fceef9',
          200: '#f5c8ec',
          300: '#e874cf',
          400: '#984c89',
          500: '#6d3662',
        },
        deepgray: {
          100: '#f9fafa',
          200: '#e4eaee',
          300: '#949eaa',
          400: '#5d6773',
          500: '#444e5a',
        },
        dark: {
          100: '#d9623f', // @portage
          200: '#6b2a1f', // @waikawa-grey
          300: '#2a2224', // @pickled-bluewood
          400: '#1a1718', // @cloud-burst
          500: '#121011', // @big-stone
          600: '#080707', // @dark-body
          700: '#a89c9c',
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@headlessui/tailwindcss')({ prefix: 'ui' }),
  ],
};
