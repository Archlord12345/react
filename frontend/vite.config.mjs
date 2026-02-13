import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  root: ".",
  build: {
    outDir: "dist",
    assetsDir: "assets",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: "https://mathematique.univ-yaounde1.com:3000",
        changeOrigin: true,
        secure: false,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.warn('⚠️  Proxy error:', err.message);
          });
        }
      }
    }
  },
  publicDir: "public",
  // Désactiver la CSP stricte par défaut de Vite (gérée via meta tag dans index.html)
  html: {
    cspNonce: undefined
  },
});

