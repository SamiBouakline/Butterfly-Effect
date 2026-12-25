import { evaluate } from "../model.js";

const result = evaluate();
if (process.argv.includes("--json")) {
  console.log(JSON.stringify(result, null, 2));
} else {
  const percent = (n) => `${(n * 100).toFixed(1)}%`;
  console.log(`Leave-one-out accuracy: ${percent(result.accuracy)} (${result.correct}/${result.total})`);
  console.log(`Macro F1: ${percent(result.metrics.macroF1)}`);
  console.table(Object.fromEntries(Object.entries(result.metrics.perClass).map(([label, m]) => [
    label, { support: m.support, precision: percent(m.precision), recall: percent(m.recall), F1: percent(m.f1) }
  ])));
  console.log("Evaluation uses fictional, hand-labeled examples. Validate on independent local data before drawing conclusions.");
}
