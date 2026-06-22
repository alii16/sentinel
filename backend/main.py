"""
Sentinel AI - FastAPI Backend
Endpoint utama untuk scan keamanan web menggunakan ML nyata.

Jalankan:
    pip install -r requirements.txt
    python main.py
    
Atau dengan uvicorn:
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
"""

import os
import time
import asyncio
from contextlib import asynccontextmanager
from typing import Optional

import urllib3
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl, field_validator

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

from sentinel_ai.crawler import crawl, crawl_result_to_features
from sentinel_ai.ml_pipeline import load_models, predict, train_all_models
from sentinel_ai.report_builder import build_scan_report

# --- Models dimuat saat startup ---
_models: dict = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _models
    print("[Sentinel AI] Memuat model ML...")
    loop = asyncio.get_event_loop()
    _models = await loop.run_in_executor(None, load_models)
    print(f"[Sentinel AI] Model siap: {list(_models.keys())}")
    yield
    print("[Sentinel AI] Shutdown.")


app = FastAPI(
    title="Sentinel AI Backend",
    version="1.0.0",
    description="Backend keamanan web berbasis Machine Learning",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Schemas ---
class ScanRequest(BaseModel):
    url: str
    model: str = "Random Forest"
    user_id: str = "user-001"
    user_name: str = "Pengguna"

    @field_validator("url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("URL tidak boleh kosong")
        if not v.startswith(("http://", "https://")):
            v = "https://" + v
        return v

    @field_validator("model")
    @classmethod
    def validate_model(cls, v: str) -> str:
        valid = {"Random Forest", "XGBoost", "Decision Tree", "Support Vector Machine", "CNN"}
        if v not in valid:
            raise ValueError(f"Model tidak valid. Pilihan: {valid}")
        return v


class TrainRequest(BaseModel):
    n_samples: int = 5000


# --- Endpoints ---
@app.get("/")
async def root():
    return {
        "service": "Sentinel AI Backend",
        "version": "1.0.0",
        "models_loaded": list(_models.keys()),
        "status": "running",
    }


@app.get("/health")
async def health():
    return {"status": "ok", "models": list(_models.keys())}


@app.post("/scan")
async def scan(req: ScanRequest):
    """
    Endpoint utama: crawl URL nyata → ekstrak fitur → prediksi ML → laporan.
    """
    if not _models:
        raise HTTPException(status_code=503, detail="Model belum dimuat. Coba beberapa detik lagi.")

    start = time.time()

    # 1. Crawl URL nyata (jalankan di thread agar tidak blokir event loop)
    loop = asyncio.get_event_loop()
    cr = await loop.run_in_executor(None, lambda: crawl(req.url, follow_links=True))

    if cr.error and cr.status_code == 0:
        raise HTTPException(
            status_code=422,
            detail={
                "message": f"Gagal mengakses URL: {cr.error}",
                "url": req.url,
                "suggestion": "Pastikan URL dapat diakses dari server backend. Coba URL publik seperti https://example.com",
            },
        )

    # 2. Ekstrak fitur dari crawl result
    features = crawl_result_to_features(cr)

    # 3. Prediksi ML
    model_name = req.model
    if model_name not in _models:
        model_name = "Random Forest"

    prediction = predict(features, model_name, _models)

    # 4. Susun laporan
    report = build_scan_report(
        url=req.url,
        model_name=model_name,
        cr=cr,
        prediction=prediction,
        features=features,
        user_id=req.user_id,
        user_name=req.user_name,
    )

    elapsed = round((time.time() - start) * 1000)
    report["summary"]["durationMs"] = elapsed

    return report


@app.post("/train")
async def retrain(req: TrainRequest):
    """
    Endpoint untuk melatih ulang model (opsional, untuk admin).
    """
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(None, lambda: train_all_models())
    global _models
    _models = await loop.run_in_executor(None, load_models)
    return {"status": "ok", "models": list(_models.keys()), "samples": req.n_samples}


@app.get("/models")
async def list_models():
    return {
        "available": list(_models.keys()),
        "descriptions": {
            "Random Forest": "Ensemble 200 pohon keputusan, terbaik untuk keseimbangan akurasi dan kecepatan.",
            "XGBoost": "Gradient boosting dengan regularisasi, performa tertinggi pada data tabular.",
            "Decision Tree": "Pohon keputusan tunggal, interpretasi mudah.",
            "Support Vector Machine": "Classifier margin maksimum dengan kernel RBF.",
            "CNN": "Multi-layer perceptron deep (128→64→32 neuron), simulasi deep learning.",
        },
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
