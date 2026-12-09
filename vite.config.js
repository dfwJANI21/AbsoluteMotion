export default {
  base: "./",
  plugins: [{
    name: "app-entry",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html
          .replace(/<script data-static-entry>[\s\S]*?<\/script>/, '<script type="module" src="./src/main.jsx"></script>')
          .replace("./public/media/start.webp", "./media/start.webp");
      },
    },
  }],
};
