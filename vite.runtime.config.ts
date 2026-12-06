import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  optimizeDeps: { entries: ["index.html"] },
  plugins: [react()],
  define: {
    "import.meta.env.VITE_ORIGINAL_ICONS": JSON.stringify("false"),
  },
  build: {
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
