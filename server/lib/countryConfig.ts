/**
 * 东南亚各国 TikTok Shop 费用配置（普通店 / Marketplace 卖家）
 *
 * 作用：集中存放 6 个国家的费率、汇率、税率，计算逻辑（pricing.ts）只读这里的数据。
 *       以后平台调价，只需要改这个文件，不用动计算代码。
 *
 * 数据来源：TikTok Shop 各国商家学习中心（Seller Academy）+ 第三方费率汇总，核对日期见 lastUpdated。
 * 汇率来源：open.er-api.com 2027-01-02 市场中间价（已与欧洲央行 2026-12-31 数据交叉核对，差异 < 0.7%）。
 *       线上优先使用每周自动更新的汇率，这里的值只在读取不到时兜底。
 *
 * 约定：所有费率都写成小数（0.0321 = 3.21%），并且是平台公布的“含税”费率；
 *       所有金额都是本地货币。
 */

export type Category = "electronics" | "other";

/** 按类目区分的费率（本工具只粗分“电子产品 / 其他品类”两档） */
export interface CategoryRates {
  electronics: number;
  other: number;
}

/**
 * 按售价比例收取的附加费用（佣金和交易手续费之外的那些）
 * 例如：泰国电商增长服务费、菲律宾运费服务费、马来西亚 BXP 服务费
 */
export interface PercentFee {
  key: string;
  label: string;
  rate: CategoryRates;
  /** 每件封顶金额（本地货币），没有封顶就不填 */
  capPerItem?: number;
  /** true = 只有参加 BXP 计划的卖家才收 */
  bxpOnly?: boolean;
}

/** 每笔订单固定收取的费用，例如泰国平台基础设施费、菲律宾订单处理费 */
export interface FixedFee {
  key: string;
  label: string;
  amount: number;
  /** 有豁免政策时填写说明；填了才会在页面上出现“适用豁免”开关 */
  waiverNote?: string;
}

export interface CountryConfig {
  code: string;
  name: string;
  nameCN: string;
  currency: string;
  currencySymbol: string;
  /** 1 单位本地货币 = X 人民币 */
  exchangeRateToCNY: number;

  /** 佣金默认值（页面上可以手动改）。bxp 只有马来西亚、新加坡有 */
  commission: {
    default: CategoryRates;
    bxp?: CategoryRates;
    /** 平台佣金每件封顶（本地货币）；未填写的类目不封顶 */
    capPerItem?: Partial<CategoryRates>;
    /** 给用户看的实际范围提示，帮助判断默认值是否适合自己的类目 */
    rangeNote: string;
  };

  transactionFee: {
    rate: number;
    /**
     * 计算基数是否“加回平台补贴”。
     * 2026 年起泰国、越南、马来西亚、新加坡都改成：基数 = 买家实付 + 平台补贴，
     * 也就是平台出钱的那部分优惠，卖家照样要交手续费。
     */
    includesPlatformDiscount: boolean;
  };

  percentFees: PercentFee[];
  fixedFees: FixedFee[];

  /** 是否有 BXP（Bonus Extra Program）计划，决定页面上是否显示 BXP 开关 */
  hasBXP: boolean;

  vatRate: number;
  vatName: string;
  /**
   * 进口关税率可用区间 [最低, 最高]（小数）。
   * 实际税率按 HS 编码，这里只给粗范围提示。
   */
  dutyRateRange: [number, number];
  /**
   * 页面默认关税率（按该国常见政策，不是区间中点）。
   * 例：新加坡多数消费品免关税 → 0；其他跨境市场默认取区间上限做保守估算。
   */
  defaultDutyRate: number;

  newSellerBenefit?: string;
  specialFeatures?: string[];
  notes?: string[];
  officialDocs?: { label: string; url: string }[];
  lastUpdated: string;
}

