import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "icon-96.png", "icon-512.png", "trids-logo.png"],
      manifest: {
        name: "Trids Manager",
        short_name: "Trids",
        description: "Phone diary and callout tracker for TRIDS Gas & Plumbing",
        theme_color: "#070D1E",
        background_color: "#070D1E",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/",
        icons: [
          { src: "icon-96.png", sizes: "96x96", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest}"],
      },
    }),
  ],
  server: { host: true },
  preview: { host: true },
});
