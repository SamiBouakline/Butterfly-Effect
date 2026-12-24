/** Calculate classification metrics from a true-label × predicted-label matrix. */
export function classificationMetrics(confusion) {
  const labels = Object.keys(confusion);
  const perClass = {};
  let total = 0;
  let correct = 0;
  for (const label of labels) {
    const row = confusion[label];
    const support = labels.reduce((sum, guess) => sum + (row[guess] ?? 0), 0);
    const predicted = labels.reduce((sum, actual) => sum + (confusion[actual][label] ?? 0), 0);
    const hits = row[label] ?? 0;
    const precision = predicted ? hits / predicted : 0;
    const recall = support ? hits / support : 0;
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
    perClass[label] = { support, predicted, precision, recall, f1 };
    total += support;
    correct += hits;
  }
  const macro = (metric) => labels.length
    ? labels.reduce((sum, label) => sum + perClass[label][metric], 0) / labels.length
    : 0;
  return { total, correct, accuracy: total ? correct / total : 0, macroPrecision: macro("precision"),
    macroRecall: macro("recall"), macroF1: macro("f1"), perClass };
}
