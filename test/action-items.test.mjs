import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTopPriorityActionItems } from "../utils/actionItems.js";

test("empty input produces no invented action items", () => {
  assert.deepEqual(buildTopPriorityActionItems(), []);
  assert.deepEqual(buildTopPriorityActionItems({ improvements: null }), []);
});

test("collection limitation is reported as a boundary, not a candidate defect", () => {
  const items = buildTopPriorityActionItems({
    portfolioStatus: "unavailable",
    portfolioData: { url: "https://example.com", errorReason: "timeout" },
  });
  assert.equal(items.length, 1);
  assert.equal(items[0].isUnavailable, true);
  assert.match(items[0].action, /example\.com/);
  assert.match(items[0].why, /not a candidate defect/);
});

test("overlapping improvements and red flags are deduplicated", () => {
  const items = buildTopPriorityActionItems({
    improvements: [
      { action: "Add project descriptions to pinned repositories", priority: 2 },
    ],
    recruiterDecision: {
      redFlags: [
        {
          title: "Add project descriptions to pinned repositories",
          evidence: "Pinned repos have empty descriptions",
        },
      ],
    },
  });
  assert.equal(items.length, 1);
  // Existing item is enriched with recruiter evidence instead of duplicated
  assert.equal(items[0].evidence, "Pinned repos have empty descriptions");
});

test("red-flag items never invent score gains or effort estimates", () => {
  const items = buildTopPriorityActionItems({
    recruiterDecision: {
      redFlags: [{ title: "No live demo links anywhere", risk: "Recruiters cannot verify work" }],
    },
  });
  assert.equal(items.length, 1);
  assert.equal(items[0].impactLabel, "Critical Hiring Risk");
  assert.equal("points" in items[0], false);
  assert.equal("difficulty" in items[0], false);
  assert.equal("timeMinutes" in items[0], false);
});

test("items are sorted by priority, missing priority last", () => {
  const items = buildTopPriorityActionItems({
    improvements: [
      { action: "Polish the readme badges section", priority: 3 },
      { action: "Fix broken portfolio navigation links", priority: 1 },
      { action: "Write a short professional summary" },
    ],
  });
  assert.deepEqual(
    items.map((i) => i.priority ?? 4),
    [1, 3, 4]
  );
});
