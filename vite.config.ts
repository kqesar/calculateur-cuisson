import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import viteCompression from "vite-plugin-compression";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules")) {
            if (id.includes("react") || id.includes("react-dom")) {
              return "react";
            }
            if (
              id.includes("i18next") ||
              id.includes("react-i18next") ||
              id.includes("i18next-resources-to-backend")
            ) {
              return "i18n";
            }
            if (id.includes("react-hook-form")) {
              return "forms";
            }
            if (id.includes("sonner") || id.includes("lucide-react")) {
              return "ui";
            }
          }
        },
      },
    },
  },
  esbuild: {
    drop: ["console", "debugger"],
  },
  plugins: [
    react(),
    viteCompression({
      algorithm: "brotliCompress",
    }),
    VitePWA({
      devOptions: {
        enabled: true,
      },
      registerType: "autoUpdate",
    }),
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
});
