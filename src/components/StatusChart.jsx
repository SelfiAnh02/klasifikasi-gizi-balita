import React, { useMemo } from "react";
import { useApp } from "../context/AppContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function StatusChart() {
  const { dataset, assessments } = useApp();

  const { labels, datasetCounts, assessmentCounts } = useMemo(() => {
    const mapDataset = {};
    const mapAssess = {};

    // helper: canonicalize / normalize label variants into a small set
    // Normalize into exactly 4 canonical categories so chart shows only those
    function normalizeLabel(raw) {
      // Default to "Gizi Baik" for empty/unrecognized values so chart always has 4 bars
      if (!raw && raw !== 0) return "Gizi Baik";
      const s = String(raw).toLowerCase().trim();
      if (s === "" || s === "unknown") return "Gizi Baik";

      // Strong indicators for "Sangat Pendek"
      if (
        s.includes("severely") ||
        s.includes("very stunted") ||
        s.includes("severely stunted") ||
        s.includes("sangat pendek")
      )
        return "Sangat Pendek";

      // Indicators for "Pendek" (include synonyms and malnutrition keywords)
      if (
        s.includes("stunt") ||
        s.includes("pendek") ||
        s.includes("kurang") ||
        s.includes("underweight")
      )
        return "Pendek";

      // Indicators for "Gizi Baik"
      if (s === "normal" || s === "gizi baik" || s.includes("baik"))
        return "Gizi Baik";

      // Indicators for "Tinggi" (tall / overweight / lebih)
      if (
        s.includes("tinggi") ||
        s.includes("high") ||
        s.includes("lebih") ||
        s.includes("over")
      )
        return "Tinggi";

      // Fallback: map any other label into "Gizi Baik" to keep chart to 4 categories
      return "Gizi Baik";
    }

    // Count from dataset (seed / uploaded data)
    (dataset || []).forEach((r) => {
      const raw =
        r.result?.label || r.label || r.status_gizi || r.status || "Unknown";
      const l = normalizeLabel(raw);
      mapDataset[l] = (mapDataset[l] || 0) + 1;
    });

    // Count from saved assessments (recent inputs)
    (assessments || []).forEach((a) => {
      const raw = a.result?.label || a.label || a.status_gizi || "Unknown";
      const l = normalizeLabel(raw);
      mapAssess[l] = (mapAssess[l] || 0) + 1;
    });

    // Fixed canonical order of 4 labels
    const labels = ["Gizi Baik", "Pendek", "Sangat Pendek", "Tinggi"];
    const datasetCounts = labels.map((l) => mapDataset[l] || 0);
    const assessmentCounts = labels.map((l) => mapAssess[l] || 0);
    return { labels, datasetCounts, assessmentCounts };
  }, [dataset, assessments]);

  const total =
    datasetCounts.reduce((s, v) => s + v, 0) +
    assessmentCounts.reduce((s, v) => s + v, 0);
  const data = {
    labels,
    datasets: [
      {
        label: `Dataset (${datasetCounts.reduce((s, v) => s + v, 0)})`,
        data: datasetCounts,
        backgroundColor: [
          "rgba(76,175,80,0.7)", // Gizi Baik
          "rgba(255,152,0,0.8)", // Pendek
          "rgba(244,67,54,0.85)", // Sangat Pendek
          "rgba(33,150,243,0.7)", // Tinggi
        ],
      },
      {
        label: `Assessments (${assessmentCounts.reduce((s, v) => s + v, 0)})`,
        data: assessmentCounts,
        backgroundColor: [
          "rgba(46,125,50,0.9)",
          "rgba(239,108,0,0.9)",
          "rgba(211,47,47,0.92)",
          "rgba(21,101,192,0.9)",
        ],
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: {
        display: true,
        text: "Distribusi Status Gizi — Dataset vs Assessments",
      },
    },
    interaction: { mode: "index", intersect: false },
    scales: { x: { stacked: false }, y: { beginAtZero: true } },
  };

  return (
    <div className="card" style={{ marginTop: 12 }}>
      <div style={{ maxWidth: "700px", margin: "0 auto" }}>
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
