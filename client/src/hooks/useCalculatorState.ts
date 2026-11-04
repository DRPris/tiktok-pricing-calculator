/**
 * 计算器共享状态
 *
 * 作用：单国 / 总计算器 / 多国对比共用同一套输入字段；
 * 打开带 ?s= 的链接时自动还原；用户改过数字后才上报 calculation_completed。
 */
import { track } from "@/lib/analytics";
import {
  COUNTRIES,
  getDefaultCommissionRate,
  getDefaultDutyRate,
  type Category,
} from "@/lib/countryConfig";
import { calculatePricing, type TaxMode } from "@/lib/pricing";
import { readShareStateFromLocation } from "@/lib/shareState";
import { useEffect, useMemo, useRef, useState } from "react";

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

  /** 用户是否亲手改过输入；为 false 时不算 calculation_completed */
  const touchedRef = useRef(false);
  /** 挂载时读一次分享参数；后续导航不再读 */
  const bootShareRef = useRef(
    typeof window !== "undefined" ? readShareStateFromLocation() : null
  );
  /** 有分享参数时，跳过「第一次」按路由强制改国家，避免冲掉还原结果 */
  const skipCountrySyncOnceRef = useRef(!!bootShareRef.current);
  /** 分享还原后跳过一次佣金覆盖清空，否则刚灌进去的 commissionOverride 会被清掉 */
  const skipCommissionResetOnceRef = useRef(!!bootShareRef.current);
  /** 上次上报的售价，用来去重 */
  const lastTrackedRetailRef = useRef<number | null>(null);

  const markTouched = () => {
    touchedRef.current = true;
  };

  /** 静默灌入状态（分享链接 / 内部还原）；不打 load_template */
  const applySnapshotSilent = (payload: Record<string, unknown>) => {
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

  useEffect(() => {
    // 单国页路由切换国家：同步国家 + 政策默认关税
    if (skipCountrySyncOnceRef.current) {
      skipCountrySyncOnceRef.current = false;
      return;
    }
    setCountryCode(initialCountry);
    setDutyRate(getDefaultDutyRate(COUNTRIES[initialCountry]));
  }, [initialCountry]);

  // 打开页面时灌入分享状态，只执行一次
  useEffect(() => {
    const shared = bootShareRef.current;
    if (!shared) return;
    bootShareRef.current = null;
    applySnapshotSilent(shared);
    track("share_link_opened", {
      country: typeof shared.countryCode === "string" ? shared.countryCode : undefined,
    });
  }, []);

  const currentCountry = COUNTRIES[countryCode];
  const defaultCommissionRate = getDefaultCommissionRate(currentCountry, category, isBXP);
  const commissionRate = commissionOverride ?? defaultCommissionRate;

  useEffect(() => {
    if (skipCommissionResetOnceRef.current) {
      skipCommissionResetOnceRef.current = false;
      return;
    }
    setCommissionOverride(null);
  }, [countryCode, category, isBXP]);

  /** 用户手动切国家时，关税重置为该国政策默认（模板加载走 applySnapshot，不走这里） */
  const changeCountry = (code: string) => {
    if (!COUNTRIES[code]) return;
    markTouched();
    setCountryCode(code);
    setDutyRate(getDefaultDutyRate(COUNTRIES[code]));
    track("switch_country", { country: code });
    track("market_selected", { country: code });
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

  // 用户改过输入、且算出了新售价 → 记一次完成计算
  useEffect(() => {
    if (!touchedRef.current || !result) return;
    const retail = Math.round(result.retailPrice * 100) / 100;
    if (lastTrackedRetailRef.current === retail) return;
    lastTrackedRetailRef.current = retail;
    track("calculation_completed", {
      country: countryCode,
      retail_price: retail,
      profit_rate: Math.round(result.returnLoss.adjustedProfitRate * 1000) / 1000,
      return_rate: returnRate,
    });
  }, [result, countryCode, returnRate]);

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

  const loadSample = () => {
    markTouched();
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
    track("sample_data_used", { country: countryCode });
  };

  /** 包一层 setter：第一次改动记 input_started，之后都算 touched */
  const touch =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      if (!touchedRef.current) {
        track("input_started", { country: countryCode });
      }
      markTouched();
      setter(value);
    };

  return {
    countryCode,
    setCountryCode: changeCountry,
    purchaseCostCNY,
    setPurchaseCostCNY: touch(setPurchaseCostCNY),
    logisticsCostCNY,
    setLogisticsCostCNY: touch(setLogisticsCostCNY),
    category,
    setCategory: touch(setCategory),
    dutyRate,
    setDutyRate: touch(setDutyRate),
    targetProfitRate,
    setTargetProfitRate: touch(setTargetProfitRate),
    platformSubsidy,
    setPlatformSubsidy: touch(setPlatformSubsidy),
    sellerDiscount,
    setSellerDiscount: touch(setSellerDiscount),
    isBXP,
    setIsBXP: touch(setIsBXP),
    applyFixedFeeWaiver,
    setApplyFixedFeeWaiver: touch(setApplyFixedFeeWaiver),
    taxMode,
    setTaxMode: touch(setTaxMode),
    returnRate,
    setReturnRate: touch(setReturnRate),
    creatorCommissionRate,
    setCreatorCommissionRate: touch(setCreatorCommissionRate),
    adSpendRate,
    setAdSpendRate: touch(setAdSpendRate),
    commissionOverride,
    setCommissionOverride: touch(setCommissionOverride),
    showAdvanced,
    setShowAdvanced: (open: boolean | ((prev: boolean) => boolean)) => {
      setShowAdvanced((prev) => {
        const next = typeof open === "function" ? open(prev) : open;
        if (next && !prev) track("advanced_settings_opened", { country: countryCode });
        return next;
      });
    },
    currentCountry,
    defaultCommissionRate,
    commissionRate,
    purchaseCostLocal,
    logisticsCostLocal,
    input,
    result,
    snapshot,
    applySnapshot: (payload: Record<string, unknown>) => {
      markTouched();
      applySnapshotSilent(payload);
      track("load_template", { country: typeof payload.countryCode === "string" ? payload.countryCode : countryCode });
    },
    loadSample,
  };
}

export type CalculatorState = ReturnType<typeof useCalculatorState>;
