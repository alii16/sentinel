"""
Sentinel AI - Report Builder
Susun hasil scan lengkap dari crawl + ML prediction menjadi JSON response.
"""

from datetime import datetime
from typing import Optional
from .crawler import CrawlResult
from .ml_pipeline import PredictionResult

SEVERITY_MAP = {
    "sql_injection": {
        "high_threshold": 70,
        "medium_threshold": 50,
        "default_high": "Tinggi",
        "default_medium": "Sedang",
        "default_low": "Rendah",
    },
    "xss": {
        "high_threshold": 70,
        "medium_threshold": 50,
        "default_high": "Tinggi",
        "default_medium": "Sedang",
        "default_low": "Rendah",
    },
    "broken_auth": {
        "high_threshold": 65,
        "medium_threshold": 45,
        "default_high": "Kritis",
        "default_medium": "Tinggi",
        "default_low": "Sedang",
    },
    "security_misconfig": {
        "high_threshold": 75,
        "medium_threshold": 50,
        "default_high": "Tinggi",
        "default_medium": "Sedang",
        "default_low": "Rendah",
    },
    "sensitive_data": {
        "high_threshold": 70,
        "medium_threshold": 50,
        "default_high": "Tinggi",
        "default_medium": "Sedang",
        "default_low": "Rendah",
    },
}


def _severity(label: str, confidence: float) -> str:
    m = SEVERITY_MAP.get(label, SEVERITY_MAP["security_misconfig"])
    if confidence >= m["high_threshold"]:
        return m["default_high"]
    if confidence >= m["medium_threshold"]:
        return m["default_medium"]
    return m["default_low"]


