/**
 * Vite config. Base path must match the GitHub Pages project path
 * (/nidus/) or built asset URLs 404 in production while working locally.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/nidus/",
  plugins: [react()],
});
