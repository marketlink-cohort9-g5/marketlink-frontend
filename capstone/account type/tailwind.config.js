/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [`${__dirname}/*.html`, `${__dirname}/*.js`, `!${__dirname}/tailwind.config.js`],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#1f4fd8",
          dark: "#173fb0",
          soft: "#eef4ff",
          line: "#5b7be0"
        },
        accent: {
          DEFAULT: "#f59e0b",
          dark: "#d97706"
        }
      },
      fontFamily: {
        sans: ["Inter", "Segoe UI", "system-ui", "-apple-system", "Roboto", "Helvetica Neue", "Arial", "sans-serif"]
      }
    }
  },
  plugins: []
};