VULN_META = {
    "sql_injection": {
        "title": "SQL Injection",
        "owaspCategory": "A03 - Injection",
        "description": (
            "Parameter input pada aplikasi diteruskan langsung ke kueri SQL "
            "tanpa parameterized query atau validasi yang memadai. "
            "Model ML mendeteksi kemungkinan injeksi berdasarkan kombinasi fitur "
            "form, parameter, dan ketiadaan header pelindung."
        ),
        "attackVector": (
            "Penyerang menyisipkan payload SQL pada parameter input di URL atau form, "
            "misalnya ' OR 1=1 -- untuk membypass autentikasi atau mengakses seluruh data tabel."
        ),
        "impact": (
            "Kebocoran, modifikasi, atau penghapusan seluruh data pada database. "
            "Penyerang dapat membypass autentikasi dan dalam beberapa kasus "
            "mendapatkan eksekusi perintah sistem operasi (RCE)."
        ),
        "recommendation": (
            "Gunakan parameterized query (prepared statement). Terapkan input validation whitelist. "
            "Hindari menyusun SQL dengan konkatenasi string. Batasi privilese akun database."
        ),
        "vulnerableCode": 'const sql = "SELECT * FROM users WHERE id = " + req.query.id;\ndb.query(sql);',
        "secureCode": 'const sql = "SELECT * FROM users WHERE id = ?";\ndb.query(sql, [req.query.id]);',
        "cweReference": "CWE-89: Improper Neutralization of Special Elements used in an SQL Command",
        "owaspReference": "OWASP A03:2021 - Injection",
    },
    "xss": {
        "title": "Cross Site Scripting (XSS)",
        "owaspCategory": "A03 - Injection",
        "description": (
            "Output ke halaman tidak di-escape dengan benar dan terdapat inline script "
            "yang memanipulasi DOM (innerHTML, document.write). "
            "Model ML memberi bobot tinggi pada fitur inline script dan CSP yang hilang."
        ),
        "attackVector": (
            "Penyerang menyisipkan skrip berbahaya pada input atau parameter URL "
            "yang dirender ke halaman tanpa escaping, kemudian skrip dieksekusi "
            "pada browser korban untuk mencuri cookie sesi."
        ),
        "impact": (
            "Pencurian cookie sesi, pembajakan sesi pengguna, defacement, "
            "penyimpanan keylogger di browser, hingga eksekusi tindakan atas nama korban."
        ),
        "recommendation": (
            "Escape output sesuai konteks (HTML, atribut, JavaScript). "
            "Gunakan framework templating otomatis. "
            "Terapkan Content Security Policy (CSP) yang ketat. "
            "Hindari innerHTML dan document.write."
        ),
        "vulnerableCode": "document.getElementById('x').innerHTML = 'Halo ' + req.query.name;",
        "secureCode": "document.getElementById('x').textContent = 'Halo ' + escapeHtml(req.query.name);",
        "cweReference": "CWE-79: Improper Neutralization of Input During Web Page Generation",
        "owaspReference": "OWASP A03:2021 - Injection",
    },
    "broken_auth": {
        "title": "Broken Authentication",
        "owaspCategory": "A07 - Identification and Authentication Failures",
        "description": (
            "Halaman autentikasi terdeteksi tanpa proteksi cookie yang memadai, "
            "tidak ada HSTS, atau menggunakan algoritma kriptografi lama. "
            "Model ML mengkombinasikan fitur login form, cookie, dan header transport."
        ),
        "attackVector": (
            "Penyerang melakukan credential stuffing, brute force, atau mencegat sesi "
            "melalui jaringan karena ketiadaan HSTS dan atribut cookie yang lemah."
        ),
        "impact": (
            "Pengambilalihan akun pengguna, akses tidak sah, serta pencurian kredensial sesi. "
            "Sesi pengguna menjadi mudah dibajak."
        ),
        "recommendation": (
            "Aktifkan MFA, kebijakan password kuat, rate limiting. "
            "Setel cookie dengan Secure, HttpOnly, SameSite. "
            "Wajibkan HTTPS dengan HSTS. "
            "Gunakan algoritma hashing modern (bcrypt, argon2)."
        ),
        "vulnerableCode": "if (user) res.cookie('session', user.id);",
        "secureCode": "if (user) res.cookie('session', token, { httpOnly: true, secure: true, sameSite: 'strict' });",
        "cweReference": "CWE-287: Improper Authentication",
        "owaspReference": "OWASP A07:2021 - Identification and Authentication Failures",
    },
    "security_misconfig": {
        "title": "Security Misconfiguration",
        "owaspCategory": "A05 - Security Misconfiguration",
        "description": (
            "Server tidak mengirim security header standar (CSP, HSTS, X-Frame-Options, "
            "X-Content-Type-Options), atau membocorkan informasi server. "
            "Ini merupakan temuan paling umum dalam audit keamanan web."
        ),
        "attackVector": (
            "Penyerang memanfaatkan ketiadaan header untuk clickjacking, MIME-sniffing, "
            "downgrade HTTP ke HTTPS, atau membaca banner server untuk memetakan eksploitasi "
            "versi spesifik."
        ),
        "impact": (
            "Clickjacking, MIME-sniffing attack, man-in-the-middle melalui downgrade protokol, "
            "serta informasi versi server yang mempermudah eksploitasi CVE spesifik."
        ),
        "recommendation": (
            "Tambahkan security header lengkap (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, "
            "Referrer-Policy). Sembunyikan banner server. "
            "Nonaktifkan directory listing dan default error pages."
        ),
        "vulnerableCode": "// Server tidak menyetel header keamanan",
        "secureCode": (
            "res.setHeader('Content-Security-Policy', \"default-src 'self'\");\n"
            "res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');\n"
            "res.setHeader('X-Frame-Options', 'DENY');\n"
            "res.setHeader('X-Content-Type-Options', 'nosniff');"
        ),
        "cweReference": "CWE-16: Configuration",
        "owaspReference": "OWASP A05:2021 - Security Misconfiguration",
    },
    "sensitive_data": {
        "title": "Sensitive Data Exposure",
        "owaspCategory": "A02 - Cryptographic Failures",
        "description": (
            "Data sensitif diangkut tanpa enkripsi yang memadai atau server membocorkan "
            "informasi internal melalui banner dan stack trace. "
            "Model ML menggabungkan fitur server header, missing HSTS, dan stack trace terbuka."
        ),
        "attackVector": (
            "Penyerang mendowngrade koneksi atau membaca informasi server yang terbuka "
            "untuk mengidentifikasi endpoint lemah serta mengekstrak metadata internal."
        ),
        "impact": (
            "Paparan data pribadi pengguna, kredensial, atau metadata sistem "
            "yang dapat menjadi pijakan eksploitasi lanjutan."
        ),
        "recommendation": (
            "Wajibkan TLS 1.2+ dengan cipher kuat. "
            "Hapus banner server dan stack trace produksi. "
            "Enkripsi data sensitif saat disimpan dan ditransmisikan. "
            "Hindari logging data sensitif."
        ),
        "vulnerableCode": "res.setHeader('Server', 'Apache/2.4.41 (Ubuntu)');\nres.send(err.stack);",
        "secureCode": "res.removeHeader('Server');\nres.status(500).send('Terjadi kesalahan.');",
        "cweReference": "CWE-200: Exposure of Sensitive Information to an Unauthorized Actor",
        "owaspReference": "OWASP A02:2021 - Cryptographic Failures",
    },
}

