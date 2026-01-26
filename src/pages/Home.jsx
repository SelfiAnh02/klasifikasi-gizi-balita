import React from "react";
import { Link } from "react-router-dom";
import StatusChart from "../components/StatusChart";
import ErrorBoundary from "../components/ErrorBoundary";
import { useApp } from "../context/AppContext";

import { runKNN } from "../utils/knn";
import {
  getMetrics,
  printEvaluation,
  knnKExperiment,
  printKExperiment,
  trainTestSplit,
  metricsToCSV,
} from "../utils/metrics";

export default function Home() {
  const { dataset } = useApp();

  // --- EVALUASI MODEL KNN ---
  // Hanya evaluasi jika dataset cukup besar dan ada label
  let evalResult = null;
  let kExperimentResults = null;
  if (dataset && dataset.length > 30) {
    // Split train/test
    const { train, test } = trainTestSplit(dataset, 0.2);
    // Prediksi test set
    const yTrue = [],
      yPred = [];
    test.forEach((row) => {
      // Gunakan fitur yang sama dengan runKNN
      const { label } = runKNN(row, train, 3);
      yTrue.push(row.label);
      yPred.push(label);
    });
    // 1. Evaluasi model (confusion matrix, precision, recall, F1, macro/weighted avg)
    evalResult = getMetrics(yTrue, yPred);
    // 2. Cetak hasil evaluasi ke console (untuk laporan ilmiah)
    printEvaluation(evalResult);
    // 3. Eksperimen beberapa nilai K (3,5,7,9,11)
    kExperimentResults = knnKExperiment(dataset, runKNN, [3, 5, 7, 9, 11], 0.2);
    // 4. Cetak hasil eksperimen K ke console
    printKExperiment(kExperimentResults);
  }
  {
    /*
        === CONTOH OUTPUT CONSOLE ===
        === CONFUSION MATRIX ===
        |            Normal      Pendek      Sangat Pendek|
        | Normal     12          1           0           |
        | Pendek     2           10          1           |
        | Sangat Pendek0         1           8           |

        === PER-CLASS METRICS ===
        Label            Precision  Recall     F1-score   Support
        Normal           80.0       92.3       85.7       13
        Pendek           83.3       76.9       80.0       13
        Sangat Pendek    88.9       88.9       88.9       9

        Akurasi:  84.62%
        Macro avg: Precision 84.1 Recall 86.0 F1 84.9
        Weighted avg: Precision 84.2 Recall 84.6 F1 84.7

        === KNN HYPERPARAMETER EXPERIMENT ===
        K   Akurasi (%)
        3   84.62
        5   82.05
        7   79.49
        9   76.92
        11  74.36
      */
  }

  // fallback textual distribution if chart fails
  const fallback = (
    <div className="card">
      <h3>Distribusi Status (Fallback)</h3>
      <div className="small">
        {(() => {
          const map = {};
          (dataset || []).forEach((r) => {
            map[r.label] = (map[r.label] || 0) + 1;
          });
          if (Object.keys(map).length === 0) return "No data available.";
          return Object.entries(map).map(([k, v]) => (
            <div key={k}>
              {k}: {v}
            </div>
          ));
        })()}
      </div>
    </div>
  );

  return (
    <div className="card">
      <h2>Welcome</h2>
      <p className="small">
        Start a new assessment or view previous assessments.
      </p>
      <div className="controls" style={{ marginTop: 12 }}>
        <Link to="/new">
          <button>New Assessment</button>
        </Link>
        <Link to="/history">
          <button>View History</button>
        </Link>
      </div>
      <ErrorBoundary fallback={fallback}>
        <StatusChart />
      </ErrorBoundary>

      {/* EVALUASI MODEL */}
      {evalResult && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Evaluasi Model KNN (Test Set)</h3>
          <div className="small">
            <div style={{ marginBottom: 4 }}>
              <span
                style={{
                  background: "#e6f7ff",
                  color: "#0050b3",
                  padding: "2px 8px",
                  borderRadius: 6,
                  fontSize: 12,
                }}
              >
                Test split 80/20
              </span>
              <button
                style={{ marginLeft: 8 }}
                onClick={() => {
                  try {
                    const csv = metricsToCSV(evalResult);
                    const blob = new Blob([csv], {
                      type: "text/csv;charset=utf-8;",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `knn_evaluation_${Date.now()}.csv`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                  } catch (err) {
                    console.error("Failed to export CSV:", err);
                    alert("Gagal mengekspor CSV. Lihat console untuk detail.");
                  }
                }}
              >
                Download CSV
              </button>
            </div>
            <div>
              Akurasi: <b>{(evalResult.accuracy * 100).toFixed(1)}%</b>
            </div>
            <div>
              <table
                style={{
                  fontSize: 13,
                  marginTop: 8,
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr>
                    <th style={{ border: "1px solid #ccc", padding: 4 }}>
                      Label
                    </th>
                    <th style={{ border: "1px solid #ccc", padding: 4 }}>
                      Presisi
                    </th>
                    <th style={{ border: "1px solid #ccc", padding: 4 }}>
                      Recall
                    </th>
                    <th style={{ border: "1px solid #ccc", padding: 4 }}>F1</th>
                    <th style={{ border: "1px solid #ccc", padding: 4 }}>
                      Support
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {evalResult.labels.map((l, i) => (
                    <tr key={l}>
                      <td style={{ border: "1px solid #ccc", padding: 4 }}>
                        {l}
                      </td>
                      <td style={{ border: "1px solid #ccc", padding: 4 }}>
                        {(evalResult.precision[i] * 100).toFixed(1)}%
                      </td>
                      <td style={{ border: "1px solid #ccc", padding: 4 }}>
                        {(evalResult.recall[i] * 100).toFixed(1)}%
                      </td>
                      <td style={{ border: "1px solid #ccc", padding: 4 }}>
                        {(evalResult.f1[i] * 100).toFixed(1)}%
                      </td>
                      <td style={{ border: "1px solid #ccc", padding: 4 }}>
                        {evalResult.support[i]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Confusion Matrix */}
            <div style={{ marginTop: 16 }}>
              <b>Confusion Matrix</b>
              <table
                style={{
                  fontSize: 12,
                  marginTop: 4,
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr>
                    <th
                      style={{
                        border: "1px solid #ccc",
                        padding: 3,
                        background: "#fafafa",
                      }}
                    >
                      \
                    </th>
                    {evalResult.labels.map((l) => (
                      <th
                        key={l}
                        style={{
                          border: "1px solid #ccc",
                          padding: 3,
                          background: "#fafafa",
                        }}
                      >
                        {l}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {evalResult.labels.map((l, i) => (
                    <tr key={l}>
                      <td
                        style={{
                          border: "1px solid #ccc",
                          padding: 3,
                          background: "#fafafa",
                        }}
                      >
                        {l}
                      </td>
                      {evalResult.confusionMatrix[i].map((v, j) => (
                        <td
                          key={j}
                          style={{
                            border: "1px solid #ccc",
                            padding: 3,
                            textAlign: "center",
                          }}
                        >
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>
                Baris = label sebenarnya, Kolom = prediksi
              </div>
            </div>
          </div>
        </div>
      )}
      <div style={{ marginTop: 16 }}>
        <div className="card">
          <h3>Penjelasan Status Gizi & Tindakan</h3>
          <div className="small">
            <p>
              Berikut penjelasan singkat dan rekomendasi klinis untuk setiap
              status gizi yang muncul pada data:
            </p>
            <ul style={{ paddingLeft: 18 }}>
              <li>
                <strong>Gizi Baik / Normal</strong>:<br />
                <span style={{ color: "#1b5e20" }}>
                  ✔️ Pertumbuhan sesuai standar.
                </span>
                <br />
                <b>Tindakan:</b> Pertahankan pola makan seimbang, lanjutkan
                imunisasi dan stimulasi tumbuh kembang, serta lakukan pemantauan
                rutin.
              </li>
              <li>
                <strong>Pendek</strong>:<br />
                <span style={{ color: "#bfa100" }}>
                  ⚠️ Indikasi gangguan pertumbuhan kronis ringan-sedang.
                </span>
                <br />
                <b>Tindakan:</b> Intervensi gizi keluarga (perbaiki pola makan
                dan asupan nutrisi), pantau pertumbuhan secara berkala,
                konsultasi ke tenaga kesehatan jika tidak membaik.
              </li>
              <li>
                <strong>Sangat Pendek</strong>:<br />
                <span style={{ color: "#b71c1c" }}>
                  ⚠️ Risiko tinggi gangguan pertumbuhan kronis.
                </span>
                <br />
                <b>Tindakan:</b> Segera rujuk ke fasilitas kesehatan, pantau
                nutrisi dan tumbuh kembang secara intensif, lakukan pemeriksaan
                lanjutan untuk penyebab medis.
              </li>
              <li>
                <strong>Gizi Kurang</strong>:<br />
                <b>Tindakan:</b> Perbaiki asupan makanan bergizi seimbang,
                pantau berat dan tinggi badan secara rutin, konsultasi ke
                posyandu/puskesmas.
              </li>
              <li>
                <strong>Gizi Lebih / Tinggi</strong>:<br />
                <b>Tindakan:</b> Pantau pola makan dan aktivitas fisik, edukasi
                keluarga tentang gizi seimbang, konsultasi jika berat badan
                terus naik.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
