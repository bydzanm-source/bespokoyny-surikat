import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { copyGameAssets } from "./scripts/copy-assets.mjs";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      name: "game-assets",
      apply: "build",
      async closeBundle() {
        await copyGameAssets("dist");
      },
    },
  ],
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@game": path.resolve(__dirname, "./src/game"),
      "@content": path.resolve(__dirname, "./src/content"),
      "@features": path.resolve(__dirname, "./src/features"),
      "@rendering": path.resolve(__dirname, "./src/rendering"),
      "@shared": path.resolve(__dirname, "./src/shared"),
      "@app": path.resolve(__dirname, "./src/app"),
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/")) return "vendor";
          if (
            /\/(course-basics|course-epic|course-legends|course-practices)\.ts$/.test(
              id,
            )
          )
            return "course-content";
          if (/\/(training-data|oasis-data|moment-phrases)\.ts$/.test(id))
            return "moment-content";
          if (
            /\/(day-small|day-great|oasis-small|oasis-great|trainer-art)\.ts$/.test(
              id,
            )
          )
            return "illustrations";
        },
      },
      input: {
        main: path.resolve(__dirname, "index.html"),
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
