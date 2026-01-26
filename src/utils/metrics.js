/**
 * Membagi dataset menjadi data training dan testing secara acak.
 * @param {Array} arr - Dataset
 * @param {number} testRatio - Rasio data test (default 0.2)
 * @returns {{train: Array, test: Array}}
 */
export function trainTestSplit(arr, testRatio = 0.2) {
  const shuffled = arr.slice().sort(() => Math.random() - 0.5);
  const testSize = Math.max(1, Math.floor(arr.length * testRatio));
  const test = shuffled.slice(0, testSize);
  const train = shuffled.slice(testSize);
  return { train, test };
}
// ================================

/**
 * Dataset sudah memiliki label status gizi berdasarkan standar WHO.
 * Perhitungan Z-score tidak dilakukan secara eksplisit.
 * Model mempelajari pola dari data yang sudah diklasifikasikan berdasarkan Z-score (implisit).
 */

/**
 * Menghitung confusion matrix multiclass, precision, recall, F1-score, macro & weighted average.
 * @param {Array} trueLabels - Array label sebenarnya
 * @param {Array} predLabels - Array label prediksi
 * @returns {Object} - Semua metrik evaluasi
 */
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
        : (2 * precision[i] * recall[i]) / (precision[i] + recall[i]),
    );
    totalCorrect += tp;
    total += sup;
  }
  const accuracy = total === 0 ? 0 : totalCorrect / total;

  // Macro average
  const macro = {
    precision: precision.reduce((a, b) => a + b, 0) / n,
    recall: recall.reduce((a, b) => a + b, 0) / n,
    f1: f1.reduce((a, b) => a + b, 0) / n,
  };
  // Weighted average
  const weighted = {
    precision: precision.reduce((a, b, i) => a + b * support[i], 0) / total,
    recall: recall.reduce((a, b, i) => a + b * support[i], 0) / total,
    f1: f1.reduce((a, b, i) => a + b * support[i], 0) / total,
  };

  return {
    labels,
    accuracy,
    precision,
    recall,
    f1,
    support,
    confusionMatrix: cm,
    macro,
    weighted,
  };
}

/**
 * Menampilkan confusion matrix dan metrik evaluasi ke console secara rapi.
 * @param {Object} metrics - Hasil dari getMetrics
 */
export function printEvaluation(metrics) {
  const {
    labels,
    accuracy,
    precision,
    recall,
    f1,
    support,
    confusionMatrix,
    macro,
    weighted,
  } = metrics;
  console.log("\n=== CONFUSION MATRIX ===");
  let header =
    "| ".padEnd(12) + labels.map((l) => String(l).padEnd(12)).join("") + "|";
  console.log(header);
  for (let i = 0; i < labels.length; i++) {
    let row =
      String(labels[i]).padEnd(12) +
      confusionMatrix[i].map((v) => String(v).padEnd(12)).join("");
    console.log("| " + row + "|");
  }
  console.log("\n=== PER-CLASS METRICS ===");
  console.log(
    "Label".padEnd(16),
    "Precision".padEnd(10),
    "Recall".padEnd(10),
    "F1-score".padEnd(10),
    "Support",
  );
  for (let i = 0; i < labels.length; i++) {
    console.log(
      String(labels[i]).padEnd(16),
      (precision[i] * 100).toFixed(1).padEnd(10),
      (recall[i] * 100).toFixed(1).padEnd(10),
      (f1[i] * 100).toFixed(1).padEnd(10),
      String(support[i]),
    );
  }
  console.log("\nAkurasi: ", (accuracy * 100).toFixed(2) + "%");
  console.log(
    "Macro avg:",
    "Precision",
    (macro.precision * 100).toFixed(1),
    "Recall",
    (macro.recall * 100).toFixed(1),
    "F1",
    (macro.f1 * 100).toFixed(1),
  );
  console.log(
    "Weighted avg:",
    "Precision",
    (weighted.precision * 100).toFixed(1),
    "Recall",
    (weighted.recall * 100).toFixed(1),
    "F1",
    (weighted.f1 * 100).toFixed(1),
  );
}

