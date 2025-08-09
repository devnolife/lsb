# 🔧 Testing Guide: MSE/PSNR Metrics Fix

## ✅ Bug Fix Applied
**Root Cause Found:** Double path nesting issue
- **Before:** `static/generated/generated/processed_xxx/original_0.png` ❌
- **After:** `static/generated/processed_xxx/original_0.png` ✅

## 🧪 How to Test

### 1. Access the Application
- Open: http://127.0.0.1:5001/embed (Port 5001)
- Or: http://192.168.1.2:5001/embed

### 2. Upload Test Files
- **Document:** Upload any .docx file that contains images
- **QR Data:** Enter any text (e.g., "Test QR Code")

### 3. Process & Monitor Logs
Watch the server console for these debug messages:

**✅ SUCCESS - Should now see:**
```
[DEBUG] Image 0: Original path: D:\devnolife\steno\static\generated\processed_xxx\original_0.png
[DEBUG] Image 0: Original exists: True
[DEBUG] Image 0: Watermarked exists: True  
[DEBUG] Added image pair 0 to calculation
[*] Calculating quality metrics for X image pairs...
[*] Quality metrics calculated - MSE: 0.123456, PSNR: 45.67 dB
[DEBUG] API Response quality_metrics: {'mse': 0.123456, 'psnr': 45.67, ...}
```

**❌ FAILURE - Would show:**
```
[DEBUG] Image 0: Original exists: False
[DEBUG] Image 0: Watermarked exists: False
[DEBUG] Total valid image pairs: 0
[DEBUG] API Response quality_metrics: None
```

### 4. Check Frontend Results
After processing completes:
- **Navigate to "PSNR & MSE" tab**
- **Should display:** 
  - MSE value (e.g., 0.123456)
  - PSNR value (e.g., 45.67 dB)
  - Individual image metrics
  - Quality rating (Excellent/Good/Fair/Poor)

## 🎯 Expected Metrics Values
- **MSE:** Usually < 1.0 for LSB steganography (lower = better)
- **PSNR:** Usually > 30 dB for good quality (higher = better)
- **Quality Ratings:**
  - Excellent: > 50 dB
  - Very Good: 40-50 dB
  - Good: 30-40 dB
  - Fair: 20-30 dB
  - Poor: < 20 dB

## 🐛 If Still Issues
Check console for:
1. File path errors
2. Image processing errors  
3. Calculation exceptions
4. API response structure

## 🚀 Server Status
- **Running on:** http://127.0.0.1:5001
- **Debug mode:** ON
- **Enhanced logging:** ENABLED
