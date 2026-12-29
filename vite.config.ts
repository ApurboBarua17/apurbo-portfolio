import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

const base = process.env.VERCEL ? '/' : '/apurbo-portfolio/';

// Inline plugin to replace %BASE_URL% in index.html at build time
function htmlBaseUrlPlugin() {
  return {
    name: 'html-base-url',
    transformIndexHtml(html: string) {
      return html.replace(/%BASE_URL%/g, base);
    },
  };
}

// The code of the 3D city is only needed once the page is up, but it should be there by then. So the browser is told
// about it in the HTML and downloads it behind the page's own files.
function earlyCityPlugin(): Plugin {
  return {
    name: 'early-city',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        const city = Object.values(bundle ?? {}).find((file) => file.type === 'chunk' && file.name === 'engine');
        return city && [{ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, fetchpriority: 'low', href: base + city.fileName }, injectTo: 'head' }];
      },
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), htmlBaseUrlPlugin(), earlyCityPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  base,
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          animations: ['framer-motion'],
          ui: ['@radix-ui/react-slot', '@radix-ui/react-separator', '@radix-ui/react-dialog'],
          router: ['react-router-dom'],
          supabase: ['@supabase/supabase-js']
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          // Keep images at root level to match our paths
          if (assetInfo.name && /\.(png|jpe?g|gif|svg|webp)$/i.test(assetInfo.name)) {
            return '[name].[ext]';
          }
          // Other assets go in subdirectories
          return 'assets/[ext]/[name]-[hash].[ext]';
        }
      }
    },
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  },
  server: {
    port: 5173
  },
  // Ensure public assets are properly handled
  publicDir: 'public'
})