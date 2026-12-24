import test from "node:test";
import assert from "node:assert/strict";
import { rankSources, runCommunityAgent } from "../agent.js";
import { sampleConcern, concernExamples } from "../community.js";
import { opportunities, sources } from "../data.js";

test("sample concerns produce cited, actionable briefs", () => {
  for (const input of [sampleConcern, ...concernExamples]) {
    const result = runCommunityAgent(input);
    assert.equal(result.needsClarification, false);
    assert.ok(result.matches.length > 0);
    assert.ok(opportunities.some((path) => path.id === result.brief.opportunityId));
    assert.ok(result.brief.nextStep.length > 0);
    assert.ok(result.brief.sourceIds.length > 0);
    assert.ok(result.brief.sourceIds.every((id) => sources.some((source) => source.id === id)));
  }
});

test("unrelated and very short concerns stop without inventing evidence", () => {
  for (const concern of ["The bus route has been cancelled and commuters need transport.", "hot", ""]) {
    const result = runCommunityAgent({ concern });
    assert.equal(result.needsClarification, false);
    assert.deepEqual(result.matches, []);
    assert.deepEqual(result.sources, []);
    assert.equal(result.brief.opportunityId, null);
  }
});

test("ambiguous concerns can ask a question and use the answer", () => {
  const concern = "We have a heat map and asthma data by ZIP code. Can we combine them to decide where to plant trees first? My grandmother in a seniors' building in Vanier keeps her blinds closed but her unit is still stifling.";
  const first = runCommunityAgent({ concern });
  assert.equal(first.needsClarification, true);
  assert.ok(first.choices.length >= 2);
  const next = runCommunityAgent({ concern, settingAnswer: first.choices[0] });
  assert.equal(next.needsClarification, false);
  assert.ok(next.tools.some((step) => step.name === "Re-classify with the answer"));
});

test("source ranking respects the requested limit", () => {
  assert.ok(rankSources("heat trees", ["canopy-index"], 2).length <= 2);
  assert.deepEqual(rankSources("heat trees", [], 0), []);
});
