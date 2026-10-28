/**
 * 定价计算核心逻辑
 *
 * 作用：给定成本、目标利润率和各国费率，反推出“含税零售价”应该定多少。
 *
 * 计算思路（文字流程图）：
 *   猜一个零售价 P
 *     → 算出这个价格下的佣金、各项平台费、税费
 *     → 得到卖家实际到手收入，再减成本得到利润
 *     → 利润偏低就把 P 调高，偏高就调低（二分查找）
 *   直到利润刚好等于“成本 × 目标利润率”
 *
 * 为什么不用一个公式直接算？因为有些费用有“每件封顶”（例如泰国电商增长服务费最多 199 泰铢），
 * 封顶前后费用和价格的关系不同，用二分查找可以统一处理，结果也更稳定。
 */

import {
  COUNTRIES,
  getActivePercentFees,
  type Category,
  type CountryConfig,
} from "./countryConfig";

/**
 * 税费计算模式
 * - crossborder（跨境店）：进口关税 + 进口环节增值税 + 销售环节增值税全部计入，偏保守
 * - local（本地店）：已在当地注册增值税，进口环节增值税可以抵扣销售环节增值税
 */
export type TaxMode = "crossborder" | "local";

export interface PricingInput {
  countryCode: string;
  /** 采购成本（本地货币） */
  purchaseCost: number;
  /** 物流成本（本地货币） */
  logisticsCost: number;
  category: Category;
  /** 佣金率（小数），由页面传入，可以是默认值也可以是用户手动填的 */
  commissionRate: number;
  dutyRate: number;
  /** 目标利润率（按成本计算，0.3 = 利润是成本的 30%） */
  targetProfitRate: number;
  /** 平台补贴（本地货币，平台出钱，不减少卖家收入） */
  platformSubsidy: number;
  /** 商家折扣（本地货币，卖家自己出钱） */
  sellerDiscount: number;
  isBXP: boolean;
  /** 是否适用固定费用豁免（如菲律宾新卖家免订单处理费） */
  applyFixedFeeWaiver: boolean;
  taxMode: TaxMode;
  returnRate: number;
}

export interface FeeLine {
  key: string;
  label: string;
  amount: number;
}

export interface PricingResult {
  retailPrice: number;
  preTaxPrice: number;
  /** 扣除商家折扣后的商品价（佣金等费用的计算基数） */
  discountedPrice: number;
  /** 消费者实际支付 = 零售价 - 商家折扣 - 平台补贴 */
  buyerPays: number;
  costs: {
    purchaseCost: number;
    logisticsCost: number;
    totalCost: number;
  };
  taxes: {
    importDuty: number;
    importVAT: number;
    salesVAT: number;
    /** 本地店模式下可抵扣的进项税（负数显示），跨境模式为 0 */
    inputVATCredit: number;
    totalTax: number;
  };
  platformFees: {
    commission: number;
    commissionRate: number;
    percentFees: FeeLine[];
    transaction: number;
    fixedFees: FeeLine[];
    totalFees: number;
  };
  revenue: {
    actualRevenue: number;
    actualProfit: number;
    profitRate: number;
  };
  returnLoss: {
    returnRate: number;
    returnCost: number;
    adjustedProfit: number;
    adjustedProfitRate: number;
  };
}

/**
 * 在给定零售价 P 下，计算所有费用明细和利润
 * @param P 含税零售价（本地货币），例如 199
 * @param input 用户输入
 * @param config 国家配置
 * @returns 完整的定价结果
 */
