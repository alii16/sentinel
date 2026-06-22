# Sentinel AI Backend
## Setup Backend Python (Wajib untuk Scan Nyata)

Backend ini menggunakan **FastAPI + Scikit-learn** untuk melakukan audit keamanan web nyata:
1. **Crawler** — `requests` + `BeautifulSoup` fetch URL target, ambil header HTTP, cookie, analisis HTML
2. **Feature Extraction** — Ekstrak 36 fitur keamanan dari response HTTP nyata
3. **ML Classification** — 5 model: Random Forest, XGBoost, Decision Tree, SVM, CNN (MLP)
4. **Report Builder** — Susun laporan lengkap dengan evidence dari data nyata

---

## Persyaratan
- Python 3.10 atau lebih baru
- pip

---

## Instalasi

```bash
cd backend
pip install -r requirements.txt
```

---

## Menjalankan Server

```bash
python main.py
```

Atau dengan hot-reload (development):

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Server berjalan di: **http://localhost:8000**

Saat pertama kali dijalankan, backend akan otomatis melatih 5 model ML (~30 detik) dan menyimpannya ke `sentinel_ai/models/`.

---

## Endpoints

| Method | Path | Deskripsi |
|--------|------|-----------|
| GET | `/` | Info service |
| GET | `/health` | Health check |
| POST | `/scan` | **Endpoint utama scan** |
| GET | `/models` | Daftar model tersedia |
| POST | `/train` | Latih ulang model |

### Contoh request scan:
```bash
curl -X POST http://localhost:8000/scan \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com", "model": "Random Forest"}'
```

---

## Arsitektur ML

### Dataset Training (Sintetis)
- **5.000 sampel** dihasilkan dari aturan domain security
- **36 fitur**: HTTP header, cookie, form, inline script, URL parameter, HTTPS, dll
- **5 label biner**: SQL Injection, XSS, Broken Auth, Security Misconfig, Sensitive Data

> Untuk riset lanjut: ganti `generate_training_data()` di `ml_pipeline.py` dengan dataset hasil penetration testing yang sudah divalidasi (misal: crawl DVWA, WebGoat, OWASP Benchmark).

### Model
| Model | Implementasi | Catatan |
|-------|-------------|---------|
| Random Forest | `sklearn.ensemble.RandomForestClassifier` | 200 pohon, depth 12 |
| XGBoost | `xgboost.XGBClassifier` | 200 estimator, learning rate 0.05 |
| Decision Tree | `sklearn.tree.DecisionTreeClassifier` | depth 10 |
| SVM | `sklearn.svm.SVC(kernel='rbf')` | + StandardScaler |
| CNN | `sklearn.neural_network.MLPClassifier` | 128→64→32 neuron |

### Pipeline per Request
```
URL Input
  → requests.get() [HTTP nyata]
  → BeautifulSoup parse HTML
  → Ekstrak 36 fitur keamanan
  → model.predict_proba(features)
  → Threshold 0.45 → label biner
  → Merge dengan temuan deterministik (header HTTP nyata)
  → JSON response
```

---

## Konfigurasi Frontend

Backend URL default: `http://localhost:8000`

Untuk mengubah, tambahkan di `.env` frontend:
```
VITE_BACKEND_URL=http://localhost:8000
```

---

## Catatan CORS
Backend sudah dikonfigurasi `allow_origins=["*"]` untuk development.
Di production, ganti dengan domain frontend spesifik.

---

## Troubleshooting

**SSL Error**: Backend menggunakan `verify=False` untuk menangani website dengan self-signed certificate. Warning SSL diabaikan secara aman.

**Timeout**: Default 10 detik per request. Website yang lambat mungkin timeout.

**XGBoost tidak terinstall**: Fallback ke Random Forest otomatis.

**Model tidak ditemukan**: Backend akan melatih ulang otomatis saat startup.
