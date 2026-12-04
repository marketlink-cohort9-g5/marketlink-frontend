/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [`${__dirname}/*.html`, `${__dirname}/*.js`, `!${__dirname}/tailwind.config.js`],
  theme: {
    extend: {
      colors: {
        market: {
          50: "#f5f7ff",
          100: "#e9edff",
          200: "#d8e0ff",
          500: "#3158db",
          600: "#2146c6",
          700: "#1d398f"
        }
      },
      boxShadow: {
        panel: "0 2px 6px rgb(25 42 88 / 7%)"
      }
    }
  },
  plugins: []
};
