# TikTok Shop Calc · 东南亚定价计算器

输入采购/物流成本（人民币）和目标利润率，反推泰国、越南、菲律宾、马来西亚、新加坡、印尼的建议零售价；支持多国对比、倒推利润、ROI、批量计算。

**静态预渲染多页站**：构建后每个语言 × 工具页都是独立 HTML，方便搜索引擎和 AI 抓取。交互仍由前端 JS 接管。

## 语言

`zh` 中文 · `en` English · `th` ไทย · `vi` Tiếng Việt · `fil` Filipino · `ms` Bahasa Melayu · `id` Bahasa Indonesia

首页即总计算器：`/zh`、`/en`、`/th` …

## 本地运行

需要 Node.js 18+ 和 pnpm。

```bash
pnpm install
pnpm dev      # http://127.0.0.1:3000 → /zh
pnpm check
pnpm build    # 生成 sitemap → Vite 打包 → Playwright 预渲染 84 页
pnpm preview  # 预览 dist/public
```

预渲染会调用本机 Google Chrome（`channel: "chrome"`），无需再下 Chromium。

## 主要路由

| 路径 | 功能 |
| --- | --- |
| `/:lang` | 东南亚总计算器（首页） |
| `/:lang/sea-calculator` | 同上（兼容旧链接） |
| `/:lang/th-calculator` 等 | 单国计算器（th/vn/ph/my/sg/id） |
| `/:lang/multi-country` | 多国利润对比 |
| `/:lang/profit-reverse` | 已知售价倒推利润 |
| `/:lang/roi-analysis` | 保本 ROAS / 广告预算 |
| `/:lang/batch-calculator` | 批量计算 + CSV 导出 |

当前共 **7 语言 × 12 页 = 84** 个静态 URL（见 `sitemap.xml`）。

## 以后加国家 / 语言

只改一处表，路由、sitemap、预渲染会一起变：

1. 国家：`client/src/lib/siteMap.ts` 的 `MARKET_SLUGS` + `countryConfig.ts`
2. 语言：`siteMap.ts` 的 `LANGS` + `messages.ts` 文案
3. 同步改 `scripts/site-routes.mjs`（构建脚本用的同款表）

目标架构已按「TikTok Shop 全国家计算器」预留，不必再改路由框架。

## 关键文件

| 文件 | 作用 |
| --- | --- |
| `client/src/lib/siteMap.ts` | 语言 / 市场 / 全站路径表 |
| `client/src/lib/messages.ts` | 七语文案 |
| `client/src/lib/countryConfig.ts` | 各国费率、汇率 |
| `client/src/lib/pricing.ts` | 定价 / 倒推 / ROI |
| `scripts/prerender.mjs` | 构建后预渲染 |
| `scripts/generate-sitemap.mjs` | 生成 sitemap |
| `client/public/sitemap.xml` | 搜索引擎站点地图 |

## 设计

视觉方向：**Ledger Teal**（墨色文字 + 冷灰底 + 青绿主色 + 柠檬点缀）。字体：Sora / Manrope / IBM Plex Mono。

## 数据说明

- 核对日期见各国 `lastUpdated`（印尼、泰国已更新至 2026-11-29；其余约 2026-10-28）
- 默认按普通店（Marketplace）；佣金可手动改
- **关税按各国政策默认**：新加坡多数消费品免关税 → 默认 0%；其他市场默认取区间上限（可改，请按 HS 核实）
- 目标利润率按「退货调整后」口径反推
- 印尼含动态佣金估算（2026-09-16 起封顶 Rp60,000/件），Mall 专属支付费未计入
- 泰国 2026-12-01 起的小微卖家临时降费未写入默认费率，仅在说明中提示
- 实际结算以 TikTok Shop 卖家后台为准
