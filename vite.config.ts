import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import pkg from "./package.json" with { type: "json" };

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    // Cargo writes build artifacts here; watching them crashes the dev server on Windows (EBUSY)
    watch: { ignored: ["**/src-tauri/**"] },
  },
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  envPrefix: ["VITE_", "TAURI_"],
  build: {
    target: "esnext",
  },
  // @ts-expect-error vitest types
  test: {
    environment: "jsdom",
  },
});
