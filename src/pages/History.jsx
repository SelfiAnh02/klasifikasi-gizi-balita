import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { saveAs } from "file-saver";

function toCSV(rows) {
  const header = [
    "id",
    "no",
    "name",
    "date",
    "height",
    "age",
    "gender",
    "label",
    "confidence",
    "raw",
  ];
  const lines = [header.join(",")];
  rows.forEach((r) => {
    const raw = JSON.stringify(r);
    const escapedRaw = raw.replace(/"/g, '""');
    lines.push(
      [
        r.id,
        r.no || "",
        r.name || "",
        r.date,
        r.height || "",
        r.age || "",
        r.gender || "",
        r.result?.label || r.label || "",
        r.result?.confidence || "",
        `"${escapedRaw}"`,
      ].join(",")
    );
  });
  return lines.join("\n");
}

export default function History() {
  const { assessments, deleteAssessment } = useApp();
  const [view, setView] = useState("table"); // default table
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  // ----- Styles (inline so component is self-contained) -----
  const tableWrapStyle = { overflowX: "auto", marginTop: 8 };
  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13px",
    minWidth: 700,
  };
  const thBase = {
    padding: "10px 12px",
    borderBottom: "1px solid rgba(0,0,0,0.08)",
    fontWeight: 700,
    verticalAlign: "middle",
    background: "transparent",
  };
  const tdBase = {
    padding: "10px 12px",
    borderBottom: "1px solid rgba(0,0,0,0.04)",
    verticalAlign: "middle",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  };
  const thCenter = { ...thBase, textAlign: "center" };
  const tdCenter = { ...tdBase, textAlign: "center", width: 90 };
  const nameTd = { ...tdBase, maxWidth: 220 };
  const dateTd = { ...tdBase, textAlign: "center", maxWidth: 180 };
  const actionTd = { ...tdBase, textAlign: "center", width: 150 };

  const btn = {
    padding: "6px 10px",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    background: "#2b6ef6",
    color: "white",
    fontSize: 13,
  };
  const deleteBtn = { ...btn, background: "#ff4d4f", marginLeft: 8 };

  // Card styles (compact wrap)
  const cardGrid = {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 8,
  };
  const cardStyle = {
    flex: "1 1 300px",
    minWidth: 240,
    maxWidth: 420,
    padding: 12,
    borderRadius: 8,
    background: "white",
    boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
  };
  const cardHeader = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  };
  const smallInfo = { color: "#666", fontSize: 13, marginTop: 6 };

  // modal styles
  const modalOverlay = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.35)",
    backdropFilter: "blur(2px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  };

  const modalBox = {
    background: "white",
    width: "96%",
    maxWidth: 1100, // Lebar landscape
    minWidth: 800,
    padding: "24px 32px",
    borderRadius: 12,
    boxShadow: "0 6px 22px rgba(0,0,0,0.18)",
    animation: "fadeInScale 0.2s ease",
    display: "flex",
    flexDirection: "row",
    gap: 32,
    alignItems: "flex-start",
  };

  const detailRow = {
    display: "grid",
    gridTemplateColumns: "120px 1fr",
    marginBottom: 8,
    fontSize: 14,
  };

  const detailLabel = {
    fontWeight: 600,
    color: "#444",
  };

  const detailValue = {
    color: "#222",
  };

  const rowItem = {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
  };
  const labelStyle = { color: "#444", fontWeight: 600 };
  const valueStyle = { color: "#222", textAlign: "right" };

  // Prepare rows with automatic numbering (if a.no missing use index+1)
  const displayRows = (assessments || []).map((a, i) => ({
    ...a,
    _displayNo: a.no && String(a.no).trim() !== "" ? a.no : i + 1,
  }));

  function exportCSV() {
    if (!assessments || assessments.length === 0) return;
    const csv = toCSV(assessments);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "assessments.csv");
  }

  function openDetails(a) {
    setSelected(a);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setSelected(null);
  }

  // render detail rows for modal
  function renderDetailRows(a) {
    // Horizontal layout: 2 columns (left: data balita, right: explainability)
    const { dataset } = useApp();
    const result = a.result || {};
    const featureKeys = ["age", "height", "gender"];
    const neighbors = Array.isArray(result.neighbors) ? result.neighbors : [];
    // Always try to get neighbor rows from global dataset, then result.dataset, then neighbor.row, then neighbor itself
    const neighborRows = neighbors.map((n) => {
      if (typeof n.index === "number") {
        if (dataset && dataset[n.index]) return dataset[n.index];
        if (result.dataset && result.dataset[n.index])
          return result.dataset[n.index];
      }
      if (n.row) return n.row;
      return n;
    });
    const featureImpact = Array.isArray(result.featureImpact)
      ? result.featureImpact
      : [];
    const confidence = result.confidence;
    const label = result.label || a.label || "-";
    // --- KESIMPULAN KLINIS SINGKAT & HIGHLIGHT ---
    let clinicalSummary = null;
    let statusColor = "#bdbdbd";
    const labelLower = String(label).toLowerCase();
    if (labelLower.includes("sangat pendek")) {
      clinicalSummary = (
        <div
          style={{
            background: "#ffebee",
            color: "#b71c1c",
            borderRadius: 8,
            padding: 10,
            margin: "10px 0",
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
            padding: 10,
            margin: "10px 0",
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
            padding: 10,
            margin: "10px 0",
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
    // Rekomendasi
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
    const rekomendasi = getRecommendation(label);
    // --- Layout: 3 columns: left = data balita, middle = explainability, right = neighbors table ---
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: 32,
          width: "100%",
        }}
      >
        {/* LEFT: Data Balita */}
        <div style={{ minWidth: 220, maxWidth: 340, flex: 1 }}>
          <div style={detailRow}>
            <div style={detailLabel}>Name</div>
            <div style={detailValue}>{a.name}</div>
          </div>
          <div style={detailRow}>
            <div style={detailLabel}>Age</div>
            <div style={detailValue}>{a.age} mo</div>
          </div>
          <div style={detailRow}>
            <div style={detailLabel}>Height</div>
            <div style={detailValue}>{a.height} cm</div>
          </div>
          <div style={detailRow}>
            <div style={detailLabel}>Gender</div>
            <div style={detailValue}>{a.gender}</div>
          </div>
          <div style={detailRow}>
            <div style={detailLabel}>Status Gizi</div>
            <div style={{ ...detailValue, fontWeight: 700 }}>
              <span
                style={{
                  color: statusColor,
                  background: statusColor + "22",
                  borderRadius: 8,
                  padding: "2px 10px",
                  fontWeight: 700,
                }}
              >
                {label}
              </span>
            </div>
          </div>
          <div style={detailRow}>
            <div style={detailLabel}>Confidence</div>
            <div style={detailValue}>{confidence ?? "-"}</div>
          </div>
          <div style={detailRow}>
            <div style={detailLabel}>Date</div>
            <div style={detailValue}>{new Date(a.date).toLocaleString()}</div>
          </div>
        </div>
        {/* MIDDLE: Explainability (clinical summary, recommendations, feature impact) */}
        <div style={{ minWidth: 320, flex: 2, marginLeft: 32 }}>
          {clinicalSummary}
          {rekomendasi && (
            <div style={{ margin: "10px 0" }}>
              <b>Rekomendasi / Tindakan:</b>
              <ul style={{ fontSize: 13, color: "#1a237e", marginLeft: 18 }}>
                {rekomendasi.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
          {/* Feature Impact Table */}
          {featureImpact && featureImpact.length > 0 && (
            <div style={{ marginTop: 10, minWidth: 220 }}>
              <b>Feature Impact</b>
              <table style={{ fontSize: 12, borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ border: "1px solid #ccc", padding: 2 }}>
                      Fitur
                    </th>
                    <th style={{ border: "1px solid #ccc", padding: 2 }}>
                      Kontribusi
                    </th>
                    <th style={{ border: "1px solid #ccc", padding: 2 }}>%</th>
                  </tr>
                </thead>
                <tbody>
                  {featureImpact.map((f) => (
                    <tr key={f.key}>
                      <td style={{ border: "1px solid #ccc", padding: 2 }}>
                        {f.key}
                      </td>
                      <td style={{ border: "1px solid #ccc", padding: 2 }}>
                        {f.value}
                      </td>
                      <td style={{ border: "1px solid #ccc", padding: 2 }}>
                        {f.pct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {/* RIGHT: K Neighbors Table */}
        {neighbors.length > 0 && (
          <div style={{ marginTop: 0, minWidth: 260, flex: 1 }}>
            <b>K Neighbors Explanation</b>
            <table
              style={{
                fontSize: 12,
                marginTop: 4,
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr>
                  <th style={{ border: "1px solid #ccc", padding: 2 }}>#</th>
                  {featureKeys.map((k) => (
                    <th
                      key={k}
                      style={{ border: "1px solid #ccc", padding: 2 }}
                    >
                      {k}
                    </th>
                  ))}
                  <th style={{ border: "1px solid #ccc", padding: 2 }}>
                    Label
                  </th>
                  <th style={{ border: "1px solid #ccc", padding: 2 }}>
                    Jarak
                  </th>
                </tr>
              </thead>
              <tbody>
                {neighbors.map((n, i) => (
                  <tr key={i}>
                    <td style={{ border: "1px solid #ccc", padding: 2 }}>
                      {i + 1}
                    </td>
                    {featureKeys.map((k) => (
                      <td
                        key={k}
                        style={{ border: "1px solid #ccc", padding: 2 }}
                      >
                        {neighborRows[i]?.[k] ?? "-"}
                      </td>
                    ))}
                    <td style={{ border: "1px solid #ccc", padding: 2 }}>
                      {neighborRows[i]?.label || n.label || "-"}
                    </td>
                    <td style={{ border: "1px solid #ccc", padding: 2 }}>
                      {typeof n.distance === "number"
                        ? n.distance.toFixed(3)
                        : "-"}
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

  return (
    <div>
      <h2>Assessment History</h2>

      <div style={{ marginBottom: 12, display: "flex", gap: 10 }}>
        <button style={btn} onClick={exportCSV}>
          Export CSV
        </button>
        <button
          style={{ ...btn }}
          onClick={() => setView(view === "table" ? "card" : "table")}
        >
          {view === "table" ? "Switch to Card View" : "Switch to Table View"}
        </button>
      </div>

      {assessments.length === 0 && (
        <div className="card">
          <p className="small">No saved assessments yet.</p>
        </div>
      )}

      {/* TABLE VIEW */}
      {view === "table" && assessments.length > 0 && (
        <div style={tableWrapStyle}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={{ ...thBase, width: 60, textAlign: "center" }}>
                  No
                </th>
                <th style={{ ...thBase, minWidth: 100 }}>Name</th>
                <th style={{ ...thBase, width: 90, textAlign: "center" }}>
                  Age (mo)
                </th>
                <th style={{ ...thBase, width: 90, textAlign: "center" }}>
                  Height (cm)
                </th>
                <th style={{ ...thBase, width: 90, textAlign: "center" }}>
                  Gender
                </th>
                <th style={{ ...thBase, width: 140, textAlign: "center" }}>
                  Status Gizi
                </th>
                <th style={{ ...thBase, minWidth: 160, textAlign: "center" }}>
                  Date
                </th>
                <th style={{ ...thBase, width: 150, textAlign: "center" }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {displayRows.map((a) => (
                <tr key={a.id || a._displayNo}>
                  <td style={tdCenter}>{a._displayNo}</td>
                  <td style={nameTd}>{a.name || "-"}</td>
                  <td style={tdCenter}>{a.age ?? "-"}</td>
                  <td style={tdCenter}>{a.height ?? "-"}</td>
                  <td style={tdCenter}>{a.gender ?? "-"}</td>
                  <td style={tdCenter}>{a.result?.label || a.label || "-"}</td>
                  <td style={dateTd}>{new Date(a.date).toLocaleString()}</td>
                  <td style={actionTd}>
                    <button
                      onClick={() => openDetails(a)}
                      style={btn}
                      title="View details"
                    >
                      Detail
                    </button>
                    <button
                      onClick={() => {
                        if (!confirm("Delete this assessment?")) return;
                        deleteAssessment(a.id);
                      }}
                      style={deleteBtn}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CARD VIEW */}
      {view === "card" && (
        <div style={cardGrid}>
          {displayRows.map((a) => (
            <div className="card" key={a.id || a._displayNo} style={cardStyle}>
              <div style={cardHeader}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>
                    {a.name || "—"}
                  </div>
                  <div style={smallInfo}>
                    {new Date(a.date).toLocaleString()}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>
                    {a.result?.label || a.label || "—"}
                  </div>
                  <div style={{ color: "#333", marginTop: 6, fontSize: 14 }}>
                    Status Gizi: {a.result?.label || a.label || "-"}
                  </div>
                </div>
              </div>

              <div style={smallInfo}>
                Age: {a.age ?? "-"} mo • Height: {a.height ?? "-"} cm • Gender:{" "}
                {a.gender ?? "-"}
              </div>

              <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                <button onClick={() => openDetails(a)} style={btn}>
                  Detail
                </button>
                <button
                  onClick={() => {
                    if (!confirm("Delete this assessment?")) return;
                    deleteAssessment(a.id);
                  }}
                  style={deleteBtn}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal popup for details */}
      {modalOpen && selected && (
        <div style={modalOverlay} onClick={closeModal}>
          <div style={modalBox} onClick={(e) => e.stopPropagation()}>
            <div
              style={{ position: "absolute", right: 36, top: 24, zIndex: 2 }}
            >
              <button
                onClick={closeModal}
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: 22,
                  padding: 4,
                }}
                title="Close"
              >
                ✕
              </button>
            </div>
            <div style={{ width: "100%" }}>{renderDetailRows(selected)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
