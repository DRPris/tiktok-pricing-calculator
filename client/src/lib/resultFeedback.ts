/**
 * 计算结果反馈
 *
 * 作用：
 * 把一堆费用数字收成一句人话。
 * 正推时，扣完退货的利润率会刚好等于目标，所以不重复那句「还剩 30%」。
 * 改说三件有用的事：退货有没有把售价顶高、费用占售价是否过重、广告低于多少会亏。
 * 倒推页没有目标利润，这时才直接判断这个售价赚不赚。
 *
 * 参数示例：
 * buildResultReadout(result, 0.3)
 * - result：calculatePricing 或 evaluatePricing 的返回值
 * - targetProfitRate：用户填的目标成本利润率。倒推页没有目标，传 0
 *
 * 返回值：
 * 语气（能站住 / 偏薄 / 会亏）、对应文案 key、以及填进句子里的数字。
 *
 * 使用方法：
 * 结果组件拿到 readout 后，用 fill(t(readout.bodyKey), readout.vars) 拼句子。
 *
 * 为什么不直接在页面里写 if：
 * 总计算器、单国页、倒推页都要同一套判断。写在这里，三处不会各说各的。
 */
import type { PricingResult } from "./pricingTypes";
import type { MsgKey } from "./messages";

export type FeedbackTone = "good" | "thin" | "loss";

export interface ResultReadout {
  tone: FeedbackTone;
  /** 短标题，例如「这个价能站住」 */
  titleKey: MsgKey;
  /** 第一句结论 */
  bodyKey: MsgKey;
  /** 售价构成、保本广告回报、固定费提醒。结论已经说过的不再重复 */
  noteKeys: MsgKey[];
  vars: Record<string, string>;
}

/** 把「售价是按目标 {target}% …」里的 {target} 换成数字。缺的占位符留空，避免页面出现 undefined。 */
export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? "");
}

/** 30 显示成 30，22.3 保留一位。句子里少一个无意义的 .0。 */
function pct(ratio: number): string {
  const rounded = Math.round(ratio * 1000) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function buildResultReadout(result: PricingResult, targetProfitRate: number): ResultReadout {
  const retail = result.retailPrice > 0 ? result.retailPrice : 1;
  const margin = result.returnLoss.adjustedProfitRate;
  const preMargin = result.revenue.profitRate;
  const target = Number.isFinite(targetProfitRate) ? targetProfitRate : 0;
  const returnRate = result.returnLoss.returnRate;
  const hasReturn = returnRate > 0;
  const feeShare = result.platformFees.totalFees / retail;

  // 正推时，算出来的价已经让「扣完退货的利润率」等于目标。
  // 所以不能再说「还剩多少」——那句永远等于用户刚填的数字，没有新信息。
  // 值得说的是：退货把退货前的利润要求顶高了多少，以及费用占售价是否过重。
  // 倒推页没有目标（传入 0），这时才直接判断这个售价赚不赚。
  let tone: FeedbackTone = "good";
  let titleKey: MsgKey = "feedback.goodTitle";
  let bodyKey: MsgKey = "feedback.holdsPlain";

  if (target > 0) {
    const inflated = hasReturn && preMargin - target >= 0.2;
    const feeHeavy = feeShare >= 0.4;
    const lowTarget = target < 0.1;
    if (inflated) {
      tone = "thin";
      titleKey = "feedback.inflatedTitle";
      bodyKey = "feedback.inflated";
    } else if (feeHeavy) {
      tone = "thin";
      titleKey = "feedback.feeTitle";
      bodyKey = "feedback.feeHeavy";
    } else if (lowTarget) {
      tone = "thin";
      titleKey = "feedback.thinTitle";
      bodyKey = "feedback.lowTarget";
    } else {
      bodyKey = hasReturn ? "feedback.holds" : "feedback.holdsPlain";
    }
  } else if (result.returnLoss.adjustedProfit <= 0) {
    tone = "loss";
    titleKey = "feedback.lossTitle";
    bodyKey = "feedback.loss";
  } else if (margin < 0.15) {
    tone = "thin";
    titleKey = "feedback.thinTitle";
    bodyKey = hasReturn ? "feedback.pricedThin" : "feedback.pricedPlain";
  } else {
    bodyKey = hasReturn ? "feedback.priced" : "feedback.pricedPlain";
  }

  const fixed = result.platformFees.fixedFees.reduce((sum, fee) => sum + fee.amount, 0);
  const fixedShare = fixed / retail;
  const roas = result.breakEvenRoas;
  const showRoas = Number.isFinite(roas) && roas > 0 && roas < 1000;
  const noteKeys: MsgKey[] = ["feedback.split"];
  if (showRoas) noteKeys.push("feedback.roas");
  if (fixedShare >= 0.08) noteKeys.push("feedback.fixed");
  // 结论已经在说「费用占比高」时，下面不再重复同一句
  if (feeShare >= 0.4 && bodyKey !== "feedback.feeHeavy") noteKeys.push("feedback.feeLine");

  return {
    tone,
    titleKey,
    bodyKey,
    noteKeys,
    vars: {
      target: pct(target),
      returns: pct(returnRate),
      margin: pct(margin),
      pre: pct(preMargin),
      cost: pct(result.costs.totalCost / retail),
      fees: pct(result.platformFees.totalFees / retail),
      tax: pct(result.taxes.totalTax / retail),
      fixed: pct(fixedShare),
      roas: showRoas ? roas.toFixed(1) : "",
    },
  };
}