export const COUNTRIES: Record<string, CountryConfig> = {
  TH: {
    code: "TH",
    name: "Thailand",
    nameCN: "泰国",
    currency: "THB",
    currencySymbol: "฿",
    exchangeRateToCNY: 0.1963,
    commission: {
      // 2027 年 1 月新表：1,533 / 1,947 个子类目为 10.70%；手机/电脑/大家电等 6.42%~8.56%
      default: { electronics: 0.107, other: 0.107 },
      rangeNote: "普通店约 6.42%–11.77%，大部分类目为 10.70%，成人服装、鞋、箱包和多数服饰配件为 11.77%（请手动修改）",
    },
    transactionFee: { rate: 0.0321, includesPlatformDiscount: true },
    percentFees: [
      {
        key: "commerceGrowth",
        label: "电商增长服务费",
        rate: { electronics: 0.0696, other: 0.0803 },
        capPerItem: 199,
      },
    ],
    fixedFees: [
      {
        key: "infrastructure",
        label: "平台基础设施费",
        amount: 1.07,
        waiverNote: "过去 30 天订单量在 1–100 单的商家免收",
      },
    ],
    hasBXP: false,
    vatRate: 0.07,
    vatName: "VAT",
    dutyRateRange: [0, 0.3],
    // 2027-01-01 起快递和邮政包裹按法定税率征税、最高 30%，默认按上限保守估算；用户应按 HS 改
    defaultDutyRate: 0.3,
    newSellerBenefit: "入驻前 30 天免电商增长服务费（2026-07-16 后入驻的商家减免上限 1,000 泰铢）",
    specialFeatures: [
      "电商增长服务费每件封顶 199 泰铢",
      "近 30 天 GMV 低于 10,000 泰铢的泰国本土普通店，电商增长服务费降为 6.42% / 7.49%",
      "GMV Max 广告花费超过营收 3% 的普通店，佣金可减 1.07 个百分点",
    ],
    notes: [
      "2027-01-01 起泰国对快递和国际邮政进口包裹按法定税率征收关税，最高 30%；本工具默认按 30% 估算，请按自己的类目修改",
      "2026-12-01（首批）/ 2027-01-01（二批）至 2027-05-31：符合条件的泰国本土小微卖家销售泰国制造商品可享临时降费（强制费用合计约 11.24%–17.66%，电子类和跨境店不适用）；细则以卖家后台为准，本工具仍按现行标准费率估算",
      "2027 年 1 月启用新版普通店佣金表（官方页面同时写有 1 月 1 日和 1 月 7 日），大部分类目为 10.70%",
      "2026-05-06 起电商增长服务费调为 6.96%（电子）/ 8.03%（其他）；近 30 天 GMV 低于 10,000 泰铢的泰国本土普通店为 6.42% / 7.49%",
      "2026-03-21 起交易手续费基数加回平台补贴，费率仍为 3.21%",
      "预售商品另收 2.14% 预售服务费（本工具未计入）",
    ],
    officialDocs: [
      { label: "费用总览", url: "https://seller-th.tiktok.com/university/essay?knowledge_id=3233897186412289&lang=en" },
      { label: "普通店佣金", url: "https://seller-th.tiktok.com/university/essay?knowledge_id=6837808312370945&lang=en" },
      { label: "交易手续费", url: "https://seller-th.tiktok.com/university/essay?knowledge_id=6837804139087618&lang=en" },
      { label: "平台基础设施费", url: "https://seller-th.tiktok.com/university/essay?knowledge_id=4832028500215569" },
    ],
    lastUpdated: "2027-01-02",
  },

  VN: {
    code: "VN",
    name: "Vietnam",
    nameCN: "越南",
    currency: "VND",
    currencySymbol: "₫",
    exchangeRateToCNY: 0.000257,
    commission: {
      // 2026-07-03 起按三级类目收取；不在类目表里的默认 14%
      default: { electronics: 0.08, other: 0.14 },
      rangeNote: "普通店 1.5%–16%：电子类多在 2%–14%，服装、美妆多在 14%–16%，未列出类目默认 14%",
    },
    transactionFee: { rate: 0.06, includesPlatformDiscount: true },
    percentFees: [],
    fixedFees: [{ key: "orderProcessing", label: "订单处理费", amount: 3000 }],
    hasBXP: false,
    vatRate: 0.1,
    vatName: "VAT",
    dutyRateRange: [0, 0.3],
    defaultDutyRate: 0.3,
    newSellerBenefit: "新商家免佣政策以卖家后台任务为准",
    specialFeatures: [
      "交易手续费 6%；2026-10-21 起按广告投放占比从 6% 减免 0.5–1.5 个百分点，各档不叠加",
      "个人 / 个体户卖家另被代扣 1% VAT + 0.5% 个人所得税",
    ],
    notes: [
      "据报道，北京时间 2027-01-01 08:00 起下单的跨境企业商家订单，平台从结算款中代扣 1% 企业所得税（本工具未计入）",
      "2026-12-07 起买家责任退货的退货运费改由普通店承担 100%（Mall 店 50%），建议适当调高退货率或物流成本",
      "2026-05-09 起交易手续费由 3.21% 上调至 6%",
      "2026-10-21 起按广告投放占比从 6% 减免 0.5–1.5 个百分点，各档不叠加；本工具按 6% 估算",
      "2026-07-03 起普通店佣金按三级类目收取（原固定 5%）",
      "订单处理费 3,000 越南盾/单（2025-10-27 起）",
      "2026-10-12 起超过 10kg 的包裹另收物流服务费（本工具未计入）",
      "2027-01-01 起增值税减免结束，原先适用 8% VAT 的商品恢复为 10%",
    ],
    officialDocs: [
      { label: "费用总览", url: "https://seller-vn.tiktok.com/university/essay?knowledge_id=8858869405370113" },
      { label: "交易手续费", url: "https://seller-vn.tiktok.com/university/essay?knowledge_id=753295858337537" },
    ],
    lastUpdated: "2027-01-02",
  },

  PH: {
    code: "PH",
    name: "Philippines",
    nameCN: "菲律宾",
    currency: "PHP",
    currencySymbol: "₱",
    exchangeRateToCNY: 0.1038,
    commission: {
      // 2025-01-15 起的普通店费率表（2026 年未调整）
      default: { electronics: 0.061, other: 0.073 },
      rangeNote: "普通店 5.0%–7.3%：手机配件约 6.1%，美妆 6.8%，服装 7.3%（Mall 店最高 9.1%）",
    },
    transactionFee: { rate: 0.0224, includesPlatformDiscount: true },
    percentFees: [
      {
        key: "shippingService",
        label: "运费服务费",
        rate: { electronics: 0.055, other: 0.055 },
        capPerItem: 100,
      },
      {
        key: "sellerGrowth",
        label: "卖家增长费",
        rate: { electronics: 0.01, other: 0.015 },
      },
    ],
    fixedFees: [
      {
        key: "orderProcessing",
        label: "订单处理费",
        amount: 5,
        waiverNote: "新卖家（首次上架 90 天内）全免；老卖家每月前 50 单免收",
      },
    ],
    hasBXP: false,
    vatRate: 0.12,
    vatName: "VAT",
    dutyRateRange: [0, 0.3],
    defaultDutyRate: 0.3,
    newSellerBenefit: "新卖家前 90 天免佣金，订单处理费全免",
    specialFeatures: [
      "运费服务费普通店 5.5%（Mall 5%），每件封顶 ₱100",
      "订单处理费每单 ₱5，不论金额和件数；送达后退货也不退还",
    ],
    notes: [
      "2026-09-01 起订单处理费优惠结束，由 ₱3 恢复为 ₱5",
      "2026-11-01 起卖家增长费对所有订单收取：电子/食品/大家电/宠物用品 1%，其他 1.5%；本工具“其他品类”按 1.5% 估算",
      "2026-07-23 起交易手续费 2.24%，基数 = 商家折扣后价格 + 买家支付的运费，不扣除平台补贴",
    ],
    officialDocs: [
      { label: "费用总览", url: "https://seller-ph.tiktok.com/university/essay?knowledge_id=2675772847064834&lang=en" },
      { label: "平台佣金", url: "https://seller-ph.tiktok.com/university/essay?knowledge_id=3157977859229442" },
      { label: "交易手续费", url: "https://seller-ph.tiktok.com/university/essay?knowledge_id=3161439284496130&lang=en" },
      { label: "订单处理费", url: "https://seller.tiktokglobalshop.com/university/essay?knowledge_id=6361124523788048" },
    ],
    lastUpdated: "2027-01-02",
  },

  MY: {
    code: "MY",
    name: "Malaysia",
    nameCN: "马来西亚",
    currency: "MYR",
    currencySymbol: "RM",
    exchangeRateToCNY: 1.6048,
    commission: {
      // 2026-10-31 起的新费率表（普通店）
      default: { electronics: 0.1296, other: 0.1599 },
      bxp: { electronics: 0.1026, other: 0.135 },
      rangeNote: "2026-10-31 起：非 BXP 电子配件约 12.96%、服饰配件 15.99%；BXP 卖家低 2.2–2.7 个百分点",
    },
    transactionFee: { rate: 0.0378, includesPlatformDiscount: true },
    percentFees: [
      {
        key: "bxpService",
        label: "BXP 服务费",
        rate: { electronics: 0.0486, other: 0.0486 },
        capPerItem: 54,
        bxpOnly: true,
      },
    ],
    fixedFees: [
      {
        key: "platformSupport",
        label: "平台支持费",
        amount: 0.54,
        waiverNote: "部分商家可豁免，以卖家后台显示为准",
      },
    ],
    hasBXP: true,
    vatRate: 0.08,
    vatName: "SST",
    dutyRateRange: [0, 0.3],
    defaultDutyRate: 0.3,
    newSellerBenefit: "新商家免佣政策以卖家后台为准",
    specialFeatures: [
      "BXP 卖家佣金更低，但每单另收 4.86% BXP 服务费（大促日 7.02%），每件封顶 RM54",
      "TikTok PayLater 付款的订单交易手续费为 4.86%",
    ],
    notes: [
      "2026-10-31 起启用新佣金表（本工具默认值已按新表）",
      "2026-02-15 起新增平台支持费 RM0.54/单",
      "2026-02-15 起交易手续费基数不再扣除平台补贴，费率仍为 3.78%",
      "SST 对商品的税率因类目而异（0/5/10%），8% 为默认估算，请按商品核实",
    ],
    officialDocs: [
      { label: "佣金与费用计算", url: "https://seller-my.tiktok.com/university/essay?knowledge_id=6907739532281602&lang=en" },
      { label: "交易手续费", url: "https://seller.tiktokglobalshop.com/university/essay?default_language=zh-CN&knowledge_id=6837850331580162" },
      { label: "BXP 计划", url: "https://seller-my.tiktok.com/university/essay?knowledge_id=8969995510564625&lang=en" },
    ],
    lastUpdated: "2027-01-02",
  },

  SG: {
    code: "SG",
    name: "Singapore",
    nameCN: "新加坡",
    currency: "SGD",
    currencySymbol: "S$",
    exchangeRateToCNY: 5.1264,
    commission: {
      // 2026-12-28 起按三级类目分档：多数类目及默认标准 11.99%，BXP 8.72%（原 9.81% / 7.085%）
      default: { electronics: 0.1199, other: 0.1199 },
      bxp: { electronics: 0.0872, other: 0.0872 },
      // 2026-12-28 起手机、电脑、电子产品和家电每件封顶 S$50
      capPerItem: { electronics: 50 },
      rangeNote: "2026-12-28 起按类目分档：多数类目及默认 11.99%（BXP 8.72%），宠物/部分母婴食品 7.63%（BXP 4.36%）；部分电子/厨电每件封顶 S$50",
    },
    transactionFee: { rate: 0.0327, includesPlatformDiscount: true },
    percentFees: [
      {
        key: "bxpService",
        label: "BXP 服务费",
        // 官方平日费率：电子类 3.27%，其他类目 5.45%
        rate: { electronics: 0.0327, other: 0.0545 },
        capPerItem: 30,
        bxpOnly: true,
      },
    ],
    fixedFees: [],
    hasBXP: true,
    vatRate: 0.09,
    vatName: "GST",
    // 新加坡多数消费品免关税；酒类/烟草等才征，区间上限约 5%
    dutyRateRange: [0, 0.05],
    defaultDutyRate: 0,
    newSellerBenefit: "新商家免佣政策以卖家后台任务为准",
    specialFeatures: [
      "大部分商品免关税（本工具默认关税 0%）",
      "BXP 服务费：电子类 3.27%，其他类目 5.45%，每件封顶 S$30；大促日再加 1.09%",
    ],
    notes: [
      "2026-12-28 起启用新类目佣金表：多数类目及默认升至 11.99% / BXP 8.72%（原 9.81% / 7.085%）；本工具电子类平台佣金自动按每件 S$50 封顶，家具 S$30、黄金饰品 S$60 等其他类目封顶未自动计算",
      "2025-10-01 起交易手续费由 2.18% 上调至 3.27%",
      "2026-04-01 起交易手续费基数加回平台补贴",
      "预售商品另收 1.09% 服务费（本工具未计入）",
    ],
    officialDocs: [
      { label: "平台佣金", url: "https://seller-sg.tiktok.com/university/essay?knowledge_id=2161524467910401&lang=en" },
      { label: "交易手续费", url: "https://seller-sg.tiktok.com/university/essay?knowledge_id=780268081530625&lang=en" },
      { label: "BXP 计划", url: "https://seller-sg.tiktok.com/university/essay?knowledge_id=2192573259400976&lang=en" },
    ],
    lastUpdated: "2027-01-02",
  },

  ID: {
    code: "ID",
    name: "Indonesia",
    nameCN: "印尼",
    currency: "IDR",
    currencySymbol: "Rp",
    exchangeRateToCNY: 0.000361,
    commission: {
      // 2026-05-18 官方公开表，未减免前：手机配件 10%，女装及多数美妆 9.25%
      default: { electronics: 0.10, other: 0.0925 },
      rangeNote: "普通店约 2.5%–12.2%：默认按手机配件 10%、服饰美妆 9.25% 计算；手机和平板为 4.75%，其他类目请手动修改（含税）",
    },
    // 印尼无单独百分比交易手续费；订单处理费按固定费用计
    transactionFee: { rate: 0, includesPlatformDiscount: false },
    percentFees: [
      {
        key: "dynamicCommission",
        label: "动态佣金",
        // 2026-05-18 起按类目 3%–8%：电子约 3%，服饰/玩具等多为 8%；2026-09-16 起每件封顶 Rp60,000
        rate: { electronics: 0.03, other: 0.08 },
        capPerItem: 60000,
      },
    ],
    fixedFees: [{ key: "orderProcessing", label: "订单处理费", amount: 1250 }],
    hasBXP: false,
    vatRate: 0.11,
    vatName: "PPN",
    dutyRateRange: [0, 0.3],
    defaultDutyRate: 0.3,
    newSellerBenefit: "平台佣金减免计划以卖家后台为准（2026-05-18 起有 Commission Savings）",
    specialFeatures: [
      "另有动态佣金 3%–8%，每件封顶 Rp60,000（2026-09-16 起）",
      "订单处理费 Rp1,250/单；物流服务费 Rp540–Rp5,060/单、失败配送费未计入",
      "Mall 另有支付手续费 1.8%（上限 Rp50,000），本工具按普通店估算",
    ],
    notes: [
      "2026-12-22 起平台启动新一轮平台佣金、动态佣金及折扣调整，公开表尚未更新，请务必按卖家后台实际费率填写",
      "2026-09-16 起动态佣金封顶由 Rp650,000 下调至 Rp60,000/件",
      "2026-05-18 起动态佣金按类目 3%–8%（电子约 3%，服饰、玩具等多为 8%）",
      "预售商品另收 3% 服务费（本工具未计入）",
      "每单另收物流服务费 Rp540–Rp5,060（本工具未自动计入），请加入物流成本",
    ],
    officialDocs: [
      { label: "平台佣金", url: "https://seller-id.tokopedia.com/university/essay?knowledge_id=5411650459305729&lang=en" },
    ],
    lastUpdated: "2027-01-02",
  },
};