LABEL_TO_OWASP = {
    "sql_injection": "sql_injection",
    "xss": "xss",
    "broken_auth": "broken_auth",
    "security_misconfig": "security_misconfig",
    "sensitive_data": "sensitive_data",
}


def build_evidence(label: str, cr: CrawlResult, confidence: float) -> str:
    parts = []
    if label == "sql_injection":
        parts.append(f"Form terdeteksi: {cr.forms_count}")
        parts.append(f"Parameter URL: {cr.query_param_count}")
        parts.append(f"Input field: {cr.inputs_count}")
    elif label == "xss":
        parts.append(f"Inline script: {cr.inline_scripts}")
        parts.append(f"Eval(): {'ya' if cr.has_eval else 'tidak'}")
        parts.append(f"innerHTML: {'ya' if cr.has_inner_html else 'tidak'}")
        parts.append(f"CSP header: {'ada' if cr.has_csp else 'tidak ada'}")
    elif label == "broken_auth":
        parts.append(f"Login form: {'ya' if cr.has_login_form else 'tidak'}")
        parts.append(f"Cookie lemah: {cr.cookies_without_secure + cr.cookies_without_httponly}")
        parts.append(f"HSTS: {'ada' if cr.has_hsts else 'tidak ada'}")
        parts.append(f"Old crypto: {'ya' if cr.has_old_crypto_ref else 'tidak'}")
    elif label == "security_misconfig":
        missing = []
        if not cr.has_csp: missing.append("CSP")
        if not cr.has_hsts: missing.append("HSTS")
        if not cr.has_x_frame: missing.append("X-Frame-Options")
        if not cr.has_x_content_type: missing.append("X-Content-Type-Options")
        if not cr.has_referrer_policy: missing.append("Referrer-Policy")
        parts.append(f"Header hilang: {', '.join(missing) if missing else 'tidak ada'}")
        parts.append(f"Server banner: '{cr.server_header or 'tidak ada'}'")
        parts.append(f"Directory listing: {'ya' if cr.directory_listing else 'tidak'}")
    elif label == "sensitive_data":
        parts.append(f"HTTPS: {'ya' if cr.is_https else 'tidak'}")
        parts.append(f"Server header: '{cr.server_header or 'tidak ada'}'")
        parts.append(f"Stack trace: {'ya' if cr.exposes_stack else 'tidak'}")
        parts.append(f"Old crypto: {'ya' if cr.has_old_crypto_ref else 'tidak'}")

    parts.append(f"Confidence ML: {confidence:.1f}%")
    return " | ".join(parts)


