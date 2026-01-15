import React, { useState } from "react";
import AssessmentForm from "../components/AssessmentForm";
import Summary from "../components/Summary";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function NewAssessment() {
  const [form, setForm] = useState({
    name: "",
    height: "",
    age: "",
    gender: "male",
  });
  const [step, setStep] = useState("form");
  const { addAssessment } = useApp();
  const navigate = useNavigate();

  function onSubmit(values) {
    setForm(values);
    setStep("summary");
  }

  function onConfirm(result) {
    const saved = addAssessment({
      ...form,
      result,
      date: new Date().toISOString(),
    });
    navigate("/history");
  }

  return (
    <div>
      {step === "form" && <AssessmentForm initial={form} onSubmit={onSubmit} />}
      {step === "summary" && (
        <Summary
          values={form}
          onEdit={() => setStep("form")}
          onConfirm={onConfirm}
        />
      )}
    </div>
  );
}
