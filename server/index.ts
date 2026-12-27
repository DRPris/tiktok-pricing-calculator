/**
 * 本地 / Node 生产入口：Express 静态站 + /api 定价接口
 *
 * 开发时 Vite 把 /api 代理到本进程（默认 PORT=3001，避免和 Vite:3000 抢端口）。
 * 生产 `pnpm start` 时同时托管 dist/public 与 API。
 */
import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { handleApiRequest } from "./lib/httpApi";
import { seoRedirectTarget } from "./lib/seoRedirects";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = createServer(app);

  // 原始 body 交给 Fetch Request，避免 express.json 与流冲突
  app.use("/api", express.raw({ type: "*/*", limit: "1mb" }));

  app.use(async (req, res, next) => {
    if (!req.path.startsWith("/api")) return next();

    const host = req.headers.host || "127.0.0.1";
    const url = `http://${host}${req.originalUrl}`;
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value == null) continue;
      if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
      else headers.set(key, value);
    }

    let body: BodyInit | undefined;
    if (req.method !== "GET" && req.method !== "HEAD") {
      const raw = req.body;
      if (Buffer.isBuffer(raw) && raw.length > 0) body = new Uint8Array(raw);
      else if (typeof raw === "string" && raw.length > 0) body = raw;
    }

    const request = new Request(url, {
      method: req.method,
      headers,
      body,
    });

    const response = await handleApiRequest(request);
    if (!response) {
      res.status(404).json({ error: "not_found" });
      return;
    }

    res.status(response.status);
    response.headers.forEach((value, key) => {
      // Node 自己管 transfer-encoding
      if (key.toLowerCase() === "content-encoding") return;
      res.setHeader(key, value);
    });
    const buf = Buffer.from(await response.arrayBuffer());
    res.send(buf);
  });

  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  // 开发模式（API_ONLY）只提供 API，静态页交给 Vite
  if (process.env.API_ONLY !== "1") {
    // 和生产 Worker 同一套 301，避免 pnpm start 把旧地址又回成首页 200
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      const host = req.headers.host || "localhost";
      const forwarded = req.headers["x-forwarded-proto"];
      const proto = (Array.isArray(forwarded) ? forwarded[0] : forwarded) || req.protocol;
      const target = seoRedirectTarget(new URL(`${proto}://${host}${req.originalUrl}`));
      if (!target) return next();
      res.redirect(301, target);
    });
    app.use(express.static(staticPath));
    app.get("*", (_req, res) => {
      res.status(404).sendFile(path.join(staticPath, "404.html"));
    });
  }

  const port = Number(process.env.PORT || (process.env.API_ONLY === "1" ? 3001 : 3000));

  server.listen(port, () => {
    console.log(
      process.env.API_ONLY === "1"
        ? `API server on http://127.0.0.1:${port}/api`
        : `Server running on http://localhost:${port}/`
    );
  });
}

startServer().catch(console.error);
