# Klasifikasi Gizi Balita — Vite + React

This repository contains a Vite + React implementation matching the updated PRD: the form inputs match an Excel layout (`No`, `Nama Balita`, `Usia (Bulan)`, `Berat (kg)`, `Tinggi (cm)`, `BMI`, `Status Gizi`) and classification uses K-NN with features `weight`, `height`, `age`, and `bmi`.

Quick start (Windows PowerShell):

```powershell
cd 'c:\Users\Selfianh02\Documents\Klasifikasi Gizi Balita'
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

Highlights:

- Form fields include `Nama Balita`, `Usia (Bulan)`, `Berat (kg)`, `Tinggi (cm)`, and `BMI` (computed automatically when possible).
- K-NN implementation uses min-max normalization across features `weight`, `height`, `age`, `bmi`.
- Dataset upload accepts CSV in `balita.csv` format with headers: `nama_balita,usia_bulan,berat_kg,tinggi_cm,bmi,status_gizi` (BMI will be computed if missing).
- Persistence: assessments and dataset are stored in `localStorage`.
- Export: assessment history can be exported as CSV from the History page.

Files of interest:

- `src/components/AssessmentForm.jsx` — input form with BMI calculation
- `src/components/Summary.jsx` — input confirmation and quick result preview
- `src/utils/knn.js` — K-NN algorithm and normalization
- `src/pages/DatasetAdmin.jsx` — CSV upload and preview

If you want, I can:

- Integrate a UI component library (MUI/Chakra) for a more polished look.
- Add server persistence (Express/Firebase) instead of `localStorage`.
- Add charts/visualization for nearest neighbors.

# Klasifikasi Gizi Balita — Vite + React

This repository contains a small Vite + React scaffold implementing features from the provided PRD: basic assessment form, K-NN classification, dataset upload, history, and simple persistence in `localStorage`.

Quick start (Windows PowerShell):

```powershell
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

What I included:

- Vite React scaffold files
- `src/context/AppContext.jsx` — app state, dataset and assessments persisted to `localStorage`
- `src/utils/knn.js` — K-NN with min-max normalization
- Pages: Home, New Assessment, Results, History, Dataset Admin

Next steps you may want:

- Add authentication and server persistence
- Add charts for neighbor visualization
- Export as PDF using a server or client-side PDF library
- Improve UI styles
