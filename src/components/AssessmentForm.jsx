import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { runKNN } from "../utils/knn";

export default function AssessmentForm({ initial = {}, onSubmit }) {
  const [values, setValues] = useState({
    name: "",
    gender: "male",
    age: "",
    height: "",
    ...initial,
  });
  const [errors, setErrors] = useState({});
  const { dataset, k } = useApp();

  function validate(v) {
    const e = {};
    if (!v.name || String(v.name).trim().length < 2) e.name = "Enter name";
    if (!v.height || Number(v.height) <= 0) e.height = "Enter valid height";
    if (!v.age || Number(v.age) < 0) e.age = "Enter valid age";
    if (v.gender && !["male", "female"].includes(v.gender))
      e.gender = "Select gender";
    return e;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    // no BMI/weight in this dataset; just update values
    setValues(next);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const eobj = validate(values);
    setErrors(eobj);
    if (Object.keys(eobj).length > 0) return;

    const prepared = {
      ...values,
      height: Number(values.height),
      age: Number(values.age),
      gender: values.gender,
    };
    const result = runKNN(prepared, dataset, k);
    onSubmit({ ...prepared, result });
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>New Assessment</h3>
      <div className="small" style={{ marginBottom: 8 }}>
        Note: The model uses <strong>Age (months)</strong>,{" "}
        <strong>Height (cm)</strong>, and <strong>Gender</strong> as features.
        Weight/BMI are not required when using the provided stunting dataset.
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="name">Nama Balita</label>
          <input
            id="name"
            name="name"
            value={values.name}
            onChange={handleChange}
            placeholder="Nama lengkap"
          />
          <div className="small">{errors.name}</div>
        </div>

        <div className="field">
          <label htmlFor="age">Age (months)</label>
          <input
            id="age"
            name="age"
            type="number"
            value={values.age}
            onChange={handleChange}
            placeholder="e.g. 24"
          />
          <div className="small">{errors.age}</div>
        </div>

        <div className="field">
          <label htmlFor="height">Height (cm)</label>
          <input
            id="height"
            name="height"
            type="number"
            step="0.1"
            value={values.height}
            onChange={handleChange}
            placeholder="e.g. 85"
          />
          <div className="small">{errors.height}</div>
        </div>

        <div className="field">
          <label htmlFor="gender">Gender</label>
          <select
            id="gender"
            name="gender"
            value={values.gender}
            onChange={handleChange}
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
          <div className="small">{errors.gender}</div>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit">Run Classification</button>
      </div>
    </form>
  );
}
