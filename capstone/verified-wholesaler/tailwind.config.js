/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [`${__dirname}/*.html`, `${__dirname}/*.js`, `!${__dirname}/tailwind.config.js`],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#2058f5",
          soft: "#eef5ff",
          line: "#8fa9ef",
          muted: "#647084"
        }
      }
    }
  },
  plugins: []
};
