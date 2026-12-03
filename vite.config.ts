import { defineConfig } from "vitest/config";

// Static output is intentional: the runtime needs no server.
// Relative base lets the demo live on any static path.
export default defineConfig({
  base: "./",
  test: {
    exclude: ["tests/smoke/**", "node_modules/**", "dist/**"],
  },
  build: {
    target: "es2022",
    outDir: "dist",
    assetsInlineLimit: 0,
    sourcemap: true,
  },
  server: {
    host: "127.0.0.1",
  },
});
