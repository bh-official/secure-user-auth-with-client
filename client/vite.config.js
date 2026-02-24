import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      "/register": "http://localhost:5000",
      "/login": "http://localhost:5000",
      "/protected": "http://localhost:5000",
      "/tasks": "http://localhost:5000",
      "/api": "http://localhost:5000",
    },
  },
});
