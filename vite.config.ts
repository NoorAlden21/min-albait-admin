import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const configured = (
    env.VITE_API_BASE_URL || "https://min-albait.onrender.com/api/v1"
  ).replace(/\/+$/, "");
  const api = new URL(configured);

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        [api.pathname]: {
          target: api.origin,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});
