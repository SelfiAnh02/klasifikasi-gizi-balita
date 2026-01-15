import React, { createContext, useContext, useEffect, useState } from "react";
import Papa from "papaparse";
import dataBalitaRaw from "../data/data_balita.csv?raw";
import { saveToStorage, loadFromStorage } from "../utils/storage";

const AppContext = createContext(null);

// Parse CSV raw text into dataset rows and sample up to `maxSample` rows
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
  const rows = res.data
    .map((cols, i) => {
      // Expect columns: age, gender, height, label (matching data_balita.csv)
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
  return rows;
}

function sampleArray(arr, max) {
  if (!Array.isArray(arr)) return [];
  if (arr.length <= max) return arr.slice();
  // simple reservoir-like shuffle sampling
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, max);
}

const parsedDefaultRows = parseCsvToRows(dataBalitaRaw);
const defaultSample = sampleArray(parsedDefaultRows, 1000);

export function AppProvider({ children }) {
  const [dataset, setDataset] = useState(
    () => loadFromStorage("dataset") || defaultSample
  );
  const [assessments, setAssessments] = useState(
    () => loadFromStorage("assessments") || []
  );
  const [k, setK] = useState(() => Number(loadFromStorage("k")) || 3);

  useEffect(() => saveToStorage("dataset", dataset), [dataset]);
  useEffect(() => saveToStorage("assessments", assessments), [assessments]);
  useEffect(() => saveToStorage("k", k), [k]);

  function addAssessment(a) {
    const next = [{ ...a, id: Date.now() }, ...assessments];
    setAssessments(next);
    return next[0];
  }
  function updateAssessment(id, changes) {
    setAssessments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...changes } : p))
    );
  }
  function deleteAssessment(id) {
    setAssessments((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <AppContext.Provider
      value={{
        dataset,
        setDataset,
        assessments,
        addAssessment,
        updateAssessment,
        deleteAssessment,
        k,
        setK,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