def build_additional_vulns(cr: CrawlResult, model_name: str) -> list:
    """Bangun temuan tambahan berbasis pemeriksaan deterministik header HTTP nyata."""
    vulns = []
    import uuid

    missing_headers = []
    if not cr.has_csp: missing_headers.append("Content-Security-Policy")
    if not cr.has_hsts and cr.is_https: missing_headers.append("Strict-Transport-Security")
    if not cr.has_x_frame: missing_headers.append("X-Frame-Options")
    if not cr.has_x_content_type: missing_headers.append("X-Content-Type-Options")
    if not cr.has_referrer_policy: missing_headers.append("Referrer-Policy")

    if missing_headers:
        severity = "Tinggi" if (not cr.has_csp and not cr.has_hsts) else "Sedang"
        vulns.append({
            "id": "vuln-" + str(uuid.uuid4())[:8],
            "title": "Missing Security Header",
            "owaspCategory": "A05 - Security Misconfiguration",
            "severity": severity,
            "confidence": 95.0,
            "status": "Terbuka",
            "url": cr.final_url,
            "description": f"Server tidak mengirimkan header keamanan: {', '.join(missing_headers)}.",
            "attackVector": f"Penyerang memanfaatkan ketiadaan {missing_headers[0]} untuk clickjacking atau downgrade koneksi.",
            "impact": "Clickjacking, MIME-type confusion, dan serangan downgrade HTTPS.",
            "recommendation": f"Tambahkan header: {', '.join(missing_headers)} pada konfigurasi server.",
            "vulnerableCode": "# Response header saat ini:\n# (header keamanan tidak ditemukan)",
            "secureCode": "\n".join([
                "Strict-Transport-Security: max-age=31536000; includeSubDomains",
                "Content-Security-Policy: default-src 'self'",
                "X-Frame-Options: DENY",
                "X-Content-Type-Options: nosniff",
                "Referrer-Policy: no-referrer",
            ]),
            "cweReference": "CWE-693: Protection Mechanism Failure",
            "owaspReference": "OWASP A05:2021 - Security Misconfiguration",
            "evidence": f"Header hilang (diverifikasi dari response HTTP nyata): {', '.join(missing_headers)}",
            "modelUsed": model_name,
        })

    if cr.cookies_without_secure > 0 or cr.cookies_without_httponly > 0:
        vulns.append({
            "id": "vuln-" + str(uuid.uuid4())[:8],
            "title": "Weak Cookie",
            "owaspCategory": "A07 - Identification and Authentication Failures",
            "severity": "Sedang",
            "confidence": 90.0,
            "status": "Terbuka",
            "url": cr.final_url,
            "description": (
                f"Ditemukan {cr.total_cookies} cookie, "
                f"{cr.cookies_without_secure} tanpa Secure, "
                f"{cr.cookies_without_httponly} tanpa HttpOnly, "
                f"{cr.cookies_without_samesite} tanpa SameSite."
            ),
            "attackVector": "Cookie dapat dibaca melalui JavaScript (XSS) atau dikirim melalui koneksi HTTP tidak terenkripsi.",
            "impact": "Pembajakan sesi aktif pengguna.",
            "recommendation": "Setel atribut Secure, HttpOnly, SameSite=Strict pada seluruh cookie sesi.",
            "vulnerableCode": "Set-Cookie: session=abc123",
            "secureCode": "Set-Cookie: session=abc123; Secure; HttpOnly; SameSite=Strict; Max-Age=3600",
            "cweReference": "CWE-614: Sensitive Cookie Without Secure Attribute",
            "owaspReference": "OWASP A07:2021 - Identification and Authentication Failures",
            "evidence": (
                f"Diverifikasi dari Set-Cookie response header: "
                f"{cr.cookies_without_secure} cookie tanpa Secure, "
                f"{cr.cookies_without_httponly} tanpa HttpOnly."
            ),
            "modelUsed": model_name,
        })

    if cr.directory_listing:
        vulns.append({
            "id": "vuln-" + str(uuid.uuid4())[:8],
            "title": "Directory Listing",
            "owaspCategory": "A05 - Security Misconfiguration",
            "severity": "Rendah",
            "confidence": 88.0,
            "status": "Terbuka",
            "url": cr.final_url,
            "description": "Directory listing aktif, memungkinkan penyerang melihat daftar berkas.",
            "attackVector": "Mengakses path direktori mengembalikan daftar berkas dan folder.",
            "impact": "Paparan struktur direktori, berkas backup, atau file konfigurasi sensitif.",
            "recommendation": "Nonaktifkan directory listing (Options -Indexes / autoindex off).",
            "vulnerableCode": "Options +Indexes",
            "secureCode": "Options -Indexes\n# nginx:\nautoindex off;",
            "cweReference": "CWE-538: File and Directory Information Exposure",
            "owaspReference": "OWASP A05:2021 - Security Misconfiguration",
            "evidence": "Response HTML mengandung signature 'Index of /' atau 'Parent Directory'.",
            "modelUsed": model_name,
        })

    if cr.has_redirect_param:
        vulns.append({
            "id": "vuln-" + str(uuid.uuid4())[:8],
            "title": "Open Redirect",
            "owaspCategory": "A01 - Broken Access Control",
            "severity": "Rendah",
            "confidence": 75.0,
            "status": "Terbuka",
            "url": cr.final_url,
            "description": "Parameter URL memungkinkan redirect ke domain eksternal tanpa validasi.",
            "attackVector": "Penyerang menyisipkan URL berbahaya pada parameter redirect untuk phishing.",
            "impact": "Phishing yang memanfaatkan kepercayaan terhadap domain sah.",
            "recommendation": "Gunakan whitelist domain untuk redirect.",
            "vulnerableCode": "res.redirect(req.query.next);",
            "secureCode": "if (isAllowedRedirect(req.query.next)) res.redirect(req.query.next);\nelse res.redirect('/');",
            "cweReference": "CWE-601: URL Redirection to Untrusted Site",
            "owaspReference": "OWASP A01:2021 - Broken Access Control",
            "evidence": f"Parameter redirect terdeteksi pada URL: {cr.final_url}",
            "modelUsed": model_name,
        })

    if cr.server_header and cr.server_info_length > 5:
        vulns.append({
            "id": "vuln-" + str(uuid.uuid4())[:8],
            "title": "Server Information Disclosure",
            "owaspCategory": "A05 - Security Misconfiguration",
            "severity": "Informasi",
            "confidence": 95.0,
            "status": "Terbuka",
            "url": cr.final_url,
            "description": f"Header Server membocorkan: '{cr.server_header}'.",
            "attackVector": "Membaca header Server dari response untuk mencari CVE yang cocok.",
            "impact": "Memudahkan eksploitasi terhadap kerentanan versi spesifik.",
            "recommendation": "Sembunyikan banner server (server_tokens off / ServerTokens Prod).",
            "vulnerableCode": f"Server: {cr.server_header}",
            "secureCode": "# nginx:\nserver_tokens off;\n# Apache:\nServerTokens Prod",
            "cweReference": "CWE-200: Exposure of Sensitive Information",
            "owaspReference": "OWASP A05:2021 - Security Misconfiguration",
            "evidence": f"Header Server aktual: '{cr.server_header}'",
            "modelUsed": model_name,
        })

    return vulns


