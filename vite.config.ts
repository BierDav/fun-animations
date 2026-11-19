import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";

// Client-only viewer. Everything in public/ (including public/animations/**)
// is copied verbatim into dist/ by `vite build`.
export default defineConfig({
  plugins: [solid()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: { port: 3000 },
  preview: { port: 3000 },
  build: { outDir: "dist" },
});
