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
pnpm dev      # 同时起 API(:3001) + Vite(:3000)，打开 http://127.0.0.1:3000/zh
pnpm check
pnpm build    # sitemap → Vite → api-handler → 预渲染 → Node server 包
pnpm preview  # 仅静态预览；算价需另开 pnpm dev:api 或用 wrangler / pnpm start
```

预渲染会调用本机 Google Chrome（`channel: "chrome"`），无需再下 Chromium。

## 计算保密

定价算法与完整费率表在 **服务端**（`server/lib/`），浏览器只调用：

| 接口 | 作用 |
| --- | --- |
| `GET /api/markets` | 公开展示字段（币种、汇率、开关、默认佣金/关税） |
| `POST /api/calculate` | 目标利润率 → 建议售价 |
| `POST /api/evaluate` | 已知售价 → 利润 |
| `POST /api/roi` | 保本 ROAS |
| `POST /api/batch` | 多国 / 批量一次算完 |

本地开发：Vite 把 `/api` 代理到 Express。生产：`wrangler deploy` 用 Cloudflare Worker 挂同一套 API，静态页仍走 assets。

## 主要路由

| 路径 | 功能 |
| --- | --- |
| `/:lang` | 东南亚总计算器（首页） |
| `/:lang/sea-calculator` | 301 到该语言首页（兼容旧链接） |
| `/:lang/th-calculator` 等 | 单国计算器（th/vn/ph/my/sg/id） |
| `/:lang/multi-country` | 多国利润对比 |
| `/:lang/profit-reverse` | 已知售价倒推利润 |
| `/:lang/roi-analysis` | 保本 ROAS / 广告预算 |
| `/:lang/batch-calculator` | 批量计算 + CSV 导出 |

当前静态 URL 以 `sitemap.xml` 为准（7 种语言的首页、4 个工具页、6 个国家页和博客；`sea-calculator` 只做跳转，不进地图）。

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
| `server/lib/countryConfig.ts` | 各国费率、汇率（仅服务端） |
| `server/lib/pricing.ts` | 定价 / 倒推 / ROI（仅服务端） |
| `server/lib/apiHandlers.ts` | API 业务逻辑 |
| `server/worker.ts` | Cloudflare Worker 入口 |
| `client/src/lib/pricingApi.ts` | 前端 fetch 封装 |
| `scripts/prerender.mjs` | 构建后预渲染 |
| `scripts/generate-sitemap.mjs` | 生成 sitemap |
| `client/public/sitemap.xml` | 搜索引擎站点地图 |

## 设计

视觉方向：**Ledger Teal**（墨色文字 + 冷灰底 + 青绿主色 + 柠檬点缀）。字体：Sora / Manrope / IBM Plex Mono。

## 数据说明

- 核对日期见各国 `lastUpdated`（全部 6 国已核对至 2027-01-02；新加坡默认佣金已按 2026-12-28 新表更新为 11.99% / BXP 8.72%）
- 默认按普通店（Marketplace）；佣金可手动改
- **关税按各国政策默认**：新加坡多数消费品免关税 → 默认 0%；其他市场默认取区间上限（可改，请按 HS 核实）
- 目标利润率按「退货调整后」口径反推
- 利润口径：退货损失按未扣广告费的净收入 × 退货率估算；广告费已发生，不随退货退回。主结果与批量导出均使用退货后利润。
- 单件最大广告预算 = 不投广告时的退货后利润（最低为 0）；保本 ROAS = 含税零售价（卖家折扣前、退货前）÷ 该预算，无广告空间时显示 ∞。该口径不等同于广告后台可能采用的折后或退款后 GMV。
- 计算回归验证：`pnpm test`（即 `node --import tsx --test server/lib/pricing.test.ts`）
- 印尼含动态佣金估算（2026-09-16 起封顶 Rp60,000/件；2026-12-22 起平台启动调佣但公开表未更新，请按后台复核），Mall 专属支付费未计入
- 泰国 2026-12-01（首批）/ 2027-01-01（二批）起的小微卖家临时降费未写入默认费率，仅在说明中提示
- 实际结算以 TikTok Shop 卖家后台为准
