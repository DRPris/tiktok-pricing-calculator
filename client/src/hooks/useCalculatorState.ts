/**
 * 计算器共享状态
 * 作用：单国 / 总计算器 / 多国对比共用同一套输入字段，避免各页面各写一份
 */
import {
  COUNTRIES,
  getDefaultCommissionRate,
  getDefaultDutyRate,
  type Category,
} from "@/lib/countryConfig";
import { calculatePricing, type TaxMode } from "@/lib/pricing";
import { useEffect, useMemo, useState } from "react";

export function toSafeNumber(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function useCalculatorState(initialCountry = "TH") {
  const [countryCode, setCountryCode] = useState(initialCountry);
  const [purchaseCostCNY, setPurchaseCostCNY] = useState(20);
  const [logisticsCostCNY, setLogisticsCostCNY] = useState(5.5);
  const [category, setCategory] = useState<Category>("other");
  // 关税按该国政策默认值初始化（新加坡 0，其他常见跨境按区间上限）
  const [dutyRate, setDutyRate] = useState(() => getDefaultDutyRate(COUNTRIES[initialCountry]));
  const [targetProfitRate, setTargetProfitRate] = useState(0.3);
  const [platformSubsidy, setPlatformSubsidy] = useState(0);
  const [sellerDiscount, setSellerDiscount] = useState(0);
  const [isBXP, setIsBXP] = useState(true);
  const [applyFixedFeeWaiver, setApplyFixedFeeWaiver] = useState(false);
  const [taxMode, setTaxMode] = useState<TaxMode>("crossborder");
  const [returnRate, setReturnRate] = useState(0.05);
  const [creatorCommissionRate, setCreatorCommissionRate] = useState(0);
  const [adSpendRate, setAdSpendRate] = useState(0);
  const [commissionOverride, setCommissionOverride] = useState<number | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    // 单国页路由切换国家：同步国家 + 政策默认关税
    setCountryCode(initialCountry);
    setDutyRate(getDefaultDutyRate(COUNTRIES[initialCountry]));
  }, [initialCountry]);

  const currentCountry = COUNTRIES[countryCode];
  const defaultCommissionRate = getDefaultCommissionRate(currentCountry, category, isBXP);
  const commissionRate = commissionOverride ?? defaultCommissionRate;

  useEffect(() => {
    setCommissionOverride(null);
  }, [countryCode, category, isBXP]);

  /** 用户手动切国家时，关税重置为该国政策默认（模板加载走 applySnapshot，不走这里） */
  const changeCountry = (code: string) => {
    if (!COUNTRIES[code]) return;
    setCountryCode(code);
    setDutyRate(getDefaultDutyRate(COUNTRIES[code]));
  };

  const purchaseCostLocal = purchaseCostCNY / currentCountry.exchangeRateToCNY;
  const logisticsCostLocal = logisticsCostCNY / currentCountry.exchangeRateToCNY;

  const input = useMemo(
    () => ({
      countryCode,
      purchaseCost: purchaseCostLocal,
      logisticsCost: logisticsCostLocal,
      category,
      commissionRate,
      dutyRate,
      targetProfitRate,
      platformSubsidy,
      sellerDiscount,
      isBXP,
      applyFixedFeeWaiver,
      taxMode,
      returnRate,
      creatorCommissionRate,
      adSpendRate,
    }),
    [
      countryCode,
      purchaseCostLocal,
      logisticsCostLocal,
      category,
      commissionRate,
      dutyRate,
      targetProfitRate,
      platformSubsidy,
      sellerDiscount,
      isBXP,
      applyFixedFeeWaiver,
      taxMode,
      returnRate,
      creatorCommissionRate,
      adSpendRate,
    ]
  );

  const result = useMemo(() => calculatePricing(input), [input]);

  const snapshot = () => ({
    countryCode,
    purchaseCostCNY,
    logisticsCostCNY,
    category,
    dutyRate,
    targetProfitRate,
    platformSubsidy,
    sellerDiscount,
    isBXP,
    applyFixedFeeWaiver,
    taxMode,
    returnRate,
    creatorCommissionRate,
    adSpendRate,
    commissionOverride,
  });

  const applySnapshot = (payload: Record<string, unknown>) => {
    if (typeof payload.countryCode === "string" && COUNTRIES[payload.countryCode]) setCountryCode(payload.countryCode);
    if (typeof payload.purchaseCostCNY === "number") setPurchaseCostCNY(payload.purchaseCostCNY);
    if (typeof payload.logisticsCostCNY === "number") setLogisticsCostCNY(payload.logisticsCostCNY);
    if (payload.category === "electronics" || payload.category === "other") setCategory(payload.category);
    if (typeof payload.dutyRate === "number") setDutyRate(payload.dutyRate);
    if (typeof payload.targetProfitRate === "number") setTargetProfitRate(payload.targetProfitRate);
    if (typeof payload.platformSubsidy === "number") setPlatformSubsidy(payload.platformSubsidy);
    if (typeof payload.sellerDiscount === "number") setSellerDiscount(payload.sellerDiscount);
    if (typeof payload.isBXP === "boolean") setIsBXP(payload.isBXP);
    if (typeof payload.applyFixedFeeWaiver === "boolean") setApplyFixedFeeWaiver(payload.applyFixedFeeWaiver);
    if (payload.taxMode === "crossborder" || payload.taxMode === "local") setTaxMode(payload.taxMode);
    if (typeof payload.returnRate === "number") setReturnRate(payload.returnRate);
    if (typeof payload.creatorCommissionRate === "number") setCreatorCommissionRate(payload.creatorCommissionRate);
    if (typeof payload.adSpendRate === "number") setAdSpendRate(payload.adSpendRate);
    if (payload.commissionOverride === null || typeof payload.commissionOverride === "number") {
      setCommissionOverride(payload.commissionOverride as number | null);
    }
  };

  const loadSample = () => {
    setPurchaseCostCNY(20);
    setLogisticsCostCNY(5.5);
    setCategory("other");
    setDutyRate(getDefaultDutyRate(currentCountry));
    setTargetProfitRate(0.3);
    setReturnRate(0.05);
    setCreatorCommissionRate(0.08);
    setAdSpendRate(0.1);
    setPlatformSubsidy(0);
    setSellerDiscount(0);
    setShowAdvanced(true);
  };

  return {
    countryCode,
    setCountryCode: changeCountry,
    purchaseCostCNY,
    setPurchaseCostCNY,
    logisticsCostCNY,
    setLogisticsCostCNY,
    category,
    setCategory,
    dutyRate,
    setDutyRate,
    targetProfitRate,
    setTargetProfitRate,
    platformSubsidy,
    setPlatformSubsidy,
    sellerDiscount,
    setSellerDiscount,
    isBXP,
    setIsBXP,
    applyFixedFeeWaiver,
    setApplyFixedFeeWaiver,
    taxMode,
    setTaxMode,
    returnRate,
    setReturnRate,
    creatorCommissionRate,
    setCreatorCommissionRate,
    adSpendRate,
    setAdSpendRate,
    commissionOverride,
    setCommissionOverride,
    showAdvanced,
    setShowAdvanced,
    currentCountry,
    defaultCommissionRate,
    commissionRate,
    purchaseCostLocal,
    logisticsCostLocal,
    input,
    result,
    snapshot,
    applySnapshot,
    loadSample,
  };
}

export type CalculatorState = ReturnType<typeof useCalculatorState>;
