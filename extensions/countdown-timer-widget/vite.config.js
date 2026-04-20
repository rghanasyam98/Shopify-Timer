import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import { resolve } from "path";

export default defineConfig({
  plugins: [preact()],
  build: {
    outDir: "assets",
    emptyOutDir: false,
    cssCodeSplit: false,
    rollupOptions: {
      input: resolve(__dirname, "../../countdown-timer-widget-src/main.tsx"),
      output: {
        entryFileNames: "widget.js",
        assetFileNames: (asset) => {
          if (asset.name && asset.name.endsWith(".css")) return "widget.css";
          return "[name][extname]";
        },
        format: "iife",
        inlineDynamicImports: true,
      },
    },
  },
});
