// ================================
// DATA PREPROCESSING
// ================================
//
// ================================
// MODEL TRAINING & PREDICTION
// ================================
//
// ================================
// MODEL EVALUATION
// ================================
//
// ================================
// KNN HYPERPARAMETER EXPERIMENT
// ================================
//
// ================================
// KETERBATASAN MODEL
// ================================
//
// =======================
// 1. NORMALISASI MIN–MAX
// =======================
function minMaxNormalize(rows, keys) {
  // Menyimpan nilai minimum dan maksimum dari setiap fitur
  const mins = {},
    maxs = {};
  keys.forEach((k) => {
    mins[k] = Infinity;
    maxs[k] = -Infinity;
  });

  // Mencari nilai min dan max pada seluruh dataset
  rows.forEach((r) => {
    keys.forEach((k) => {
      const v = Number(r[k]) || 0;
      if (v < mins[k]) mins[k] = v;
      if (v > maxs[k]) maxs[k] = v;
    });
  });

  // Melakukan normalisasi (v - min) / (max - min)
  const norm = rows.map((r) => {
    const out = {};
    keys.forEach((k) => {
      const v = Number(r[k]) || 0;
      const span = maxs[k] - mins[k];
      out[k] = span === 0 ? 0 : (v - mins[k]) / span;
    });
    return out;
  });

  // Mengembalikan hasil normalisasi + nilai min & max
  return { norm, mins, maxs };
}

// =====================
// 2. HITUNG JARAK EUCLIDEAN
// =====================
function euclidean(a, b, keys) {
  let s = 0;
  keys.forEach((k) => {
    const d = (Number(a[k]) || 0) - (Number(b[k]) || 0);
    s += d * d; // kuadrat selisih
  });
  return Math.sqrt(s); // akar jumlah kuadrat
}

// ===========================
// 3. FUNGSI UTAMA K-NN
// ===========================
export function runKNN(input, dataset, k = 3) {
  // Daftar fitur numerik yang digunakan untuk perhitungan jarak
  // Menggunakan dataset Kaggle: umur (age), tinggi (height), dan gender (encoded)
  const keys = ["age", "height", "gender"];

  // helper: encode gender strings to numeric (female=1, male/other=0)
  function encodeGender(v) {
    if (v == null) return 0;
    const s = String(v).toLowerCase().trim();
    if (s === "female" || s === "perempuan" || s === "f" || s === "p") return 1;
    return 0;
  }

  // ============================
  // 3A. NORMALISASI DATA TRAINING + INPUT
  // ============================
  // Gabungkan dataset + input untuk mencari min/max bersama
  const combined = dataset.map((d) => ({
    ...d,
    gender: encodeGender(
      d.gender || d.jenis_kelamin || d["Jenis Kelamin"] || d.sex || d.gender,
    ),
  }));

  const inputProcessed = {
    ...input,
    gender: encodeGender(
      input.gender ||
        input.jenis_kelamin ||
        input["Jenis Kelamin"] ||
        input.sex ||
        input.gender,
    ),
  };
  combined.push(inputProcessed);

  const { norm, mins, maxs } = minMaxNormalize(combined, keys);

  // Pisahkan kembali: dataset & input yang sudah normal
  const normalizedDataset = norm.slice(0, dataset.length);
  const normalizedInput = norm[norm.length - 1];

  // ============================
  // 3B. HITUNG JARAK KE SEMUA DATA TRAINING
  // ============================
  const neighbors = normalizedDataset
    .map((d, i) => ({
      index: i,
      label: dataset[i].label,
      distance: euclidean(d, normalizedInput, keys),
    }))
    .sort((a, b) => a.distance - b.distance); // urutkan dari jarak terdekat

  // Pastikan k tidak melebihi jumlah dataset
  const effectiveK = Math.min(k, neighbors.length);
  const chosen = neighbors.slice(0, effectiveK);

  // ============================
  // 3C. VOTING MENGGUNAKAN INVERSE DISTANCE WEIGHTING
  // ============================
  const eps = 1e-6; // mencegah pembagian dengan nol
  const weightVotes = {};
  let totalWeight = 0;

  chosen.forEach((c) => {
    const w = 1 / (c.distance + eps); // semakin dekat jaraknya, semakin besar bobot
    weightVotes[c.label] = (weightVotes[c.label] || 0) + w;
    totalWeight += w;
  });

  // Tentukan label dengan total bobot tertinggi
  const sortedByWeight = Object.entries(weightVotes).sort(
    (a, b) => b[1] - a[1],
  );

  // Ambil label pemenang + confidence ratio
  const label = sortedByWeight[0] ? sortedByWeight[0][0] : "Unknown";
  const confidence = sortedByWeight[0]
    ? parseFloat((sortedByWeight[0][1] / totalWeight).toFixed(2))
    : 0;

  // Kembalikan label + confidence + tetangga terpilih
  return { label, confidence, neighbors: chosen };
}
