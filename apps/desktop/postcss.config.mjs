// PostCSS runs on every CSS file webpack loads (the postcss-loader in .erb/configs). Its one plugin is
// Tailwind, which reads src/renderer/tailwind.global.css, finds the classes used in the source, and
// writes only the CSS for those (ADR 5).
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
