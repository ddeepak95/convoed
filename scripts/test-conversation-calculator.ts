import assert from "node:assert/strict";
import { test } from "node:test";
import { calculatorInputs, calculatorUrl, defaultInputs, estimateConversations } from "../src/lib/conversationEstimate";

test("shared calculator links restore all values and preserve unrelated parameters and fragments", () => {
  const base = "https://example.org/tools/conversation-calculator?source=email&students=20#estimate";
  const inputs = { students: "90", conversations: "7", turns: "12" };
  const link = calculatorUrl(base, inputs);
  assert.equal(link, "https://example.org/tools/conversation-calculator?source=email&students=90&conversations=7&exchanges=12#estimate");
  assert.deepEqual(calculatorInputs(new URL(link).searchParams), inputs);
  assert.equal(calculatorUrl(link, { ...inputs, students: "" }), link);
});

test("missing and invalid parameters use defaults", () => {
  assert.deepEqual(calculatorInputs(new URLSearchParams()), defaultInputs);
  assert.deepEqual(calculatorInputs(new URLSearchParams("students=75&conversations=0&exchanges=1.5")),
    { ...defaultInputs, students: "75" });
  assert.deepEqual(calculatorInputs(new URLSearchParams("students=9007199254740991")), defaultInputs);
});

function calculate(changes: Partial<typeof defaultInputs> = {}) {
  const result = estimateConversations({ ...defaultInputs, ...changes });
  assert.ok(result);
  return result;
}

test("a class estimate includes shared preparation and optional actions once", () => {
  const result = calculate();
  assert.equal(result.count, 300);
  assert.equal(result.preparation, 20.52);
  assert.equal(result.interactions, 1269);
  assert.deepEqual(result.estimates.map(m => [m.credits, m.price, m.perStudent, m.average]), [
    [19290, "$27.56", "$0.46", 64.3],
    [31290, "$44.70", "$0.75", 104.3],
    [37290, "$53.27", "$0.89", 124.3],
  ]);
});

test("purchases round up to whole 7,000-credit packs at $10 each", () => {
  assert.deepEqual(calculate().estimates.map(m => [m.purchaseCredits, m.purchasePrice]), [
    [21000, "$30.00"], [35000, "$50.00"], [42000, "$60.00"],
  ]);
  const small = calculate({ students: "1", conversations: "1" }).estimates[0];
  assert.equal(small.purchaseCredits, 7000);
  assert.equal(small.purchasePrice, "$10.00");
});

test("students share a template and activity drafts, turns affect only dialogue", () => {
  const baseline = calculate();
  const larger = calculate({ students: "120" });
  assert.equal(larger.preparation, baseline.preparation);
  assert.equal(larger.interactions, 2 * baseline.interactions);
  assert.equal(calculate({ conversations: "1" }).preparation, 6.84);
  const longer = calculate({ turns: "20" });
  assert.equal(longer.interactions, baseline.interactions);
  assert.equal(longer.estimates[0].credits - baseline.estimates[0].credits, 18000);
});

test("invalid inputs hide the estimate and defaults restore it", () => {
  for (const value of ["", "0", "-1", "1.2", "NaN", "1e30"]) {
    assert.equal(estimateConversations({ ...defaultInputs, turns: value }), null);
  }
  assert.equal(calculate(defaultInputs).count, 300);
});
