import React, { useRef } from "react";
import { useApp } from "../context/AppContext";
import Papa from "papaparse";
import dataBalitaRaw from "../data/data_balita.csv?raw";
import { saveToStorage } from "../utils/storage";

export default function DatasetAdmin() {
  const { dataset, setDataset, k, setK } = useApp();
  const fileRef = useRef();

  function onUpload(e) {
    const f = e.target.files?.[0];
    if (!f) return;

    // Parse with header:true first. If result doesn't look right, fallback
    // to reading file as text and parsing with header:false.
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const looksLikeObjects = (row) => {
          if (!row || typeof row !== "object") return false;
          const keys = Object.keys(row);
          const good = [
            "age",
            "usia",
            "umur",
            "tinggi",
            "height",
            "jenis_kelamin",
            "gender",
            "status",
            "label",
          ];
          return keys.some((k) =>
            good.includes(k.toLowerCase().replace(/\s|\(|\)/g, "")),
          );
        };

        const handleParsedRows = (parsedRowsRaw) => {
          if (!parsedRowsRaw || !Array.isArray(parsedRowsRaw)) return;

          const parsedRows =
            parsedRowsRaw[0] && Array.isArray(parsedRowsRaw[0])
              ? parsedRowsRaw.map((cols) => ({
                  0: cols[0],
                  1: cols[1],
                  2: cols[2],
                  3: cols[3],
                }))
              : parsedRowsRaw;

          // normalize label variants into canonical Indonesian categories
          function normalizeLabel(raw) {
            if (!raw && raw !== 0) return "Unknown";
            const s = String(raw).toLowerCase().trim();
            if (s === "" || s === "unknown") return "Unknown";
            if (
              s.includes("severely stunted") ||
              s.includes("severely") ||
              s.includes("very stunted")
            )
              return "Sangat Pendek";
            if (s === "stunted" || s.includes("stunt") || s.includes("pendek"))
              return "Pendek";
            if (s === "normal" || s === "gizi baik" || s.includes("baik"))
              return "Gizi Baik";
            if (s === "tinggi" || s === "high" || s === "tinggi untuk usia")
              return "Tinggi";
            if (
              s === "underweight" ||
              s.includes("kurang") ||
              s === "gizi kurang"
            )
              return "Gizi Kurang";
            if (s === "overweight" || s.includes("lebih") || s === "gizi lebih")
              return "Gizi Lebih";
            return s.charAt(0).toUpperCase() + s.slice(1);
          }

          const rows = parsedRows
            .map((r, i) => {
              const get = (...keys) => {
                for (const k of keys) {
                  if (r[k] !== undefined) return r[k];
                  const low = String(k).toLowerCase();
                  for (const rk of Object.keys(r)) {
                    if (
                      rk.toLowerCase().replace(/\s|\(|\)/g, "") ===
                      low.replace(/\s|\(|\)/g, "")
                    ) {
                      return r[rk];
                    }
                  }
                }
                return undefined;
              };

              const name = (get("nama_balita", "name", "nama", "Nama", 0) || "")
                .toString()
                .trim();
              const age = Number(
                get("usia_bulan", "Umur (bulan)", "age", "usia", "umur", 0) ||
                  0,
              );
              const genderRaw = (
                get("jenis_kelamin", "Jenis Kelamin", "gender", "sex", 1) || ""
              ).toString();
              const height = Number(
                get("tinggi_cm", "Tinggi Badan (cm)", "height", "tinggi", 2) ||
                  0,
              );
              const rawLabel = (
                get("status_gizi", "Status Gizi", "status", "label", 3) ||
                "Unknown"
              ).toString();
              const label = normalizeLabel(rawLabel);

              const gender =
                genderRaw.toLowerCase().startsWith("p") ||
                genderRaw.toLowerCase().startsWith("f") ||
                genderRaw.toLowerCase().startsWith("female")
                  ? "female"
                  : "male";

              const weight = Number(get("berat_kg", "weight") || 0);
              const bmi =
                weight > 0 && height > 0
                  ? Math.round(
                      (weight / ((height / 100) * (height / 100))) * 10,
                    ) / 10
                  : 0;

              return {
                no: i + 1,
                name,
                age,
                weight,
                height,
                bmi,
                gender,
                label,
              };
            })
            .filter((r) => r.age > 0 && r.height > 0 && r.label);

          setDataset(rows);
          saveToStorage("dataset", rows);
        };

        // If res is present and has data, handle directly, else fallback to FileReader
        if (res && res.data && res.data.length > 0) {
          if (!looksLikeObjects(res.data[0])) {
            const reader = new FileReader();
            reader.onload = () => {
              try {
                const text = reader.result;
                const alt = Papa.parse(text, {
                  header: false,
                  skipEmptyLines: true,
                });
                handleParsedRows(alt.data);
              } catch (err) {
                console.error("Fallback parse failed:", err);
                alert(
                  "Gagal mem-parsing file CSV. Pastikan file valid dan coba lagi.",
                );
              }
            };
            reader.onerror = (err) => {
              console.error("FileReader error:", err);
              alert(
                "Gagal membaca file. Pastikan file dapat dibaca dan coba lagi.",
              );
            };
            reader.readAsText(f);
          } else {
            handleParsedRows(res.data);
          }
        } else {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const text = reader.result;
              const alt = Papa.parse(text, {
                header: false,
                skipEmptyLines: true,
              });
              handleParsedRows(alt.data);
            } catch (err) {
              console.error("CSV parse failed (complete callback):", err);
              alert(
                "Gagal mem-parsing file CSV. Pastikan file valid dan coba lagi.",
              );
            }
          };
          reader.onerror = (err) => {
            console.error("FileReader error:", err);
            alert(
              "Gagal membaca file. Pastikan file dapat dibaca dan coba lagi.",
            );
          };
          reader.readAsText(f);
        }
      },
    });
  }

  // prepare default sample from bundled CSV so Reset uses the same source
  function normalizeLabel(raw) {
    if (!raw && raw !== 0) return "Unknown";
    const s = String(raw).toLowerCase().trim();
    if (s === "" || s === "unknown") return "Unknown";
    if (
      s.includes("severely stunted") ||
      s.includes("severely") ||
      s.includes("very stunted")
    )
      return "Sangat Pendek";
    if (s === "stunted" || s.includes("stunt") || s.includes("pendek"))
      return "Pendek";
    if (s === "normal" || s === "gizi baik" || s.includes("baik"))
      return "Gizi Baik";
    if (s === "tinggi" || s === "high" || s === "tinggi untuk usia")
      return "Tinggi";
    if (s === "underweight" || s.includes("kurang") || s === "gizi kurang")
      return "Gizi Kurang";
    if (s === "overweight" || s.includes("lebih") || s === "gizi lebih")
      return "Gizi Lebih";
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function parseCsvToRows(rawText) {
    const res = Papa.parse(rawText, { header: false, skipEmptyLines: true });
    if (!res || !res.data) return [];
    return res.data
      .map((cols, i) => {
        const age = Number(cols[0] || 0);
        const genderRaw = (cols[1] || "").toString();
        const height = Number(cols[2] || 0);
        const rawLabel = (cols[3] || "Unknown").toString();
        const label = normalizeLabel(rawLabel);
        const gender =
          genderRaw.toLowerCase().startsWith("p") ||
          genderRaw.toLowerCase().startsWith("f") ||
          genderRaw.toLowerCase().startsWith("female")
            ? "female"
            : "male";
        return {
          no: i + 1,
          name: "",
          age,
          weight: 0,
          height,
          bmi: 0,
          gender,
          label,
        };
      })
      .filter((r) => r.age > 0 && r.height > 0 && r.label);
  }

  function sampleArray(arr, max) {
    if (!Array.isArray(arr)) return [];
    if (arr.length <= max) return arr.slice();
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, max);
  }

  const defaultParsed = parseCsvToRows(dataBalitaRaw);
  const defaultSample = sampleArray(defaultParsed, 1000);

  return (
    <div>
      <h2>Training Dataset</h2>
      <div className="card">
        <div className="small">Rows: {dataset.length}</div>
        <input type="file" ref={fileRef} accept=".csv" onChange={onUpload} />
        <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
          <button
            onClick={() => {
              if (!confirm("Reset dataset to default (data_balita.csv)?"))
                return;
              setDataset(defaultSample);
              saveToStorage("dataset", defaultSample);
            }}
          >
            Reset To Default (data_balita.csv)
          </button>
          <button
            onClick={() => {
              if (!confirm("Clear dataset (remove all rows)?")) return;
              setDataset([]);
              saveToStorage("dataset", []);
            }}
          >
            Clear Dataset
          </button>
        </div>
        <div style={{ marginTop: 10 }}>
          <label>
            k (neighbors)
            <input
              type="number"
              value={k}
              onChange={(e) => setK(Number(e.target.value || 5))}
              style={{ width: 80, marginLeft: 8 }}
            />
          </label>
        </div>
      </div>

      <h3 style={{ marginTop: 12 }}>Preview</h3>
      {dataset.slice(0, 50).map((r, i) => (
        <div key={i} className="card" style={{ marginTop: 6 }}>
          <div className="small">
            {r.no}. {r.name} — {r.label} — Gender:{r.gender} • H:{r.height} • A:
            {r.age}
          </div>
        </div>
      ))}
    </div>
  );
}