function evaluateAtPrice(P: number, input: PricingInput, config: CountryConfig): PricingResult {
  const { purchaseCost, logisticsCost, category, commissionRate, dutyRate, platformSubsidy, sellerDiscount } = input;
  const vatRate = config.vatRate;

  // 佣金和大部分比例费用的基数 = 商品价 - 商家折扣（平台官方公式）
  const discountedPrice = Math.max(P - sellerDiscount, 0);

  const commission = discountedPrice * commissionRate;

  const percentFees: FeeLine[] = getActivePercentFees(config, input.isBXP).map((fee) => ({
    key: fee.key,
    label: fee.label,
    amount: Math.min(discountedPrice * fee.rate[category], fee.capPerItem ?? Infinity),
  }));

  // 交易手续费基数：新规则加回平台补贴（= 折后价），旧规则要扣掉平台补贴
  const transactionBase = config.transactionFee.includesPlatformDiscount
    ? discountedPrice
    : Math.max(discountedPrice - platformSubsidy, 0);
  const transaction = transactionBase * config.transactionFee.rate;

  // 只有带豁免说明的固定费才会被豁免开关影响
  const fixedFees: FeeLine[] = config.fixedFees.map((fee) => ({
    key: fee.key,
    label: fee.label,
    amount: input.applyFixedFeeWaiver && fee.waiverNote ? 0 : fee.amount,
  }));

  const totalFees =
    commission +
    percentFees.reduce((sum, f) => sum + f.amount, 0) +
    transaction +
    fixedFees.reduce((sum, f) => sum + f.amount, 0);

  // 税费
  const importDuty = purchaseCost * dutyRate;
  const importVAT = purchaseCost * (1 + dutyRate) * vatRate;
  // 销售价是含税价，倒推出其中包含的增值税
  const salesVAT = (discountedPrice / (1 + vatRate)) * vatRate;
  const inputVATCredit = input.taxMode === "local" ? -importVAT : 0;
  const totalTax = importDuty + importVAT + salesVAT + inputVATCredit;

  // 卖家到手收入：平台补贴由平台出钱、会补给卖家，所以收入按折后价算
  const actualRevenue = discountedPrice - totalFees - totalTax;
  const totalCost = purchaseCost + logisticsCost;
  const actualProfit = actualRevenue - totalCost;
  const profitRate = totalCost > 0 ? actualProfit / totalCost : 0;

  const returnRate = input.returnRate;
  const returnCost = actualRevenue * returnRate;
  const adjustedProfit = actualProfit - returnCost;

  return {
    retailPrice: P,
    preTaxPrice: P / (1 + vatRate),
    discountedPrice,
    buyerPays: Math.max(P - sellerDiscount - platformSubsidy, 0),
    costs: { purchaseCost, logisticsCost, totalCost },
    taxes: { importDuty, importVAT, salesVAT, inputVATCredit, totalTax },
    platformFees: { commission, commissionRate, percentFees, transaction, fixedFees, totalFees },
    revenue: { actualRevenue, actualProfit, profitRate },
    returnLoss: {
      returnRate,
      returnCost,
      adjustedProfit,
      adjustedProfitRate: totalCost > 0 ? adjustedProfit / totalCost : 0,
    },
  };
}

/**
 * 反推达到目标利润率所需的零售价
 * @param input 用户输入，例如 { countryCode: "TH", purchaseCost: 100, ... }
 * @returns 定价结果；如果费率加起来 ≥ 100%（无论定多高都赚不到钱）则返回 null
 *
 * 使用方法：const result = calculatePricing(input); if (!result) 提示用户检查费率
 */
export function calculatePricing(input: PricingInput): PricingResult | null {
  const config = COUNTRIES[input.countryCode];
  if (!config) return null;

  const targetProfit = (input.purchaseCost + input.logisticsCost) * input.targetProfitRate;
  const profitAt = (P: number) => evaluateAtPrice(P, input, config).revenue.actualProfit;

  // 先找一个足够高的上限价格；翻倍 60 次还不够，说明费率总和已经吃掉全部售价
  let low = 0;
  let high = Math.max(1, input.purchaseCost + input.logisticsCost + input.sellerDiscount) * 2;
  let attempts = 0;
  while (profitAt(high) < targetProfit) {
    high *= 2;
    attempts += 1;
    if (attempts > 60) return null;
  }

  // 二分查找：100 次足以把误差压到远小于 0.01
  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    if (profitAt(mid) < targetProfit) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return evaluateAtPrice(high, input, config);
}