def calculate_security_score(vulns: list) -> int:
    weight = {"Kritis": 22, "Tinggi": 14, "Sedang": 7, "Rendah": 3, "Informasi": 1}
    penalty = sum(
        weight.get(v["severity"], 3) * (0.5 + v["confidence"] / 200)
        for v in vulns
    )
    return max(0, min(100, round(100 - penalty)))


def build_scan_report(
    url: str,
    model_name: str,
    cr: CrawlResult,
    prediction: PredictionResult,
    features: dict,
    user_id: str = "user-001",
    user_name: str = "Pengguna",
) -> dict:
    """
    Susun laporan scan lengkap dari crawl + ML result.
    """
    import uuid

    now = datetime.utcnow().isoformat() + "Z"
    scan_id = "scan-" + str(uuid.uuid4())[:12]

    vulns = []

    # Tambahkan kerentanan dari prediksi ML
    for label, meta in VULN_META.items():
        conf = prediction.confidence_scores[label]
        if prediction.predictions[label] == 1:
            sev = _severity(label, conf)
            evidence = build_evidence(label, cr, conf)
            vuln = {
                "id": "vuln-" + str(uuid.uuid4())[:8],
                "title": meta["title"],
                "owaspCategory": meta["owaspCategory"],
                "severity": sev,
                "confidence": conf,
                "status": "Terbuka",
                "url": cr.final_url,
                "description": meta["description"] + f" Confidence AI: {conf:.1f}%.",
                "attackVector": meta["attackVector"],
                "impact": meta["impact"],
                "recommendation": meta["recommendation"],
                "vulnerableCode": meta["vulnerableCode"],
                "secureCode": meta["secureCode"],
                "cweReference": meta["cweReference"],
                "owaspReference": meta["owaspReference"],
                "evidence": evidence,
                "modelUsed": model_name,
            }
            vulns.append(vuln)

    # Tambahkan temuan deterministik dari header HTTP nyata
    additional = build_additional_vulns(cr, model_name)
    # Dedup berdasarkan title
    existing_titles = {v["title"] for v in vulns}
    for av in additional:
        if av["title"] not in existing_titles:
            vulns.append(av)
            existing_titles.add(av["title"])

    score = calculate_security_score(vulns)

    if score >= 90:
        score_category = "Sangat Aman"
    elif score >= 75:
        score_category = "Aman"
    elif score >= 50:
        score_category = "Perlu Perhatian"
    else:
        score_category = "Berisiko Tinggi"

    summary = {
        "pagesScanned": cr.pages_crawled,
        "formsFound": cr.forms_count,
        "paramsFound": cr.query_param_count,
        "scriptsFound": cr.inline_scripts + cr.external_scripts,
        "cookiesFound": cr.total_cookies,
        "headersAnalyzed": 8,
        "durationMs": round(cr.response_time_ms),
    }

    feature_snapshot = {k: round(v, 4) if isinstance(v, float) else v for k, v in features.items()}

    return {
        "id": scan_id,
        "url": url,
        "finalUrl": cr.final_url,
        "userId": user_id,
        "userName": user_name,
        "status": "Selesai",
        "createdAt": now,
        "completedAt": now,
        "score": score,
        "scoreCategory": score_category,
        "modelUsed": model_name,
        "summary": summary,
        "vulnerabilities": vulns,
        "featureSnapshot": feature_snapshot,
        "mlProbabilities": prediction.confidence_scores,
        "crawlInfo": {
            "statusCode": cr.status_code,
            "isHttps": cr.is_https,
            "serverHeader": cr.server_header,
            "responseTimeMs": cr.response_time_ms,
            "pagesVisited": cr.pages_crawled,
        },
        "error": cr.error,
    }
