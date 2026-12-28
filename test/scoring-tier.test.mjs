import { test } from "node:test";
import assert from "node:assert/strict";
import { getScoringTier } from "../services/scoringService.js";

test("tier boundaries map to the documented labels", () => {
  const cases = [
    [100, "Exceptional Candidate"],
    [93, "Exceptional Candidate"],
    [92, "Interview Ready"],
    [85, "Interview Ready"],
    [84, "Hiring Ready"],
    [75, "Hiring Ready"],
    [74, "Strong Potential"],
    [60, "Strong Potential"],
    [59, "Needs Improvement"],
    [45, "Needs Improvement"],
    [44, "Major Gaps"],
    [0, "Major Gaps"],
  ];
  for (const [score, label] of cases) {
    assert.equal(getScoringTier(score).label, label, `score ${score}`);
  }
});

test("non-finite or non-numeric scores are provisional, never a real tier", () => {
  for (const bad of [undefined, null, NaN, Infinity, -Infinity, "90", {}]) {
    const tier = getScoringTier(bad);
    assert.equal(tier.label, "Provisional Evaluation");
    assert.equal(tier.badge, "info");
  }
});

test("every tier carries a badge and a colour for the UI", () => {
  for (const score of [95, 88, 80, 65, 50, 10]) {
    const tier = getScoringTier(score);
    assert.ok(["pass", "info", "warn"].includes(tier.badge));
    assert.ok(typeof tier.color === "string" && tier.color.length > 0);
  }
});
