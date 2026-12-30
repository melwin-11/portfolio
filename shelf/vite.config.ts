import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Builds one self-contained script, ../assets/shelf.js (React + framer-motion + CSS inlined).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: "../assets",
    emptyOutDir: false, // never wipe the site's other assets
    lib: { entry: "src/main.tsx", formats: ["iife"], name: "ResearchShelf", fileName: () => "shelf.js" },
    minify: true,
  },
});
