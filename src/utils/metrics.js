// utils/metrics.js
// Fungsi evaluasi model: akurasi, presisi, recall, f1-score untuk multi-class

export function getMetrics(trueLabels, predLabels) {
  const labels = Array.from(new Set([...trueLabels, ...predLabels]));
  const labelIdx = Object.fromEntries(labels.map((l, i) => [l, i]));
  const n = labels.length;
  const cm = Array.from({ length: n }, () => Array(n).fill(0));

  // Confusion matrix
  for (let i = 0; i < trueLabels.length; i++) {
    const t = labelIdx[trueLabels[i]];
    const p = labelIdx[predLabels[i]];
    cm[t][p]++;
  }

  // Per-class metrics
  const precision = [],
    recall = [],
    f1 = [],
    support = [];
  let totalCorrect = 0,
    total = 0;
  for (let i = 0; i < n; i++) {
    const tp = cm[i][i];
    const fp = cm.reduce((s, row, j) => (j !== i ? s + row[i] : s), 0);
    const fn = cm[i].reduce((s, v, j) => (j !== i ? s + v : s), 0);
    const sup = cm[i].reduce((a, b) => a + b, 0);
    support.push(sup);
    precision.push(tp + fp === 0 ? 0 : tp / (tp + fp));
    recall.push(tp + fn === 0 ? 0 : tp / (tp + fn));
    f1.push(
      precision[i] + recall[i] === 0
        ? 0
        : (2 * precision[i] * recall[i]) / (precision[i] + recall[i])
    );
    totalCorrect += tp;
    total += sup;
  }
  const accuracy = total === 0 ? 0 : totalCorrect / total;
  return {
    labels,
    accuracy,
    precision,
    recall,
    f1,
    support,
    confusionMatrix: cm,
  };
}

// Fungsi split dataset menjadi train/test
export function trainTestSplit(arr, testRatio = 0.2) {
  const shuffled = arr.slice().sort(() => Math.random() - 0.5);
  const testSize = Math.max(1, Math.floor(arr.length * testRatio));
  const test = shuffled.slice(0, testSize);
  const train = shuffled.slice(testSize);
  return { train, test };
}
