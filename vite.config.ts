import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  base: mode === "production" ? "/music-form-detective/" : "/",
  plugins: [react()],
  build: {
    assetsInlineLimit: 0,
    sourcemap: false,
  },
}));
