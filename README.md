# Anti-Phishing Extension (Naive Bayes + LLM)

## Menjalankan
1. `cd backend` lalu `pip install -r requirements.txt`
2. `python train.py`
3. Buat API key di Google AI Studio, lalu set variabel `GEMINI_API_KEY`
   - PowerShell: `$env:GEMINI_API_KEY="key_kamu"`
   - Linux/Mac: `export GEMINI_API_KEY=key_kamu`
4. `uvicorn app:app --port 8000`
5. Chrome > `chrome://extensions` > Developer mode > Load unpacked > pilih folder `extension`

## Uji
- Mode umum: buka http://127.0.0.1:8000/demo
- Gmail: kirim email dummy bernada phishing ke akunmu, lalu buka.
- Halaman lain: klik ikon ekstensi.

## Catatan untuk laporan
- `data/emails.csv` hanya 20 contoh buatan agar program jalan. **Ganti dengan dataset asli**
  sebelum melaporkan akurasi.
- Bobot (0.4/0.6) dan ambang (0.4/0.7) adalah nilai awal; tentukan ulang lewat eksperimen.
- Isi email/halaman yang diperiksa dikirim ke Gemini. Gunakan data dummy.

## Dataset Kaggle
1. Unduh `phishing_email.csv` dari https://www.kaggle.com/datasets/naserabdullahalam/phishing-email-dataset
2. Taruh di `backend/data/`
3. `python train.py data/phishing_email.csv`, lalu restart uvicorn
# extensi-llm
