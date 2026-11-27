import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      colors: {
        champagne: {
          50: '#fbf8f1',
          100: '#f5eedc',
          200: '#eadab8',
          300: '#dcc18d',
          400: '#cca464',
          500: '#bc8d47',
          600: '#a07139',
        },
        coastal: {
          900: '#0b192c',
          950: '#060e1a',
        },
      },
    },
  },
  plugins: [],
};

export default config;