/**
 * Melakukan eksperimen beberapa nilai K pada KNN dan mengembalikan hasil akurasi tiap K.
 * @param {Array} dataset - Data berlabel
 * @param {Function} knnFunc - Fungsi KNN (misal: runKNN)
 * @param {Array} kList - Daftar nilai K yang diuji
 * @param {number} [testRatio=0.2] - Rasio data test
 * @returns {Array} - Array of {k, accuracy}
 */
export function knnKExperiment(
  dataset,
  knnFunc,
  kList = [3, 5, 7, 9, 11],
  testRatio = 0.2,
) {
  // Pastikan normalisasi data dilakukan di dalam knnFunc
  // Scaling WAJIB karena KNN berbasis jarak
  //
  // === KOMENTAR Z-SCORE ===
  // Dataset sudah memiliki label status gizi berdasarkan standar WHO
  // Perhitungan Z-score tidak dilakukan secara eksplisit
  // Model mempelajari pola dari data yang sudah diklasifikasikan berdasarkan Z-score (implisit)

  // Split train/test
  const shuffled = dataset.slice().sort(() => Math.random() - 0.5);
  const testSize = Math.max(1, Math.floor(dataset.length * testRatio));
  const test = shuffled.slice(0, testSize);
  const train = shuffled.slice(testSize);

  const results = [];
  for (const k of kList) {
    let correct = 0;
    for (const row of test) {
      const { label } = knnFunc(row, train, k);
      if (label === row.label) correct++;
    }
    const acc = test.length === 0 ? 0 : correct / test.length;
    results.push({ k, accuracy: acc });
  }
  return results;
}

/**
 * Menampilkan hasil eksperimen KNN (Akurasi vs Nilai K) ke console.
 * @param {Array} results - Array hasil dari knnKExperiment
 */
export function printKExperiment(results) {
  console.log("\n=== KNN HYPERPARAMETER EXPERIMENT ===");
  console.log("K\tAkurasi (%)");
  results.forEach(({ k, accuracy }) => {
    console.log(`${k}\t${(accuracy * 100).toFixed(2)}`);
  });
}

// ================================
// KETERBATASAN MODEL
// ================================
/**
 * === KETERBATASAN MODEL ===
 * - KNN sensitif terhadap nilai K
 * - Z-score tidak dihitung secara langsung
 * - Performa bergantung pada distribusi data
 * - Model belum diuji menggunakan data dunia nyata
 */

/**
 * Mengubah hasil metrik evaluasi menjadi CSV multiline string.
 * Format mencakup: Summary, Per-Class Metrics, dan Confusion Matrix.
 * Nilai metrik dalam bentuk desimal (0-1) agar mudah dipakai ulang.
 * @param {Object} metrics - Objek dari getMetrics()
 * @returns {string} CSV content
 */
export function metricsToCSV(metrics) {
  if (!metrics) return "";
  const {
    labels = [],
    accuracy = 0,
    precision = [],
    recall = [],
    f1 = [],
    support = [],
    confusionMatrix = [],
    macro = { precision: 0, recall: 0, f1: 0 },
    weighted = { precision: 0, recall: 0, f1: 0 },
  } = metrics;

  const esc = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const lines = [];

  // Summary
  lines.push("Summary");
  lines.push(["Accuracy", accuracy].join(","));
  lines.push(["Macro Precision", macro.precision].join(","));
  lines.push(["Macro Recall", macro.recall].join(","));
  lines.push(["Macro F1", macro.f1].join(","));
  lines.push(["Weighted Precision", weighted.precision].join(","));
  lines.push(["Weighted Recall", weighted.recall].join(","));
  lines.push(["Weighted F1", weighted.f1].join(","));
  lines.push("");

  // Per-Class Metrics
  lines.push("Per-Class Metrics");
  lines.push(["Label", "Precision", "Recall", "F1", "Support"].join(","));
  for (let i = 0; i < labels.length; i++) {
    lines.push(
      [
        esc(labels[i]),
        precision[i] ?? 0,
        recall[i] ?? 0,
        f1[i] ?? 0,
        support[i] ?? 0,
      ].join(","),
    );
  }
  lines.push("");

  // Confusion Matrix
  lines.push("Confusion Matrix");
  lines.push(["", ...labels.map(esc)].join(","));
  for (let i = 0; i < labels.length; i++) {
    const row = confusionMatrix[i] || [];
    lines.push([esc(labels[i]), ...row].join(","));
  }

  return lines.join("\n");
}
