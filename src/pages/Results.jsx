import React from "react";
import { useLocation, Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

// SHAP-like: kontribusi fitur dihitung dari selisih normalisasi input ke neighbor terdekat
function getFeatureImpact(input, neighbors, dataset) {
  if (!neighbors || neighbors.length === 0) return [];
  const featureKeys = ["age", "height", "gender"];
  // Ambil data neighbor terdekat (paling kecil jarak)
  const idx = neighbors[0].index;
  const neighbor = dataset && dataset[idx];
  if (!neighbor) return [];
  // Hitung kontribusi: selisih absolut tiap fitur
  const total =
    featureKeys.reduce(
      (sum, k) => sum + Math.abs((input[k] || 0) - (neighbor[k] || 0)),
      0
    ) || 1;
  return featureKeys.map((k) => ({
    key: k,
    value: Math.abs((input[k] || 0) - (neighbor[k] || 0)),
    pct: Math.round(
      (100 * Math.abs((input[k] || 0) - (neighbor[k] || 0))) / total
    ),
  }));
}

function getRecommendation(label) {
  if (!label) return null;
  const l = String(label).toLowerCase();
  if (l.includes("sangat pendek"))
    return [
      "⚠️ Risiko tinggi: Segera rujuk ke fasilitas kesehatan",
      "Pantau nutrisi dan tumbuh kembang secara intensif",
      "Lakukan pemeriksaan lanjutan untuk penyebab medis",
    ];
  if (l.includes("pendek"))
    return [
      "Intervensi gizi keluarga: perbaiki pola makan dan asupan nutrisi",
      "Pantau pertumbuhan secara berkala",
      "Konsultasi ke tenaga kesehatan jika tidak membaik",
    ];
  if (l.includes("gizi kurang"))
    return [
      "Perbaiki asupan makanan bergizi seimbang",
      "Pantau berat dan tinggi badan secara rutin",
      "Konsultasi ke posyandu/puskesmas",
    ];
  if (l.includes("gizi lebih") || l.includes("tinggi"))
    return [
      "Pantau pola makan dan aktivitas fisik",
      "Edukasi keluarga tentang gizi seimbang",
      "Konsultasi jika berat badan terus naik",
    ];
  if (l.includes("gizi baik") || l.includes("normal"))
    return [
      "Pertahankan pola makan dan pemantauan rutin",
      "Lanjutkan imunisasi dan stimulasi tumbuh kembang",
    ];
  return ["Pantau dan konsultasi ke tenaga kesehatan sesuai kebutuhan."];
}

export default function Results() {
  const loc = useLocation();
  const { dataset } = useApp();
  const result = loc.state?.result;
  const input = loc.state?.input;

  if (!result)
    return (
      <div className="card">
        <p>
          No result to show. Start a new assessment <Link to="/new">here</Link>.
        </p>
      </div>
    );

  // Ambil data neighbors dari dataset
  const featureKeys = ["age", "height", "gender"];
  const neighborRows = result.neighbors?.map((n) => dataset?.[n.index]) || [];
  const featureImpact = input
    ? getFeatureImpact(input, result.neighbors, dataset)
    : [];
  const rekomendasi = getRecommendation(result.label);

  // --- KESIMPULAN KLINIS SINGKAT & HIGHLIGHT ---
  let clinicalSummary = null;
  let statusColor = "#bdbdbd";
  const labelLower = String(result.label || "").toLowerCase();
  if (labelLower.includes("sangat pendek")) {
    clinicalSummary = (
      <div
        style={{
          background: "#ffebee",
          color: "#b71c1c",
          borderRadius: 8,
          padding: 12,
          margin: "12px 0",
          fontWeight: 500,
        }}
      >
        ⚠️ Risiko tinggi gangguan pertumbuhan kronis.
        <br />
        Disarankan melakukan evaluasi medis dan pemantauan gizi intensif.
      </div>
    );
    statusColor = "#e53935";
  } else if (labelLower.includes("pendek")) {
    clinicalSummary = (
      <div
        style={{
          background: "#fffde7",
          color: "#bfa100",
          borderRadius: 8,
          padding: 12,
          margin: "12px 0",
          fontWeight: 500,
        }}
      >
        ⚠️ Indikasi gangguan pertumbuhan kronis ringan-sedang.
        <br />
        Disarankan intervensi gizi keluarga + monitoring rutin.
      </div>
    );
    statusColor = "#ffd600";
  } else if (
    labelLower.includes("gizi baik") ||
    labelLower.includes("normal")
  ) {
    clinicalSummary = (
      <div
        style={{
          background: "#e8f5e9",
          color: "#1b5e20",
          borderRadius: 8,
          padding: 12,
          margin: "12px 0",
          fontWeight: 500,
        }}
      >
        ✔️ Pertumbuhan sesuai standar.
        <br />
        Tetap lakukan pemantauan rutin dan jaga nutrisi seimbang.
      </div>
    );
    statusColor = "#43a047";
  }

  return (
    <div className="card">
      <h3>Classification Result</h3>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span
          style={{
            fontWeight: 700,
            fontSize: 20,
            color: statusColor,
            background: statusColor + "22",
            borderRadius: 8,
            padding: "4px 14px",
            letterSpacing: 1,
          }}
        >
          {result.label}
        </span>
        <span className="small" style={{ color: "#444", fontWeight: 500 }}>
          Confidence: {result.confidence}
        </span>
      </div>

      {/* KESIMPULAN KLINIS SINGKAT */}
      {clinicalSummary}

      {/* Rekomendasi Rujukan */}
      {rekomendasi && (
        <div style={{ marginTop: 8 }}>
          <h4>Rekomendasi / Tindakan</h4>
          <ul style={{ fontSize: 14, color: "#1a237e", marginLeft: 18 }}>
            {rekomendasi.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Neighbors Table */}
      <div style={{ marginTop: 22 }}>
        <h4>K Neighbors Explanation</h4>
        <table
          style={{ fontSize: 13, marginTop: 6, borderCollapse: "collapse" }}
        >
          <thead>
            <tr>
              <th style={{ border: "1px solid #ccc", padding: 3 }}>#</th>
              {featureKeys.map((k) => (
                <th key={k} style={{ border: "1px solid #ccc", padding: 3 }}>
                  {k}
                </th>
              ))}
              <th style={{ border: "1px solid #ccc", padding: 3 }}>Label</th>
              <th style={{ border: "1px solid #ccc", padding: 3 }}>Jarak</th>
            </tr>
          </thead>
          <tbody>
            {result.neighbors?.map((n, i) => (
              <tr key={i}>
                <td style={{ border: "1px solid #ccc", padding: 3 }}>
                  {i + 1}
                </td>
                {featureKeys.map((k) => (
                  <td key={k} style={{ border: "1px solid #ccc", padding: 3 }}>
                    {neighborRows[i]?.[k]}
                  </td>
                ))}
                <td style={{ border: "1px solid #ccc", padding: 3 }}>
                  {neighborRows[i]?.label}
                </td>
                <td style={{ border: "1px solid #ccc", padding: 3 }}>
                  {n.distance.toFixed(3)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Feature Impact */}
      {featureImpact.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <h4>Feature Impact</h4>
          <table style={{ fontSize: 13, borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ border: "1px solid #ccc", padding: 3 }}>Fitur</th>
                <th style={{ border: "1px solid #ccc", padding: 3 }}>
                  Kontribusi
                </th>
                <th style={{ border: "1px solid #ccc", padding: 3 }}>%</th>
              </tr>
            </thead>
            <tbody>
              {featureImpact.map((f) => (
                <tr key={f.key}>
                  <td style={{ border: "1px solid #ccc", padding: 3 }}>
                    {f.key}
                  </td>
                  <td style={{ border: "1px solid #ccc", padding: 3 }}>
                    {f.value}
                  </td>
                  <td style={{ border: "1px solid #ccc", padding: 3 }}>
                    {f.pct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
