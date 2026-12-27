import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react(), tailwindcss()],
  // 开发时必须能直接打开 /zh。预览和构建保持 mpa：已预渲染的页面用自己的 html，
  // 没有对应文件的路径返回 404，避免被错误回退到根 index.html。
  appType: command === "serve" && !isPreview ? "spa" : "mpa",
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    strictPort: false, // Will find next available port if 3000 is busy
    host: true,
    // 定价 API 在 Express（默认 3001）；浏览器只打同源 /api
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true,
      },
    },
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
  preview: {
    port: 4173,
    strictPort: false,
  },
}));
