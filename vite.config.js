import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { VitePWA } from "vite-plugin-pwa";

// Group project v1.1 · Setup lead 2411147
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      includeAssets: ["icons/apple-touch-icon.png"],
      manifest: {
        name: "CampusEats · Group 03",
        short_name: "CampusEats",
        description: "Pre-order food from IIUM mahallah shops.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: "#00685e",
        background_color: "#f7f8fa",
        icons: [
          {
            src: "/icons/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/icons/maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,webmanifest}"],
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/__/],
        runtimeCaching: [
          // Feature: Opening hours and sold out · owner 2411147
          {
            urlPattern: ({ url }) =>
              url.pathname === "/data/opening-hours-sold-out.json",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "opening-hours-sold-out-data",
            },
          },

          // Feature: Promotions · owner 2417377
          {
            urlPattern: ({ url }) => url.pathname === "/data/promotions.json",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "promotions-data",
            },
          },

          // Feature: Ratings and reviews · owner 2320619
          {
            urlPattern: ({ url }) =>
              url.pathname === "/data/ratings-reviews.json",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "ratings-reviews-data",
            },
          },

          // Feature: Favourites · owner 2416015
          {
            urlPattern: ({ url }) => url.pathname === "/data/favourites.json",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "favourites-data",
            },
          },

          // Feature: Allergen and halal info · owner 2518745
          {
            urlPattern: ({ url }) => url.pathname === "/data/allergens.json",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "allergens-data",
            },
          },

          // App: menu photos
          {
            urlPattern: ({ request, url }) =>
              request.destination === "image" &&
              !(
                url.hostname === "www.google.com" &&
                url.pathname === "/images/cleardot.gif"
              ),
            handler: "CacheFirst",
            options: {
              cacheName: "menu-images",
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/setupTests.js"],
  },
});
