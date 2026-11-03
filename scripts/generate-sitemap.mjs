/**
 * 根据路由表生成 client/public/sitemap.xml（构建前写入，随 vite 复制到 dist）
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getAllStaticPaths, SITE_ORIGIN } from "./site-routes.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(__dirname, "../client/public/sitemap.xml");
const paths = getAllStaticPaths();
const body = paths
  .map(
    (p) => `  <url>
    <loc>${SITE_ORIGIN}${p}</loc>
    <changefreq>weekly</changefreq>
    <priority>${p.split("/").length <= 2 ? "1.0" : "0.8"}</priority>
  </url>`
  )
  .join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;

fs.writeFileSync(out, xml);
console.log(`sitemap.xml written: ${paths.length} urls → ${out}`);
