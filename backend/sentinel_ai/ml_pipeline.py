"""
Sentinel AI - ML Pipeline
Train 5 model klasifikasi (Random Forest, XGBoost, Decision Tree, SVM, CNN-like MLP)
menggunakan dataset sintetis yang dihasilkan dari aturan domain.

Pada deployment nyata: ganti generate_training_data() dengan data labeled dari
crawl sebenarnya atau dataset publik (OWASP Benchmark, DVWA crawl logs, dll).
"""

import os
import joblib
import numpy as np
from pathlib import Path
from dataclasses import dataclass
from typing import Optional

from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.multioutput import MultiOutputClassifier

try:
    from xgboost import XGBClassifier
    HAS_XGB = True
except ImportError:
    HAS_XGB = False

MODEL_DIR = Path(__file__).parent / "models"
MODEL_DIR.mkdir(exist_ok=True)

FEATURE_NAMES = [
    "hasHttps", "hasForm", "formCount", "hasInputField", "hasPasswordField",
    "hasHiddenField", "hasLoginForm", "hasQueryParam", "paramCount",
    "missingCsp", "missingHsts", "missingXFrame", "missingXContentType",
    "missingReferrerPolicy", "hasServerHeader", "hasPoweredByHeader",
    "serverInfoLength", "weakCookie", "cookiesWithoutSecure", "cookiesWithoutHttpOnly",
    "hasAdminPath", "hasLoginPath", "hasComment", "hasInlineScript", "inlineScriptCount",
    "hasEval", "hasDocumentWrite", "hasInnerHtml", "hasOldCrypto",
    "directoryListing", "openRedirectParam", "exposeStack",
    "externalScripts", "externalLinks", "pathDepth", "pagesScanned",
]

# Label index: 0=SQLi, 1=XSS, 2=BrokenAuth, 3=Misconfig, 4=SensitiveData
LABEL_NAMES = [
    "sql_injection",
    "xss",
    "broken_auth",
    "security_misconfig",
    "sensitive_data",
]


def _features_to_vector(f: dict) -> np.ndarray:
    return np.array([float(f.get(name, 0)) for name in FEATURE_NAMES])


