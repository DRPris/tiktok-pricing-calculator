/**
 * 前端可见的定价类型（不含算法与完整费率表）
 *
 * 作用：UI / 反馈组件只依赖这些类型；真实计算在 /api。
 */

export type Category = "electronics" | "other";
export type TaxMode = "crossborder" | "local";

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
  breakEvenRoas: number;
}

/** GET /api/markets 返回的公开市场字段 */
export interface PublicMarket {
  code: string;
  name: string;
  nameCN: string;
  currency: string;
  currencySymbol: string;
  exchangeRateToCNY: number;
  hasBXP: boolean;
  hasFixedFeeWaiver: boolean;
  dutyRateRange: [number, number];
  defaultDutyRate: number;
  vatName: string;
  commissionRangeNote: string;
  lastUpdated: string;
  notes?: string[];
  officialDocs?: { label: string; url: string }[];
  fixedFeeWaivers: { key: string; label: string; waiverNote: string }[];
  defaultCommission: {
    electronics: number;
    other: number;
    bxpElectronics?: number;
    bxpOther?: number;
  };
}

export interface MarketsResponse {
  dataVersion: string;
  markets: PublicMarket[];
  /** 汇率周更快照的更新时间（ISO）；没有 KV 数据时不返回 */
  fxUpdatedAt?: string;
}

export interface CalculateRequest {
  countryCode: string;
  purchaseCostCNY: number;
  logisticsCostCNY: number;
  category: Category;
  commissionRate?: number | null;
  dutyRate?: number;
  targetProfitRate?: number;
  platformSubsidy?: number;
  buyerShipping?: number;
  sellerDiscount?: number;
  isBXP?: boolean;
  applyFixedFeeWaiver?: boolean;
  taxMode?: TaxMode;
  returnRate?: number;
  creatorCommissionRate?: number;
  adSpendRate?: number;
  retailPrice?: number;
}

export interface RoiResponse {
  base: PricingResult;
  withAds: PricingResult | null;
  maxAdBudget: number;
  breakEvenRoas: number;
}

export interface BatchResultItem {
  id: string | number;
  ok: boolean;
  result?: PricingResult;
  error?: { error: string; message: string };
}

/** 从公开市场数据取默认佣金（表单展示用） */
export function getPublicDefaultCommission(
  market: PublicMarket,
  category: Category,
  isBXP: boolean
): number {
  if (market.hasBXP && isBXP) {
    if (category === "electronics" && market.defaultCommission.bxpElectronics != null) {
      return market.defaultCommission.bxpElectronics;
    }
    if (category === "other" && market.defaultCommission.bxpOther != null) {
      return market.defaultCommission.bxpOther;
    }
  }
  return market.defaultCommission[category];
}
