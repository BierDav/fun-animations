import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";

// Client-only viewer. Everything in public/ (including public/animations/**)
// is copied verbatim into dist/ by `vite build`.
// BASE_PATH sets the public path, e.g. "/fun-animations/" for GitHub Pages.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [solid()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: { port: 3000 },
  preview: { port: 3000 },
  build: { outDir: "dist" },
});