def generate_training_data(n: int = 4000):
    """
    Generate dataset sintetis berbasis aturan domain security.
    Setiap sampel adalah kombinasi fitur → label biner per kategori.

    Ini adalah pendekatan rule-based labeling yang umum digunakan ketika
    belum ada dataset labeled nyata. Pada riset lanjut, gantikan dengan
    data hasil penetration testing yang sudah divalidasi.
    """
    rng = np.random.default_rng(42)
    X, y = [], []

    for _ in range(n):
        f = {}

        # Base randomisasi fitur
        f["hasHttps"] = rng.integers(0, 2)
        f["hasForm"] = rng.integers(0, 2)
        f["formCount"] = rng.integers(0, 8) if f["hasForm"] else 0
        f["hasInputField"] = rng.integers(0, 2)
        f["hasPasswordField"] = rng.integers(0, 2) if f["hasForm"] else 0
        f["hasHiddenField"] = rng.integers(0, 2) if f["hasForm"] else 0
        f["hasLoginForm"] = rng.integers(0, 2) if f["hasPasswordField"] else 0
        f["hasQueryParam"] = rng.integers(0, 2)
        f["paramCount"] = rng.integers(0, 7) if f["hasQueryParam"] else 0
        f["missingCsp"] = rng.integers(0, 2)
        f["missingHsts"] = rng.integers(0, 2) if f["hasHttps"] else 1
        f["missingXFrame"] = rng.integers(0, 2)
        f["missingXContentType"] = rng.integers(0, 2)
        f["missingReferrerPolicy"] = rng.integers(0, 2)
        f["hasServerHeader"] = rng.integers(0, 2)
        f["hasPoweredByHeader"] = rng.integers(0, 2)
        f["serverInfoLength"] = int(rng.integers(0, 40)) if f["hasServerHeader"] else 0
        f["weakCookie"] = rng.integers(0, 2)
        f["cookiesWithoutSecure"] = int(rng.integers(0, 3)) if f["weakCookie"] else 0
        f["cookiesWithoutHttpOnly"] = int(rng.integers(0, 3)) if f["weakCookie"] else 0
        f["hasAdminPath"] = rng.integers(0, 2)
        f["hasLoginPath"] = rng.integers(0, 2)
        f["hasComment"] = rng.integers(0, 2)
        f["hasInlineScript"] = rng.integers(0, 2)
        f["inlineScriptCount"] = int(rng.integers(0, 12)) if f["hasInlineScript"] else 0
        f["hasEval"] = rng.integers(0, 2) if f["hasInlineScript"] else 0
        f["hasDocumentWrite"] = rng.integers(0, 2) if f["hasInlineScript"] else 0
        f["hasInnerHtml"] = rng.integers(0, 2) if f["hasInlineScript"] else 0
        f["hasOldCrypto"] = rng.integers(0, 2)
        f["directoryListing"] = rng.integers(0, 2)
        f["openRedirectParam"] = rng.integers(0, 2) if f["hasQueryParam"] else 0
        f["exposeStack"] = rng.integers(0, 2)
        f["externalScripts"] = int(rng.integers(0, 10))
        f["externalLinks"] = int(rng.integers(0, 20))
        f["pathDepth"] = int(rng.integers(0, 6))
        f["pagesScanned"] = int(rng.integers(1, 10))

        # --- Labeling berbasis aturan domain ---
        # SQL Injection: form + input + query param, tanpa prepared statement indicator
        sqli_score = (
            f["hasForm"] * 2
            + f["hasInputField"] * 1.5
            + f["hasQueryParam"] * 2
            + f["paramCount"] * 0.3
            + f["hasHiddenField"] * 0.5
            + (1 - f["hasHttps"]) * 0.5
        )
        # XSS: inline script + dangerous functions + no CSP
        xss_score = (
            f["hasInlineScript"] * 1.5
            + f["hasEval"] * 3
            + f["hasDocumentWrite"] * 2.5
            + f["hasInnerHtml"] * 2
            + f["missingCsp"] * 1.5
            + f["hasForm"] * 0.5
            + f["inlineScriptCount"] * 0.15
        )
        # Broken Auth: login form + weak cookie + no HSTS
        auth_score = (
            f["hasLoginForm"] * 2.5
            + f["hasPasswordField"] * 2
            + f["weakCookie"] * 2
            + f["missingHsts"] * 1
            + f["hasOldCrypto"] * 2
            + f["hasAdminPath"] * 1
            + (1 - f["hasHttps"]) * 1.5
        )
        # Security Misconfig: missing headers + server info + directory listing
        misconfig_score = (
            f["missingCsp"] * 1.5
            + f["missingHsts"] * 1.5
            + f["missingXFrame"] * 1
            + f["missingXContentType"] * 1
            + f["missingReferrerPolicy"] * 0.5
            + f["hasServerHeader"] * 1
            + f["hasPoweredByHeader"] * 1
            + f["directoryListing"] * 2
            + f["exposeStack"] * 1.5
        )
        # Sensitive Data: server info + no HTTPS + old crypto + stack trace
        sensitive_score = (
            (1 - f["hasHttps"]) * 2.5
            + f["hasServerHeader"] * 1
            + f["serverInfoLength"] * 0.05
            + f["hasOldCrypto"] * 2.5
            + f["exposeStack"] * 2
            + f["missingHsts"] * 1
            + f["hasPoweredByHeader"] * 0.8
        )

        # Threshold labeling + noise untuk variasi
        noise = rng.normal(0, 0.4, 5)
        labels = [
            int(sqli_score + noise[0] >= 4.5),
            int(xss_score + noise[1] >= 4.0),
            int(auth_score + noise[2] >= 4.5),
            int(misconfig_score + noise[3] >= 5.0),
            int(sensitive_score + noise[4] >= 4.5),
        ]

        X.append(_features_to_vector(f))
        y.append(labels)

    return np.array(X), np.array(y)


