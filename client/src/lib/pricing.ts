/**
 * 定价计算核心逻辑
 *
 * 作用：
 * 1) calculatePricing — 按目标利润率反推建议零售价
 * 2) evaluatePricing — 已知售价，算出利润（倒推页 / ROI 用）
 *
 * 额外可变成本：达人佣金（% of 折后价）、广告费（% of GMV/零售价）
 */

import {
  COUNTRIES,
  getActivePercentFees,
  type Category,
  type CountryConfig,
} from "./countryConfig";

export type TaxMode = "crossborder" | "local";

export interface PricingInput {
  countryCode: string;
  purchaseCost: number;
  logisticsCost: number;
  category: Category;
  commissionRate: number;
  dutyRate: number;
  /** 目标利润率（按成本）；倒推模式下可忽略 */
  targetProfitRate: number;
  platformSubsidy: number;
  sellerDiscount: number;
  isBXP: boolean;
  applyFixedFeeWaiver: boolean;
  taxMode: TaxMode;
  returnRate: number;
  /** 达人 / 联盟佣金，小数，例如 0.08 = 8% */
  creatorCommissionRate: number;
  /** 广告花费占 GMV（含税零售价）比例，小数 */
  adSpendRate: number;
}

export interface FeeLine {
  key: string;
  label: string;
  amount: number;
}

export interface PricingResult {
  retailPrice: number;
  preTaxPrice: number;
  discountedPrice: number;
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
    inputVATCredit: number;
    totalTax: number;
  };
  platformFees: {
    commission: number;
    commissionRate: number;
    percentFees: FeeLine[];
    transaction: number;
    fixedFees: FeeLine[];
    creatorCommission: number;
    adSpend: number;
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
  /** 保本 ROAS = 零售价 / 单件贡献毛利（贡献毛利<=0 时为 Infinity） */
  breakEvenRoas: number;
}

function evaluateAtPrice(P: number, input: PricingInput, config: CountryConfig): PricingResult {
  const { purchaseCost, logisticsCost, category, commissionRate, dutyRate, platformSubsidy, sellerDiscount } = input;
  const vatRate = config.vatRate;
  const discountedPrice = Math.max(P - sellerDiscount, 0);

  const commission = discountedPrice * commissionRate;
  const percentFees: FeeLine[] = getActivePercentFees(config, input.isBXP).map((fee) => ({
    key: fee.key,
    label: fee.label,
    amount: Math.min(discountedPrice * fee.rate[category], fee.capPerItem ?? Infinity),
  }));

  const transactionBase = config.transactionFee.includesPlatformDiscount
    ? discountedPrice
    : Math.max(discountedPrice - platformSubsidy, 0);
  const transaction = transactionBase * config.transactionFee.rate;

  const fixedFees: FeeLine[] = config.fixedFees.map((fee) => ({
    key: fee.key,
    label: fee.label,
    amount: input.applyFixedFeeWaiver && fee.waiverNote ? 0 : fee.amount,
  }));

  const creatorCommission = discountedPrice * Math.max(input.creatorCommissionRate, 0);
  const adSpend = P * Math.max(input.adSpendRate, 0);

  const totalFees =
    commission +
    percentFees.reduce((sum, f) => sum + f.amount, 0) +
    transaction +
    fixedFees.reduce((sum, f) => sum + f.amount, 0) +
    creatorCommission +
    adSpend;

  const importDuty = purchaseCost * dutyRate;
  const importVAT = purchaseCost * (1 + dutyRate) * vatRate;
  const salesVAT = (discountedPrice / (1 + vatRate)) * vatRate;
  const inputVATCredit = input.taxMode === "local" ? -importVAT : 0;
  const totalTax = importDuty + importVAT + salesVAT + inputVATCredit;

  const actualRevenue = discountedPrice - totalFees - totalTax;
  const totalCost = purchaseCost + logisticsCost;
  const actualProfit = actualRevenue - totalCost;
  const profitRate = totalCost > 0 ? actualProfit / totalCost : 0;
  const returnRate = input.returnRate;
  const returnCost = actualRevenue * returnRate;
  const adjustedProfit = actualProfit - returnCost;

  /**
   * 保本 ROAS：假设广告为 0 时，扣完平台费/达人/退货后的单件贡献。
   * 不能简单用 adjustedProfit + adSpend，因为退货损失按「扣广告后的收入」算，
   * 加回整笔广告会高估贡献（有退货时会偏乐观）。
   */
  const revenueWithoutAds = actualRevenue + adSpend;
  const profitWithoutAds = actualProfit + adSpend;
  const maxAdBudget = profitWithoutAds - revenueWithoutAds * returnRate;
  const breakEvenRoas = maxAdBudget > 0 ? P / maxAdBudget : Number.POSITIVE_INFINITY;

  return {
    retailPrice: P,
    preTaxPrice: P / (1 + vatRate),
    discountedPrice,
    buyerPays: Math.max(P - sellerDiscount - platformSubsidy, 0),
    costs: { purchaseCost, logisticsCost, totalCost },
    taxes: { importDuty, importVAT, salesVAT, inputVATCredit, totalTax },
    platformFees: {
      commission,
      commissionRate,
      percentFees,
      transaction,
      fixedFees,
      creatorCommission,
      adSpend,
      totalFees,
    },
    revenue: { actualRevenue, actualProfit, profitRate },
    returnLoss: {
      returnRate,
      returnCost,
      adjustedProfit,
      adjustedProfitRate: totalCost > 0 ? adjustedProfit / totalCost : 0,
    },
    breakEvenRoas,
  };
}

/** 已知售价 → 利润明细 */
export function evaluatePricing(input: PricingInput & { retailPrice: number }): PricingResult | null {
  const config = COUNTRIES[input.countryCode];
  if (!config || input.retailPrice <= 0) return null;
  return evaluateAtPrice(input.retailPrice, input, config);
}

/** 目标利润率 → 反推售价（目标按「退货调整后」利润率，和页面展示口径一致） */
export function calculatePricing(input: PricingInput): PricingResult | null {
  const config = COUNTRIES[input.countryCode];
  if (!config) return null;

  const targetProfit = (input.purchaseCost + input.logisticsCost) * input.targetProfitRate;
  // 有退货率时盯 adjustedProfit，这样用户填 30% 最终看到的也是约 30%
  const profitAt = (P: number) => evaluateAtPrice(P, input, config).returnLoss.adjustedProfit;

  let low = 0;
  let high = Math.max(1, input.purchaseCost + input.logisticsCost + input.sellerDiscount) * 2;
  let attempts = 0;
  while (profitAt(high) < targetProfit) {
    high *= 2;
    attempts += 1;
    if (attempts > 60) return null;
  }

  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    if (profitAt(mid) < targetProfit) low = mid;
    else high = mid;
  }

  return evaluateAtPrice(high, input, config);
}

/** ROI 页：给定售价与广告占比，返回保本 ROAS 与最大广告预算 */
export function analyzeRoi(input: PricingInput & { retailPrice: number }) {
  const base = evaluatePricing({ ...input, adSpendRate: 0 });
  if (!base) return null;
  const withAds = evaluatePricing(input);
  // 与 evaluateAtPrice.breakEvenRoas 同一口径：广告清零后的调整后贡献
  const maxAdBudget = Math.max(base.returnLoss.adjustedProfit, 0);
  const breakEvenRoas = withAds?.breakEvenRoas ?? (maxAdBudget > 0 ? input.retailPrice / maxAdBudget : Number.POSITIVE_INFINITY);
  return { base, withAds, maxAdBudget, breakEvenRoas };
}
