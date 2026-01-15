import React from "react";
import { useNavigate } from "react-router-dom";
import { runKNN } from "../utils/knn";
import { useApp } from "../context/AppContext";

export default function Summary({ values, onEdit, onConfirm }) {
  const { dataset, k } = useApp();
  const navigate = useNavigate();

  const result = runKNN(values, dataset, k);
  // Ambil fitur yang digunakan dan tetangga terdekat
  const featureKeys = ["age", "height", "gender"];
  const neighborRows = result.neighbors?.map((n) => dataset[n.index]) || [];

  function handleConfirm() {
    onConfirm(result);
  }

  return (
    <div className="card">
      <h3>Confirm Input</h3>
      <p className="small">Review the data before saving and classification.</p>
      <ul>
        <li>Nama: {values.name}</li>
        <li>Height: {values.height} cm</li>
        <li>Age: {values.age} months</li>
        <li>Gender: {values.gender}</li>
      </ul>

      <div className="small">
        Predicted: <strong>{result.label}</strong> (confidence{" "}
        {result.confidence})
      </div>

      {/* Variabel pendukung prediksi & K tetangga */}
      <div className="small" style={{ marginTop: 12 }}>
        <b>Fitur yang digunakan:</b> {featureKeys.join(", ")}
        <br />
        <b>K tetangga terdekat:</b>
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

      <div className="controls" style={{ marginTop: 12 }}>
        <button onClick={onEdit}>Edit</button>
        <button onClick={handleConfirm}>Save & Finish</button>
      </div>
    </div>
  );
}
