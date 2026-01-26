# Klasifikasi Gizi Balita

A simple application to help classify nutritional status for toddlers (balita) using commonly collected measurements: age (months), weight (kg), height (cm), and BMI. It’s designed for quick assessments and local record keeping.

## Fitur Utama

- Penilaian cepat: isi nama, usia, berat, dan tinggi; BMI dihitung otomatis.
- Hasil instan: status gizi ditampilkan segera setelah penilaian.
- Riwayat: simpan penilaian dan ekspor riwayat sebagai CSV.
- Kelola dataset: impor CSV untuk memperbarui data referensi.
- Offline-first: data tersimpan secara lokal di perangkat Anda.

## Cara Menggunakan

- Buka halaman Penilaian Baru, isi data balita, lalu simpan untuk melihat hasil klasifikasi.
- Lihat Riwayat untuk meninjau, mencari, dan mengekspor penilaian sebelumnya.
- Gunakan Dataset Admin untuk mengimpor atau memperbarui dataset referensi dalam format CSV.

## Format CSV (Opsional)

Untuk impor dataset, gunakan header berikut agar data dikenali dengan benar:
`nama_balita,usia_bulan,berat_kg,tinggi_cm,bmi,status_gizi` (BMI dapat dikosongkan dan akan dihitung otomatis).

## Catatan Penting

- Aplikasi ini bertujuan edukasi dan pendukung keputusan awal; bukan pengganti diagnosis profesional.
- Data Anda disimpan secara lokal di perangkat dan tidak dikirim ke server.

## Dukungan

Jika menemukan bug atau memiliki saran, silakan buka isu atau hubungi pengelola proyek.
