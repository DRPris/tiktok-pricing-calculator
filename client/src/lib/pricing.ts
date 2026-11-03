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

  // 贡献毛利：未扣广告前的单件利润 + 广告，用于保本 ROAS
  const contributionBeforeAds = actualProfit + adSpend - returnCost;
  const breakEvenRoas = contributionBeforeAds > 0 ? P / contributionBeforeAds : Number.POSITIVE_INFINITY;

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

/** 目标利润率 → 反推售价 */
export function calculatePricing(input: PricingInput): PricingResult | null {
  const config = COUNTRIES[input.countryCode];
  if (!config) return null;

  const targetProfit = (input.purchaseCost + input.logisticsCost) * input.targetProfitRate;
  const profitAt = (P: number) => evaluateAtPrice(P, input, config).revenue.actualProfit;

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
  const unitContribution = base.returnLoss.adjustedProfit;
  const maxAdBudget = Math.max(unitContribution, 0);
  const breakEvenRoas = maxAdBudget > 0 ? input.retailPrice / maxAdBudget : Number.POSITIVE_INFINITY;
  const withAds = evaluatePricing(input);
  return { base, withAds, maxAdBudget, breakEvenRoas };
}
