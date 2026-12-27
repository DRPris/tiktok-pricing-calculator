/**
 * 构建后预渲染：把每个路由跑成完整 HTML，写入 dist/public
 *
 * 作用：爬虫 / AI 打开任一 URL 时，不执行 JS 也能读到标题和正文。
 * 交互（计算器输入）仍由页面里的 JS 接管（hydration）。
 *
 * 用法：node scripts/prerender.mjs（由 pnpm build 自动调用）
 * 前置：pnpm exec playwright install chromium
 */

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { getAllStaticPaths } from "./site-routes.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.resolve(root, "dist/public");
const PORT = Number(process.env.PRERENDER_PORT || 4179);
const BASE = `http://127.0.0.1:${PORT}`;

/** 构建阶段先 esbuild 出 dist/api-handler.js，预渲染时才能算默认结果 */
const apiHandlerPath = path.resolve(root, "dist/api-handler.js");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

/** /zh → zh/index.html ; /zh/th-calculator → zh/th-calculator/index.html */
function pathToFile(routePath) {
  const clean = routePath.replace(/^\//, "").replace(/\/$/, "");
  return path.join(outDir, clean, "index.html");
}

/**
 * 起一个最小静态服务器，只服务于预渲染。
 *
 * 为什么不用 `vite preview`：
 * vite.config.ts 里设了 `appType: "mpa"`，这是生产环境需要的（否则 /zh 会被
 * 错误回退到根 index.html）；但 mpa 模式下 preview **不做 SPA 回退**，而首次
 * 构建时 /zh 这些路径还没有对应文件，preview 只会返回 404，于是预渲染一个页面
 * 都抓不到。这里自己实现回退，预渲染就和 vite 的 appType 设置解耦了。
 *
 * @param shellHtml Vite 构建出的 SPA 外壳 HTML（已读进内存，所以后面覆盖
 *                  dist/public/index.html 不会影响本服务器的返回内容）
 * @returns 已经在监听的 http.Server
 */
function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function startShellServer(shellHtml, handleApiRequest) {
  const server = http.createServer(async (req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);

    // 预渲染时计算器会打 /api；这里直接走同一套 handlers
    if (urlPath.startsWith("/api")) {
      try {
        const bodyBuf = req.method === "GET" || req.method === "HEAD" ? undefined : await readRequestBody(req);
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
          if (value == null) continue;
          if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
          else headers.set(key, String(value));
        }
        const request = new Request(`${BASE}${req.url || "/api"}`, {
          method: req.method,
          headers,
          body: bodyBuf && bodyBuf.length > 0 ? bodyBuf : undefined,
        });
        const response = (await handleApiRequest(request)) ?? new Response(JSON.stringify({ error: "not_found" }), { status: 404 });
        res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
        res.end(Buffer.from(await response.arrayBuffer()));
      } catch (err) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "prerender_api", message: String(err) }));
      }
      return;
    }

    const filePath = path.join(outDir, urlPath);

    // 真实存在的静态资源（JS / CSS / 字体 / 图片）照常返回
    const isRealFile =
      !urlPath.endsWith("/") &&
      filePath.startsWith(outDir) &&
      fs.existsSync(filePath) &&
      fs.statSync(filePath).isFile();

    if (isRealFile) {
      const mime = MIME[path.extname(filePath)] || "application/octet-stream";
      res.writeHead(200, { "content-type": mime });
      fs.createReadStream(filePath).pipe(res);
      return;
    }

    // 其余路径统一回落到外壳，由前端路由决定渲染哪一页
    res.writeHead(200, { "content-type": MIME[".html"] });
    res.end(shellHtml);
  });

  return new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(PORT, "127.0.0.1", () => resolve(server));
  });
}

/**
 * 启动无头浏览器。优先用 Playwright 自带的 Chromium；
 * 没装的话退回到本机的 Chrome，两者都没有才报错并给出修复命令。
 */
async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch (err) {
    try {
      return await chromium.launch({ headless: true, channel: "chrome" });
    } catch {
      throw new Error(
        `找不到可用的浏览器，预渲染无法进行。\n` +
          `请先运行：pnpm exec playwright install chromium\n` +
          `原始错误：${err.message}`
      );
    }
  }
}

async function main() {
  if (!fs.existsSync(apiHandlerPath)) {
    throw new Error("dist/api-handler.js 不存在 — 请先运行 pnpm build:api-handler");
  }
  const { handleApiRequest } = await import(pathToFileURL(apiHandlerPath).href);

  const shellPath = path.join(outDir, "index.html");
  if (!fs.existsSync(shellPath)) {
    throw new Error("dist/public/index.html 不存在 — 请先运行 vite build");
  }

  // 必须在覆盖根 index.html 之前读进内存
  const shellHtml = fs.readFileSync(shellPath, "utf8");
  if (!shellHtml.includes('id="root"')) {
    throw new Error(
      "dist/public/index.html 不是 Vite 构建出的 SPA 外壳 — 请重新运行 pnpm build"
    );
  }

  const paths = getAllStaticPaths();
  console.log(`Prerendering ${paths.length} routes…`);

  const server = await startShellServer(shellHtml, handleApiRequest);
  let browser;

  try {
    browser = await launchBrowser();
    const page = await browser.newPage();

    // 拦掉统计脚本：无头环境下它们可能一直挂起，拖慢甚至卡死构建
    await page.route("**/*googletagmanager.com/**", (route) => route.abort());
    await page.route("**/*google-analytics.com/**", (route) => route.abort());

    let ok = 0;
    for (const routePath of paths) {
      // 不用 networkidle：第三方字体 / 统计请求会让它一直等不到空闲
      await page.goto(`${BASE}${routePath}`, {
        waitUntil: "domcontentloaded",
        timeout: 45000,
      });
      await page.waitForSelector("h1", { timeout: 30000 });
      // 等 react-helmet 把 title 写进 document
      await page.waitForFunction(
        () => document.title && document.title.includes("TikTok Shop Calc"),
        null,
        { timeout: 20000 }
      );
      // 计算器页要等默认报价写进 HTML。
      // 不等的话，存下来的是「费率过高」的空状态，用户打开会先看到报错。
      if (await page.$("[data-calc-root]")) {
        // script 标签本身不可见，不能用默认的 visible，否则会一直等到超时
        await page.waitForSelector("#boot-result", { timeout: 15000, state: "attached" });
      }

      const html = await page.content();
      const file = pathToFile(routePath);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, html);
      ok += 1;

      if (ok % 10 === 0 || ok === paths.length) {
        console.log(`  ${ok}/${paths.length} ${routePath}`);
      }
    }

    // 根路径直接复用中文首页的 HTML，而不是写一个跳转壳。
    // 它自带的 canonical 指向 /zh，Google 会把 / 归并到 /zh；
    // 真实用户打开 / 时前端路由会自己跳到对应语言页。
    fs.copyFileSync(path.join(outDir, "zh", "index.html"), shellPath);

    console.log(`Prerender done: ${ok} 个路由 + 根页面，已写入 dist/public`);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
