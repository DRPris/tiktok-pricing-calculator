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
