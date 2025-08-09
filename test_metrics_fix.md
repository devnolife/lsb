# Test Documentation: MSE/PSNR Metrics Display Fix

## Masalah yang Ditemukan
Proses menghitung "Check MSE/PSNR metrics" tidak menampilkan hasil, meskipun rumus sudah lengkap dan terdapat di `lsb_steganography.py`.

## Analisis Root Cause
1. **Fungsi perhitungan sudah benar**: Fungsi `calculate_detailed_metrics` di `lsb_steganography.py` sudah lengkap dan bisa menghitung MSE/PSNR dengan rumus yang benar.

2. **Masalah di integrasi**: Fungsi `embed_watermark_to_docx` dan `embed_watermark_to_pdf` di `main.py` tidak menghitung metrik kualitas, sehingga API response tidak menyertakan `quality_metrics`.

3. **Frontend sudah siap**: Kode JavaScript di `embed.js` sudah ada untuk menampilkan metrik (fungsi `displayQualityMetrics`), tapi tidak menerima data metrik dari backend.

## Solusi yang Diterapkan

### 1. Menambahkan Perhitungan Metrik di Fungsi Embedding (`main.py`)
Ditambahkan kode perhitungan metrik di kedua fungsi utama:
- `embed_watermark_to_docx()`
- `embed_watermark_to_pdf()`

**Fitur yang ditambahkan:**
- Otomatis menghitung MSE/PSNR setelah embedding selesai
- Menggunakan fungsi `calculate_batch_image_metrics` dari `lsb_steganography.py`
- Menghitung metrik per-gambar dan agregat
- Menambahkan metrik summary ke `processed_images` untuk tampilan UI
- Error handling yang baik dengan fallback

### 2. Memperbarui API Response (`app.py`)
Memperbarui endpoint `/embed_document_secure` untuk:
- Prioritas menggunakan `quality_metrics` dari hasil embedding
- Fallback ke perhitungan manual jika diperlukan
- Logging yang lebih baik untuk debugging

### 3. Frontend Support (`embed.js`)
Frontend sudah mendukung:
- Menerima dan menampilkan `quality_metrics` dari API
- Fallback ke derivasi dari `processed_images` jika diperlukan
- Tab khusus "PSNR & MSE" dengan visualisasi yang bagus

## Fitur Metrik yang Tersedia

### Metrik Agregat
- **MSE (Mean Squared Error)**: Rata-rata error kuadrat
- **PSNR (Peak Signal-to-Noise Ratio)**: Rasio sinyal terhadap noise dalam dB

### Metrik Per-Gambar
- MSE dan PSNR per-channel (Red, Green, Blue)
- Analisis perubahan pixel
- Efisiensi embedding (khusus channel biru untuk LSB)
- Rating kualitas otomatis (Excellent, Good, Fair, Poor)

### Rumus yang Digunakan
```
MSE = (1/N) × Σ(Original - Watermarked)²
PSNR = 20 × log₁₀(255²/MSE)
```

## Cara Testing

1. **Upload dokumen** (.docx atau .pdf) yang mengandung gambar
2. **Masukkan data QR** atau upload file QR
3. **Proses embedding** - perhatikan log backend akan menampilkan:
   ```
   [*] Calculating quality metrics for X image pairs...
   [*] Quality metrics calculated - MSE: 0.xxxxxx, PSNR: XX.XX dB
   ```
4. **Cek hasil** - pada tab "PSNR & MSE" akan muncul:
   - Overview dengan nilai MSE dan PSNR agregat
   - Detail per-gambar dengan analisis lengkap
   - Rumus perhitungan

## Expected Results
- **MSE**: Biasanya < 1.0 untuk LSB steganography (nilai kecil = baik)
- **PSNR**: Biasanya > 30 dB untuk kualitas baik (nilai besar = baik)
- **Kualitas Rating**: Otomatis berdasarkan PSNR
  - Excellent: > 50 dB
  - Very Good: 40-50 dB  
  - Good: 30-40 dB
  - Fair: 20-30 dB
  - Poor: < 20 dB

## Notes
- Metrik hanya dihitung untuk gambar yang berhasil di-embed
- Untuk PDF, metrik dihitung per-gambar yang diekstrak
- Error handling memastikan proses tetap jalan meski perhitungan metrik gagal
