import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
    mainFields: ["module"],
  },
  test: {
    coverage: {
      exclude: ["src/interfaces", "src/vite-*.ts", "src/main.tsx"],
      include: ["src"],
      thresholds: {
        branches: 77,
        functions: 78,
        lines: 78,
        statements: 78,
      },
    },
    environment: "jsdom",
    globals: true,
    pool: "threads",
    setupFiles: ["src/test-setup.ts"],
  },
});
