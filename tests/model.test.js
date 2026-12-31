import test from "node:test";
import assert from "node:assert/strict";
import { classificationMetrics } from "../evaluation.js";
import { evaluate, model, predict, tokenize, train } from "../model.js";
import { LABELS, trainingData } from "../training-data.js";
import { opportunities, sources } from "../data.js";

test("tokenization handles case, punctuation and word pairs", () => {
  assert.deepEqual(tokenize("Hot, streets!"), ["hot", "street", "hot_street"]);
});

test("training rejects malformed data and invalid smoothing parameters", () => {
  assert.throws(() => train([]), /at least one labelled example/i);
  assert.throws(() => train([[LABELS[0], "trees"]], { alpha: 0 }), /positive finite/i);
  assert.throws(() => train([["unknown-label", "trees"]]), /unsupported training label/i);
  assert.throws(() => train([[LABELS[0], "the and of"]]), /useful token/i);
  assert.throws(() => train([[LABELS[0], ""]]), /non-empty string/i);
});

test("predictions are normalized and expose recognized words", () => {
  const result = predict(model, "Older residents cannot afford air conditioning in their hot apartments");
  assert.equal(result.label, "senior-cool-bundles");
  assert.ok(Math.abs(Object.values(result.probabilities).reduce((a, b) => a + b, 0) - 1) < 1e-10);
  assert.ok(result.knownWords > 0);
  assert.equal(predict(model, "xyzzyplugh").knownWords, 0);
});

test("training labels and evidence references are consistent", () => {
  const pathIds = new Set(opportunities.map((path) => path.id));
  const sourceIds = new Set(sources.map((source) => source.id));
  assert.equal(pathIds.size, opportunities.length);
  assert.equal(sourceIds.size, sources.length);
  for (const [label, text] of trainingData) {
    assert.ok(LABELS.includes(label));
    assert.ok(label === "out-of-scope" || pathIds.has(label));
    assert.ok(text.length > 0);
  }
  for (const path of opportunities) {
    for (const node of path.path) {
      for (const id of node.sources ?? []) assert.ok(sourceIds.has(id), `${path.id}: unknown source ${id}`);
    }
  }
});

test("classification metrics account for false positives and missing predictions", () => {
  const metrics = classificationMetrics({ a: { a: 3, b: 1 }, b: { a: 2, b: 4 } });
  assert.equal(metrics.total, 10);
  assert.equal(metrics.accuracy, 0.7);
  assert.equal(metrics.perClass.a.precision, 3 / 5);
  assert.equal(metrics.perClass.a.recall, 3 / 4);
  assert.ok(metrics.macroF1 > 0 && metrics.macroF1 < 1);
  assert.equal(classificationMetrics({}).macroF1, 0);
});

test("leave-one-out evaluation reports every example and class", () => {
  const result = evaluate();
  assert.equal(result.total, trainingData.length);
  assert.equal(result.metrics.total, result.total);
  assert.equal(result.metrics.correct, result.correct);
  assert.ok(result.accuracy > 0 && result.accuracy <= 1);
  assert.equal(evaluate([]).accuracy, 0);
});