export const COUNTRY_LIST = Object.values(COUNTRIES);

/** 全站显示的数据核对月份（页脚、对比表标题用） */
export const DATA_VERSION_LABEL = "2027年1月";

/**
 * 获取某国某类目的默认佣金率
 * @param config 国家配置，例如 COUNTRIES.MY
 * @param category "electronics" | "other"
 * @param isBXP 是否参加 BXP（只对有 BXP 的国家生效）
 * @returns 佣金率小数，例如 0.1296
 */
export function getDefaultCommissionRate(
  config: CountryConfig,
  category: Category,
  isBXP: boolean
): number {
  if (config.hasBXP && isBXP && config.commission.bxp) {
    return config.commission.bxp[category];
  }
  return config.commission.default[category];
}

/**
 * 获取某国默认进口关税率（按政策，不是随便填的统一 30%）
 * @param config 国家配置，例如 COUNTRIES.SG → 0
 * @returns 关税率小数
 */
export function getDefaultDutyRate(config: CountryConfig): number {
  return config.defaultDutyRate;
}

/**
 * 筛选出当前卖家实际要交的比例类费用（非 BXP 卖家不收 BXP 服务费）
 * @returns PercentFee 数组
 */
export function getActivePercentFees(config: CountryConfig, isBXP: boolean): PercentFee[] {
  return config.percentFees.filter((fee) => !fee.bxpOnly || (config.hasBXP && isBXP));
}

/** 该国是否有可以豁免的固定费用（决定页面是否显示“适用豁免”开关） */
export function hasFixedFeeWaiver(config: CountryConfig): boolean {
  return config.fixedFees.some((fee) => Boolean(fee.waiverNote));
}
