module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          500: '#5B8DEF',
          600: '#3A6FD9',
          700: '#1E4FAF'
        }
      }
    }
  },
  plugins: []
};