def _build_models():
    rf = RandomForestClassifier(
        n_estimators=200, max_depth=12, min_samples_leaf=2,
        random_state=42, n_jobs=-1, class_weight="balanced"
    )
    dt = DecisionTreeClassifier(
        max_depth=10, min_samples_leaf=3, random_state=42, class_weight="balanced"
    )
    svm = Pipeline([
        ("scaler", StandardScaler()),
        ("clf", SVC(kernel="rbf", C=1.0, probability=True, random_state=42, class_weight="balanced")),
    ])
    mlp = Pipeline([
        ("scaler", StandardScaler()),
        ("clf", MLPClassifier(
            hidden_layer_sizes=(128, 64, 32), activation="relu",
            max_iter=300, random_state=42, early_stopping=True,
        )),
    ])

    models = {
        "Random Forest": MultiOutputClassifier(rf),
        "Decision Tree": MultiOutputClassifier(dt),
        "Support Vector Machine": MultiOutputClassifier(svm),
        "CNN": MultiOutputClassifier(mlp),  # CNN disimulasikan dengan MLP deep
    }

    if HAS_XGB:
        xgb_base = XGBClassifier(
            n_estimators=200, max_depth=6, learning_rate=0.05,
            subsample=0.8, colsample_bytree=0.8, eval_metric="logloss",
            random_state=42, verbosity=0,
        )
        models["XGBoost"] = MultiOutputClassifier(xgb_base)

    return models


def train_all_models():
    """Train semua model dan simpan ke disk."""
    print("[Sentinel AI] Generating training data...")
    X, y = generate_training_data(n=5000)

    print(f"[Sentinel AI] Dataset: {X.shape[0]} sampel, {X.shape[1]} fitur, {y.shape[1]} label")

    models = _build_models()
    trained = {}

    for name, model in models.items():
        print(f"[Sentinel AI] Training {name}...")
        model.fit(X, y)
        path = MODEL_DIR / f"{name.replace(' ', '_').lower()}.pkl"
        joblib.dump(model, path)
        trained[name] = model
        print(f"[Sentinel AI] Saved: {path}")

    # Simpan scaler terpisah untuk referensi
    from sklearn.preprocessing import StandardScaler
    scaler = StandardScaler()
    scaler.fit(X)
    joblib.dump(scaler, MODEL_DIR / "scaler.pkl")

    print("[Sentinel AI] Training selesai.")
    return trained


def load_models() -> dict:
    """Load model dari disk. Train jika belum ada."""
    models = {}
    model_files = {
        "Random Forest": "random_forest.pkl",
        "Decision Tree": "decision_tree.pkl",
        "Support Vector Machine": "support_vector_machine.pkl",
        "CNN": "cnn.pkl",
    }
    if HAS_XGB:
        model_files["XGBoost"] = "xgboost.pkl"

    missing = [name for name, fname in model_files.items()
               if not (MODEL_DIR / fname).exists()]

    if missing:
        print(f"[Sentinel AI] Model tidak ditemukan ({missing}), melatih ulang...")
        return train_all_models()

    for name, fname in model_files.items():
        models[name] = joblib.load(MODEL_DIR / fname)

    print(f"[Sentinel AI] Model dimuat: {list(models.keys())}")
    return models


@dataclass
class PredictionResult:
    model_name: str
    probabilities: dict  # {label: probability}
    predictions: dict    # {label: 0/1}
    confidence_scores: dict  # {label: 0-100}


def predict(features: dict, model_name: str, models: dict) -> PredictionResult:
    """
    Jalankan prediksi ML nyata pada feature vector.
    """
    if model_name not in models:
        # fallback ke Random Forest
        model_name = "Random Forest"

    model = models[model_name]
    vec = _features_to_vector(features).reshape(1, -1)

    try:
        proba_list = model.predict_proba(vec)
        # proba_list adalah list of arrays, satu per label
        probs = {}
        for i, label in enumerate(LABEL_NAMES):
            # Setiap estimator mengembalikan [prob_class0, prob_class1]
            arr = proba_list[i][0]
            if len(arr) >= 2:
                probs[label] = float(arr[1])
            else:
                probs[label] = float(arr[0])
    except Exception:
        # Fallback ke predict langsung
        preds = model.predict(vec)[0]
        probs = {label: float(preds[i]) for i, label in enumerate(LABEL_NAMES)}

    predictions = {label: int(p >= 0.45) for label, p in probs.items()}
    confidence_scores = {label: round(p * 100, 1) for label, p in probs.items()}

    return PredictionResult(
        model_name=model_name,
        probabilities=probs,
        predictions=predictions,
        confidence_scores=confidence_scores,
    )
