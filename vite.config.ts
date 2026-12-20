import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig, type Plugin } from "vitest/config";

function cspPlugin(enabled: boolean): Plugin {
  return {
    name: "salvia-csp",
    transformIndexHtml() {
      if (!enabled) return;
      return [
        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            "http-equiv": "Content-Security-Policy",
            content: [
              "default-src 'self'",
              "connect-src 'self'",
              "img-src 'self' data: blob:",
              "style-src 'self' 'unsafe-inline'",
              "script-src 'self'",
              "font-src 'self'",
              "manifest-src 'self'",
              "worker-src 'self'",
              "base-uri 'none'",
              "form-action 'none'",
              "object-src 'none'",
            ].join("; "),
          },
        },
      ];
    },
  };
}

export default defineConfig(({ command }) => {
  const base = command === "build" ? "/salvia/" : "/";
  return {
  base,
  plugins: [
    react(),
    cspPlugin(command === "build"),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png"],
      manifest: {
        name: "Salvia",
        short_name: "Salvia",
        description: "Un lugar tranquilo para entenderte.",
        lang: "es",
        dir: "ltr",
        start_url: base,
        scope: base,
        display: "standalone",
        background_color: "#FAF7F2",
        theme_color: "#FAF7F2",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2,mp3}"],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: `${base}index.html`,
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
  };
});
