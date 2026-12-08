import { defineConfig } from 'vite'

// Vite emits <script type="module">, which Chrome refuses to run from file://
// (that is why double-clicking index.html shows a blank page). The bundled
// output has no imports, so it is safe to load as a classic deferred script.
// This plugin makes dist/index.html open directly in Chrome while the normal
// `npm run dev` / `npm run preview` workflow keeps working unchanged.
function classicBuild() {
  return {
    name: 'classic-build',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html
          .replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, '<script defer src="$1"></script>')
          .replace(/<link rel="modulepreload"[^>]*>/g, '')
          .replace(/<script>if \(location\.protocol === 'file:'\)[\s\S]*?<\/script>/g, '')
          .replace(/ crossorigin(?==|\s|>)/g, '')
      },
    },
  }
}

export default defineConfig({
  // Relative asset paths so the production build works from file:// too.
  base: './',
  plugins: [classicBuild()],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/index.js',
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
})
