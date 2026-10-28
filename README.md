# 东南亚 TikTok Shop 定价计算器

输入采购成本、物流成本（人民币）和目标利润率，自动反推泰国、越南、菲律宾、马来西亚、新加坡 5 个市场的建议零售价，并列出佣金、平台费、税费明细。

## 本地运行

需要 Node.js 18 及以上版本和 pnpm。

```bash
pnpm install     # 第一次运行前安装依赖
pnpm dev         # 启动开发服务器，浏览器打开 http://localhost:3000
pnpm check       # TypeScript 类型检查
pnpm build       # 打包到 dist/public（用于部署）
```

## 项目结构

| 文件 | 作用 |
| --- | --- |
| `client/src/lib/countryConfig.ts` | **各国费率、汇率、税率（平台调价时只改这里）** |
| `client/src/lib/pricing.ts` | 定价计算逻辑（根据目标利润反推售价） |
| `client/src/pages/Home.tsx` | 页面 |
| `country_fees_detailed.md` | 各国费率的文字说明与来源 |
| `UPDATE_MECHANISM.md` | 费率数据的定期更新方案 |
| `wrangler.jsonc` | Cloudflare 部署配置 |

## 如何更新费率

1. 打开 `client/src/lib/countryConfig.ts`，找到对应国家。
2. 修改费率（小数形式，`0.0321` = 3.21%）、固定费用（本地货币）或汇率。
3. 新增的按比例收费的费用加到 `percentFees`，每单固定费用加到 `fixedFees`，计算和页面会自动显示，不用改其他代码。
4. 更新该国的 `lastUpdated`、`notes`，以及文件里的 `DATA_VERSION_LABEL`。
5. 运行 `pnpm check && pnpm build` 确认没有报错。

## 数据说明

- 当前数据核对日期：2026-10-28，按**普通店（Marketplace）**费率。
- 佣金按类目差异很大，页面上的默认值只是常见类目参考，请按卖家后台实际类目佣金填写。
- 汇率为央行参考中间价，实际结算以平台和银行为准。
