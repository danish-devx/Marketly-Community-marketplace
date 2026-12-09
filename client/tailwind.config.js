/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        ink: '#27211e',
        forest: '#bd5738',
        mint: '#f7e9e1',
      },
      boxShadow: {
        card: '0 18px 48px rgba(39, 33, 30, 0.10)',
        float: '0 24px 70px rgba(39, 33, 30, 0.18)',
      },
    },
  },
  plugins: [],
};
