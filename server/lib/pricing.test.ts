import assert from "node:assert/strict";
import { test } from "node:test";
import { COUNTRY_LIST } from "./countryConfig";
import { buildPricingInput, handleBatch, handleCalculate, type CalculateBody } from "./apiHandlers";
import { analyzeRoi, calculatePricing, evaluatePricing } from "./pricing";

const request: CalculateBody = {
  countryCode: "TH",
  purchaseCostCNY: 20,
  logisticsCostCNY: 5.5,
  category: "other",
  targetProfitRate: 0.3,
  creatorCommissionRate: 0.08,
  isBXP: true,
};

function near(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) <= 1e-8 * Math.max(1, Math.abs(expected)), `${actual} != ${expected}`);
}

for (const country of COUNTRY_LIST) {
  for (const returnRate of [0, 0.05, 0.2]) {
    test(`${country.code}: returns ${returnRate}, pricing round-trip and ad break-even`, () => {
      const input = buildPricingInput({ ...request, countryCode: country.code, returnRate, adSpendRate: 0.15 });
      assert.ok(!("error" in input));
      const priced = calculatePricing(input);
      assert.ok(priced);
      near(priced.returnLoss.adjustedProfitRate, 0.3);

      const evaluated = evaluatePricing({ ...input, retailPrice: priced.retailPrice });
      assert.ok(evaluated);
      near(evaluated.returnLoss.adjustedProfit, priced.returnLoss.adjustedProfit);

      const roi = analyzeRoi({ ...input, retailPrice: priced.retailPrice });
      assert.ok(roi?.withAds);
      // Ad spend must be fully incurred, irrespective of the return rate.
      near(roi.base.returnLoss.adjustedProfit - roi.withAds.returnLoss.adjustedProfit, priced.platformFees.adSpend);
      near(roi.base.returnLoss.returnCost, roi.withAds.returnLoss.returnCost);
      near(roi.breakEvenRoas, priced.breakEvenRoas);
      near(roi.breakEvenRoas, priced.retailPrice / roi.maxAdBudget);

      for (const multiplier of [0.9, 1, 1.1]) {
        const atBudget = evaluatePricing({
          ...input,
          retailPrice: priced.retailPrice,
          adSpendRate: roi.maxAdBudget * multiplier / priced.retailPrice,
        });
        assert.ok(atBudget);
        near(atBudget.returnLoss.adjustedProfit, roi.maxAdBudget * (1 - multiplier));
      }
    });
  }
}

test("batch and single-item pricing return the same after-return target profit", () => {
  const items = COUNTRY_LIST.map((country) => ({ ...request, countryCode: country.code, returnRate: 0.05 }));
  const batch = handleBatch(items);
  assert.ok("results" in batch);
  for (const [index, row] of batch.results.entries()) {
    assert.ok(row.ok);
    const single = handleCalculate(items[index]);
    assert.ok(single && !("error" in single));
    near(row.result.returnLoss.adjustedProfit, single.returnLoss.adjustedProfit);
    near(row.result.returnLoss.adjustedProfitRate, 0.3);
    assert.ok(row.result.revenue.actualProfit > row.result.returnLoss.adjustedProfit);
  }
});

test("loss-making and fully returned orders have no available ad budget", () => {
  const input = buildPricingInput({ ...request, returnRate: 1 });
  assert.ok(!("error" in input));
  const roi = analyzeRoi({ ...input, retailPrice: 600 });
  assert.ok(roi);
  assert.equal(roi.maxAdBudget, 0);
  assert.equal(roi.breakEvenRoas, Infinity);
  assert.ok(roi.base.returnLoss.adjustedProfit < 0);
  assert.equal(calculatePricing(input), null);
});

test("transaction fees include platform subsidies and buyer-paid shipping", () => {
  const rates: Record<string, number> = { TH: 0.0321, VN: 0.06, PH: 0.0224, MY: 0.0378, SG: 0.0327, ID: 0 };
  for (const [countryCode, rate] of Object.entries(rates)) {
    const input = buildPricingInput({
      ...request, countryCode, platformSubsidy: 50, sellerDiscount: 50, buyerShipping: 60,
    });
    assert.ok(!("error" in input));
    const result = evaluatePricing({ ...input, retailPrice: 1000 });
    assert.ok(result);
    near(result.platformFees.transaction, (950 + 60) * rate);

    // 负数运费按 0 处理，未填写时保持默认 0
    const negative = buildPricingInput({ ...request, countryCode, buyerShipping: -10 });
    assert.ok(!("error" in negative));
    near(negative.buyerShipping ?? 0, 0);
  }
});

test("Singapore electronics commission and BXP fees follow category rules", () => {
  for (const isBXP of [false, true]) {
    const input = buildPricingInput({ ...request, countryCode: "SG", category: "electronics", isBXP });
    assert.ok(!("error" in input));
    const high = evaluatePricing({ ...input, retailPrice: 1000 });
    const low = evaluatePricing({ ...input, retailPrice: 100 });
    assert.ok(high && low);
    near(high.platformFees.commission, 50);
    near(low.platformFees.commission, 100 * (isBXP ? 0.0872 : 0.1199));
    if (isBXP) {
      near(low.platformFees.percentFees[0].amount, 3.27);
      near(high.platformFees.percentFees[0].amount, 30);
    }
    const priced = calculatePricing({ ...input, purchaseCost: 800 });
    assert.ok(priced);
    near(priced.platformFees.commission, 50);
    near(priced.returnLoss.adjustedProfitRate, 0.3);
  }
  const other = buildPricingInput({ ...request, countryCode: "SG", category: "other", isBXP: true });
  assert.ok(!("error" in other));
  const result = evaluatePricing({ ...other, retailPrice: 1000 });
  assert.ok(result);
  near(result.platformFees.commission, 87.2);
  near(result.platformFees.percentFees[0].amount, 30);
});

test("Indonesia default commissions use the published category rates", () => {
  for (const [category, expected] of [["electronics", 0.10], ["other", 0.0925]] as const) {
    const input = buildPricingInput({ ...request, countryCode: "ID", category });
    assert.ok(!("error" in input));
    near(input.commissionRate, expected);
  }
});
