/**
 * 计算器共享状态
 *
 * 作用：单国 / 总计算器 / 多国对比共用同一套输入字段；
 * 打开带 ?s= 的链接时自动还原；计算结果通过 /api/calculate 异步获取。
 */
import { useMarkets } from "@/hooks/useMarkets";
import { track } from "@/lib/analytics";
import { readBootJson } from "@/lib/bootJson";
import { apiCalculate } from "@/lib/pricingApi";
import {
  getPublicDefaultCommission,
  type Category,
  type PricingResult,
  type PublicMarket,
  type TaxMode,
} from "@/lib/pricingTypes";
import { readShareStateFromLocation } from "@/lib/shareState";
import { useEffect, useMemo, useRef, useState } from "react";

export function toSafeNumber(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

const DEBOUNCE_MS = 250;

/**
 * 预渲染时算出的默认报价。
 * 分享链接的输入和当时不一样，不能拿这份旧结果来显示。
 */
function initialResult(): PricingResult | null {
  if (typeof window === "undefined") return null;
  if (readShareStateFromLocation()) return null;
  return readBootJson<PricingResult>("boot-result");
}

export function useCalculatorState(initialCountry = "TH") {
  const { markets, byCode, loading: marketsLoading, dataVersion, fxUpdatedAt } = useMarkets();

  const [countryCode, setCountryCode] = useState(initialCountry);
  const [purchaseCostCNY, setPurchaseCostCNY] = useState(20);
  const [logisticsCostCNY, setLogisticsCostCNY] = useState(5.5);
  const [category, setCategory] = useState<Category>("other");
  const [dutyRate, setDutyRate] = useState(0.3);
  const [dutyInitialized, setDutyInitialized] = useState(false);
  const [targetProfitRate, setTargetProfitRate] = useState(0.3);
  const [platformSubsidy, setPlatformSubsidy] = useState(0);
  const [buyerShipping, setBuyerShipping] = useState(0);
  const [sellerDiscount, setSellerDiscount] = useState(0);
  const [isBXP, setIsBXP] = useState(true);
  const [applyFixedFeeWaiver, setApplyFixedFeeWaiver] = useState(false);
  const [taxMode, setTaxMode] = useState<TaxMode>("crossborder");
  const [returnRate, setReturnRate] = useState(0.05);
  const [creatorCommissionRate, setCreatorCommissionRate] = useState(0);
  const [adSpendRate, setAdSpendRate] = useState(0);
  const [commissionOverride, setCommissionOverride] = useState<number | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [result, setResult] = useState<PricingResult | null>(initialResult);
  // 还没有预渲染结果时，一开始就是「正在算」，不要先画成红色失败
  const [calcLoading, setCalcLoading] = useState(() => result === null);
  const [calcError, setCalcError] = useState<string | null>(null);

  /** 用户是否亲手改过输入；为 false 时不算 calculation_completed */
  const touchedRef = useRef(false);
  /** 挂载时读一次分享参数；后续导航不再读 */
  const bootShareRef = useRef(
    typeof window !== "undefined" ? readShareStateFromLocation() : null
  );
  /** 记录上一次路由传入的国家码，只有真正切换路由国家时才重置，避免后台刷新汇率时误冲掉用户选择 */
  const prevInitialCountryRef = useRef(initialCountry);
  /** 分享还原后跳过一次佣金覆盖清空，否则刚灌进去的 commissionOverride 会被清掉 */
  const skipCommissionResetOnceRef = useRef(!!bootShareRef.current);
  /** 上次上报的售价，用来去重 */
  const lastTrackedRetailRef = useRef<number | null>(null);
  const requestSeqRef = useRef(0);
  /** 第一次计算马上发请求；之后用户连续改数字才防抖 */
  const calcSeenRef = useRef(false);

  const currentCountry: PublicMarket | undefined = byCode(countryCode) ?? markets[0];

  const markTouched = () => {
    touchedRef.current = true;
  };

  /** 静默灌入状态（分享链接 / 内部还原）；不打 load_template */
  const applySnapshotSilent = (payload: Record<string, unknown>) => {
    if (typeof payload.countryCode === "string") setCountryCode(payload.countryCode);
    if (typeof payload.purchaseCostCNY === "number") setPurchaseCostCNY(payload.purchaseCostCNY);
    if (typeof payload.logisticsCostCNY === "number") setLogisticsCostCNY(payload.logisticsCostCNY);
    if (payload.category === "electronics" || payload.category === "other") setCategory(payload.category);
    if (typeof payload.dutyRate === "number") {
      setDutyRate(payload.dutyRate);
      setDutyInitialized(true);
    }
    if (typeof payload.targetProfitRate === "number") setTargetProfitRate(payload.targetProfitRate);
    if (typeof payload.platformSubsidy === "number") setPlatformSubsidy(payload.platformSubsidy);
    // 旧分享链接和旧模板没有这个字段，恢复为默认的 0
    setBuyerShipping(
      typeof payload.buyerShipping === "number" && Number.isFinite(payload.buyerShipping)
        ? Math.max(payload.buyerShipping, 0)
        : 0
    );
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

  // markets 到位后，若还没用分享/手动设过关税，灌入政策默认
  useEffect(() => {
    if (dutyInitialized || !currentCountry) return;
    if (bootShareRef.current && typeof bootShareRef.current.dutyRate === "number") return;
    setDutyRate(currentCountry.defaultDutyRate);
    setDutyInitialized(true);
  }, [currentCountry, dutyInitialized]);

  useEffect(() => {
    // 只有单国页路由真正切换到另一个国家时，才同步国家与默认关税；
    // 后台刷新汇率更新 markets 数组时，不能把用户刚选的国家或分享链接重置回默认值。
    if (prevInitialCountryRef.current === initialCountry) return;
    prevInitialCountryRef.current = initialCountry;
    setCountryCode(initialCountry);
    const market = byCode(initialCountry);
    if (market) {
      setDutyRate(market.defaultDutyRate);
      setDutyInitialized(true);
    } else {
      setDutyInitialized(false);
    }
  }, [initialCountry]); // eslint-disable-line react-hooks/exhaustive-deps -- 仅响应路由国家切换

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

  const defaultCommissionRate = currentCountry
    ? getPublicDefaultCommission(currentCountry, category, isBXP)
    : 0;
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
    markTouched();
    setCountryCode(code);
    const market = byCode(code);
    if (market) {
      setDutyRate(market.defaultDutyRate);
      setDutyInitialized(true);
    }
    track("switch_country", { country: code });
    track("market_selected", { country: code });
  };

  const purchaseCostLocal = currentCountry
    ? purchaseCostCNY / currentCountry.exchangeRateToCNY
    : 0;
  const logisticsCostLocal = currentCountry
    ? logisticsCostCNY / currentCountry.exchangeRateToCNY
    : 0;

  const requestBody = useMemo(
    () => ({
      countryCode,
      purchaseCostCNY,
      logisticsCostCNY,
      category,
      commissionRate: commissionOverride,
      dutyRate,
      targetProfitRate,
      platformSubsidy,
      buyerShipping,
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
      purchaseCostCNY,
      logisticsCostCNY,
      category,
      commissionOverride,
      dutyRate,
      targetProfitRate,
      platformSubsidy,
      buyerShipping,
      sellerDiscount,
      isBXP,
      applyFixedFeeWaiver,
      taxMode,
      returnRate,
      creatorCommissionRate,
      adSpendRate,
    ]
  );

  const currentCountryCode = currentCountry?.code;
  const currentExchangeRate = currentCountry?.exchangeRateToCNY;

  // 防抖调用后端计算
  useEffect(() => {
    if (!currentCountryCode || marketsLoading) return;

    const seq = ++requestSeqRef.current;
    setCalcLoading(true);
    setCalcError(null);

    // 打开页面的第一次不要等 250ms。这段等待会让预渲染抓到「还没算出来」的页面。
    const delay = calcSeenRef.current ? DEBOUNCE_MS : 0;
    calcSeenRef.current = true;

    const timer = window.setTimeout(() => {
      apiCalculate(requestBody)
        .then((next) => {
          if (requestSeqRef.current !== seq) return;
          setResult(next);
          setCalcLoading(false);
        })
        .catch((err: unknown) => {
          if (requestSeqRef.current !== seq) return;
          setResult(null);
          setCalcLoading(false);
          setCalcError(err instanceof Error ? err.message : "calculate failed");
        });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [requestBody, currentCountryCode, currentExchangeRate, marketsLoading]);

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
    buyerShipping,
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
    if (currentCountry) setDutyRate(currentCountry.defaultDutyRate);
    setTargetProfitRate(0.3);
    setReturnRate(0.05);
    setCreatorCommissionRate(0.08);
    setAdSpendRate(0.1);
    setPlatformSubsidy(0);
    setBuyerShipping(0);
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
    buyerShipping,
    setBuyerShipping: touch(setBuyerShipping),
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
    markets,
    marketsLoading,
    dataVersion,
    fxUpdatedAt,
    defaultCommissionRate,
    commissionRate,
    purchaseCostLocal,
    logisticsCostLocal,
    result,
    calcLoading,
    calcError,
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
