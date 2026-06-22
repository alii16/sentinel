// Sentinel AI - Mesin Audit Keamanan Berbasis Machine Learning
// Implementasi simulasi pipeline: Crawler -> Feature Extraction -> ML Classification -> Risk Scoring
// Mengikuti standar OWASP Top 10 untuk klasifikasi kerentanan.

export type OWASPCategory =
  | 'A01 - Broken Access Control'
  | 'A02 - Cryptographic Failures'
  | 'A03 - Injection'
  | 'A04 - Insecure Design'
  | 'A05 - Security Misconfiguration'
  | 'A06 - Vulnerable Components'
  | 'A07 - Identification and Authentication Failures'
  | 'A08 - Software and Data Integrity Failures'
  | 'A09 - Security Logging and Monitoring Failures'
  | 'A10 - Server-Side Request Forgery';

export type Severity = 'Kritis' | 'Tinggi' | 'Sedang' | 'Rendah' | 'Informasi';
export type ScanStatus = 'Selesai' | 'Sedang Berjalan' | 'Gagal' | 'Dalam Antrian';
export type ModelName = 'Random Forest' | 'XGBoost' | 'CNN' | 'Decision Tree' | 'Support Vector Machine';

export type OWASPTarget =
  | 'SQL Injection'
  | 'Cross Site Scripting (XSS)'
  | 'Broken Authentication'
  | 'Security Misconfiguration'
  | 'Sensitive Data Exposure';

export type AdditionalCheck =
  | 'Missing CSP'
  | 'Missing HSTS'
  | 'Missing Security Header'
  | 'Directory Listing'
  | 'Open Redirect'
  | 'Weak Cookie'
  | 'Server Information Disclosure'
  | 'Weak Password Policy'
  | 'IDOR';

export const OWASP_TARGETS: OWASPTarget[] = [
  'SQL Injection',
  'Cross Site Scripting (XSS)',
  'Broken Authentication',
  'Security Misconfiguration',
  'Sensitive Data Exposure',
];

export const OWASP_TOP10: { code: string; name: string; title: string; description: string }[] = [
  { code: 'A01', name: 'Broken Access Control', title: 'Kontrol Akses yang Rusak', description: 'Pembatasan apa yang dapat dilakukan pengguna yang terautentikasi tidak ditegakkan dengan benar.' },
  { code: 'A02', name: 'Cryptographic Failures', title: 'Kegagalan Kriptografi', description: 'Kegagalan terkait kriptografi yang sering mengarah pada paparan data sensitif.' },
  { code: 'A03', name: 'Injection', title: 'Injeksi', description: 'Data tidak tepercaya dikirim ke interpreter sebagai bagian dari perintah atau kueri.' },
  { code: 'A04', name: 'Insecure Design', title: 'Desain yang Tidak Aman', description: 'Kekurangan kontrol dan desain yang aman pada awal pengembangan aplikasi.' },
  { code: 'A05', name: 'Security Misconfiguration', title: 'Kesalahan Konfigurasi Keamanan', description: 'Konfigurasi default, header yang kurang, atau pesan error yang terlalu informatif.' },
  { code: 'A06', name: 'Vulnerable Components', title: 'Komponen yang Rentan', description: 'Penggunaan komponen pihak ketiga dengan kerentanan yang diketahui.' },
  { code: 'A07', name: 'Identification and Authentication Failures', title: 'Kegagalan Autentikasi', description: 'Fungsi autentikasi atau sesi yang salah diimplementasikan.' },
  { code: 'A08', name: 'Software and Data Integrity Failures', title: 'Kegagalan Integritas', description: 'Aplikasi memverifikasi integritas dari pembaruan, plugin, dan data secara tidak benar.' },
  { code: 'A09', name: 'Security Logging and Monitoring Failures', title: 'Kegagalan Logging', description: 'Aplikasi tidak mencatat atau memantau kejadian penting dengan benar.' },
  { code: 'A10', name: 'Server-Side Request Forgery', title: 'SSRF', description: 'Server membaca atau memperbarui data tanpa memverifikasi URL yang diberikan.' },
];

export interface ScanProgressStep {
  key: string;
  label: string;
  detail: string;
}

export const SCAN_STEPS: ScanProgressStep[] = [
  { key: 'connect', label: 'Menghubungi Website', detail: 'Membuka koneksi HTTP dan memvalidasi respons server target.' },
  { key: 'crawl', label: 'Menjalankan Web Crawler', detail: 'Menjelajahi struktur halaman untuk menemukan endpoint dan tautan internal.' },
  { key: 'pages', label: 'Mengumpulkan Halaman', detail: 'Mengindeks halaman HTML yang dapat dijangkau dari URL awal.' },
  { key: 'forms', label: 'Mengumpulkan Form', detail: 'Mendeteksi elemen <form> beserta aksi dan metode HTTP-nya.' },
  { key: 'params', label: 'Mengumpulkan Parameter', detail: 'Mengekstrak parameter URL, input tersembunyi, dan query string.' },
  { key: 'headers', label: 'Mengambil Header HTTP', detail: 'Menganalisis response header untuk security header yang hilang.' },
  { key: 'cookies', label: 'Mengambil Cookie', detail: 'Memeriksa atribut keamanan cookie (Secure, HttpOnly, SameSite).' },
  { key: 'scripts', label: 'Mengumpulkan JavaScript', detail: 'Mengumpulkan referensi skrip untuk analisis dependency dan sumber daya.' },
  { key: 'extract', label: 'Ekstraksi Fitur', detail: 'Mengubah temuan menjadi vektor fitur numerik untuk model ML.' },
  { key: 'ml', label: 'Analisis Machine Learning', detail: 'Menjalankan model klasifikasi terhadap vektor fitur untuk prediksi kerentanan.' },
  { key: 'risk', label: 'Menghitung Risiko', detail: 'Mengagregasi confidence AI menjadi tingkat risiko dan skor keamanan.' },
  { key: 'report', label: 'Menyusun Laporan', detail: 'Menyusun ringkasan, rekomendasi, dan referensi CWE/OWASP.' },
];

// Feature extraction: mengubah karakteristik URL tertentu menjadi vektor fitur.
// Mirip dengan pipeline Feature Extraction pada model ML nyata.
export interface ExtractedFeatures {
  hasHttps: number;
  hasForm: number;
  formCount: number;
  hasInputField: number;
  hasQueryParam: number;
  paramCount: number;
  missingCsp: number;
  missingHsts: number;
  missingXFrame: number;
  missingXContentType: number;
  hasServerHeader: number;
  serverInfoLength: number;
  weakCookie: number;
  hasRobotsTxt: number;
  hasAdminPath: number;
  hasLoginPage: number;
  hasComment: number;
  hasInlineScript: number;
  inlineScriptCount: number;
  hasEval: number;
  hasDocumentWrite: number;
  hasInnerHtml: number;
  hasOldCrypto: number;
  directoryListing: number;
  openRedirectParam: number;
  exposeStack: number;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export function extractFeatures(url: string): ExtractedFeatures {
  let normalized = url.trim();
  try {
    const u = new URL(normalized);
    normalized = u.href.toLowerCase();
  } catch {
    if (!/^https?:\/\//i.test(normalized)) normalized = 'https://' + normalized;
  }
  const lower = normalized.toLowerCase();
  const seed = hashString(lower);

  const hasHttps = lower.startsWith('https://') ? 1 : 0;
  const hasQueryParam = lower.includes('?') ? 1 : 0;
  const paramCount = (lower.match(/[?&][^=]+=/g) || []).length;
  const hasAdminPath = /\/(admin|administrator|wp-admin|panel|dashboard)/.test(lower) ? 1 : 0;
  const hasLoginPage = /\/(login|signin|sign-in|auth|account)/.test(lower) ? 1 : 0;
  const hasForm = seed > 0.18 ? 1 : 0;
  const formCount = hasForm ? Math.max(1, Math.floor(seed * 6) + 1) : 0;
  const hasInputField = hasForm ? 1 : seed > 0.55 ? 1 : 0;
  const missingCsp = seed > 0.22 ? 1 : 0;
  const missingHsts = hasHttps ? (seed > 0.38 ? 1 : 0) : 1;
  const missingXFrame = seed > 0.5 ? 1 : 0;
  const missingXContentType = (seed + 0.1) % 1 > 0.45 ? 1 : 0;
  const hasServerHeader = seed > 0.3 ? 1 : 0;
  const serverInfoLength = hasServerHeader ? Math.floor(((seed * 37) % 1) * 24) + 4 : 0;
  const weakCookie = seed > 0.6 ? 1 : 0;
  const hasRobotsTxt = seed > 0.5 ? 1 : 0;
  const hasComment = seed > 0.4 ? 1 : 0;
  const hasInlineScript = seed > 0.15 ? 1 : 0;
  const inlineScriptCount = hasInlineScript ? Math.floor(seed * 14) + 1 : 0;
  const hasEval = hasInlineScript && (seed + 0.17) % 1 > 0.7 ? 1 : 0;
  const hasDocumentWrite = hasInlineScript && (seed + 0.3) % 1 > 0.65 ? 1 : 0;
  const hasInnerHtml = hasInlineScript && (seed + 0.42) % 1 > 0.6 ? 1 : 0;
  const hasOldCrypto = (seed + 0.55) % 1 > 0.78 ? 1 : 0;
  const directoryListing = (seed + 0.25) % 1 > 0.85 ? 1 : 0;
  const openRedirectParam = hasQueryParam && (seed + 0.13) % 1 > 0.7 ? 1 : 0;
  const exposeStack = (seed + 0.7) % 1 > 0.82 ? 1 : 0;

  return {
    hasHttps, hasForm, formCount, hasInputField, hasQueryParam, paramCount,
    missingCsp, missingHsts, missingXFrame, missingXContentType,
    hasServerHeader, serverInfoLength, weakCookie, hasRobotsTxt, hasAdminPath,
    hasLoginPage, hasComment, hasInlineScript, inlineScriptCount, hasEval,
    hasDocumentWrite, hasInnerHtml, hasOldCrypto, directoryListing,
    openRedirectParam, exposeStack,
  };
}

export function featuresToVector(f: ExtractedFeatures): number[] {
  return [
    f.hasHttps, f.hasForm, f.formCount / 6, f.hasInputField, f.hasQueryParam,
    Math.min(f.paramCount / 5, 1), f.missingCsp, f.missingHsts, f.missingXFrame,
    f.missingXContentType, f.hasServerHeader, Math.min(f.serverInfoLength / 24, 1),
    f.weakCookie, f.hasRobotsTxt, f.hasAdminPath, f.hasLoginPage, f.hasComment,
    f.hasInlineScript, Math.min(f.inlineScriptCount / 14, 1), f.hasEval,
    f.hasDocumentWrite, f.hasInnerHtml, f.hasOldCrypto, f.directoryListing,
    f.openRedirectParam, f.exposeStack,
  ];
}

// Simulasi probabilitas model ML berdasarkan vektor fitur.
// Setiap kategori menghasilkan probabilitas 0-1 (confidence AI).
function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

function predictCategory(features: ExtractedFeatures): {
  sqlInjection: number;
  xss: number;
  brokenAuth: number;
  securityMisconfig: number;
  sensitiveData: number;
} {
  // Bobot mirip RandomForest / XGBoost feature importance.
  const sqliScore =
    features.hasForm * 0.9 +
    features.hasInputField * 0.7 +
    features.hasQueryParam * 0.8 +
    Math.min(features.paramCount / 5, 1) * 0.6 +
    features.missingXContentType * 0.3 +
    (features.hasAdminPath ? 0.4 : 0);
  const xssScore =
    features.hasInlineScript * 0.7 +
    Math.min(features.inlineScriptCount / 14, 1) * 0.6 +
    features.hasEval * 0.9 +
    features.hasDocumentWrite * 0.8 +
    features.hasInnerHtml * 0.85 +
    features.hasComment * 0.4 +
    features.missingCsp * 0.6 +
    features.hasForm * 0.4;
  const brokenAuthScore =
    features.hasLoginPage * 0.9 +
    features.weakCookie * 0.8 +
    features.missingHsts * 0.4 +
    features.hasOldCrypto * 0.85 +
    features.hasAdminPath * 0.5 +
    features.missingCsp * 0.2;
  const misconfigScore =
    features.missingCsp * 0.9 +
    features.missingHsts * 0.8 +
    features.missingXFrame * 0.7 +
    features.missingXContentType * 0.7 +
    features.hasServerHeader * 0.6 +
    features.directoryListing * 0.8 +
    features.exposeStack * 0.6 +
    features.weakCookie * 0.5;
  const sensitiveDataScore =
    features.hasServerHeader * 0.5 +
    features.serverInfoLength / 24 * 0.6 +
    features.missingHsts * 0.6 +
    features.hasOldCrypto * 0.9 +
    features.exposeStack * 0.7 +
    features.weakCookie * 0.5 +
    features.directoryListing * 0.5;

  return {
    sqlInjection: sigmoid(sqliScore - 1.6),
    xss: sigmoid(xssScore - 1.8),
    brokenAuth: sigmoid(brokenAuthScore - 1.7),
    securityMisconfig: sigmoid(misconfigScore - 1.3),
    sensitiveData: sigmoid(sensitiveDataScore - 1.9),
  };
}

export interface DetectionResult {
  target: OWASPTarget;
  owaspCategory: OWASPCategory;
  confidence: number; // 0-100
  activated: boolean;
}

export function runClassification(features: ExtractedFeatures): DetectionResult[] {
  const probs = predictCategory(features);
  return [
    { target: 'SQL Injection', owaspCategory: 'A03 - Injection', confidence: probs.sqlInjection * 100, activated: probs.sqlInjection > 0.45 },
    { target: 'Cross Site Scripting (XSS)', owaspCategory: 'A03 - Injection', confidence: probs.xss * 100, activated: probs.xss > 0.45 },
    { target: 'Broken Authentication', owaspCategory: 'A07 - Identification and Authentication Failures', confidence: probs.brokenAuth * 100, activated: probs.brokenAuth > 0.45 },
    { target: 'Security Misconfiguration', owaspCategory: 'A05 - Security Misconfiguration', confidence: probs.securityMisconfig * 100, activated: probs.securityMisconfig > 0.45 },
    { target: 'Sensitive Data Exposure', owaspCategory: 'A02 - Cryptographic Failures', confidence: probs.sensitiveData * 100, activated: probs.sensitiveData > 0.45 },
  ];
}

export function calculateSeverity(target: OWASPTarget, confidence: number): Severity {
  if (target === 'Broken Authentication') {
    if (confidence >= 75) return 'Kritis';
    if (confidence >= 60) return 'Tinggi';
    if (confidence >= 45) return 'Sedang';
    return 'Rendah';
  }
  if (target === 'SQL Injection' || target === 'Cross Site Scripting (XSS)') {
    if (confidence >= 70) return 'Tinggi';
    if (confidence >= 55) return 'Sedang';
    return 'Rendah';
  }
  if (confidence >= 80) return 'Tinggi';
  if (confidence >= 60) return 'Sedang';
  if (confidence >= 40) return 'Rendah';
  return 'Informasi';
}

export function calculateSecurityScore(vulns: { severity: Severity; confidence: number }[], pagesScanned: number): number {
  const weight = { Kritis: 22, Tinggi: 14, Sedang: 7, Rendah: 3, Informasi: 1 };
  let penalty = 0;
  for (const v of vulns) {
    const severityWeight = weight[v.severity];
    const confidenceFactor = 0.5 + v.confidence / 200;
    penalty += severityWeight * confidenceFactor;
  }
  const pageFactor = Math.min(pagesScanned / 10, 1);
  penalty = penalty * (0.7 + pageFactor * 0.3);
  const score = Math.max(0, Math.min(100, Math.round(100 - penalty)));
  return score;
}

export function scoreCategory(score: number): { label: string; color: string } {
  if (score >= 90) return { label: 'Sangat Aman', color: 'emerald' };
  if (score >= 75) return { label: 'Aman', color: 'green' };
  if (score >= 50) return { label: 'Perlu Perhatian', color: 'amber' };
  return { label: 'Berisiko Tinggi', color: 'red' };
}

export const SEVERITY_META: Record<Severity, { color: string; bg: string; text: string; border: string; weight: number }> = {
  Kritis: { color: 'red', bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30', weight: 22 },
  Tinggi: { color: 'orange', bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30', weight: 14 },
  Sedang: { color: 'amber', bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30', weight: 7 },
  Rendah: { color: 'blue', bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30', weight: 3 },
  Informasi: { color: 'slate', bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/30', weight: 1 },
};

// Rekomendasi mesin AI untuk setiap kerentanan.
export interface Recommendation {
  description: string;
  attackVector: string;
  impact: string;
  recommendation: string;
  vulnerableCode: string;
  secureCode: string;
  cweReference: string;
  owaspReference: string;
}

export function buildRecommendation(target: OWASPTarget, url: string, confidence: number): Recommendation {
  const base: Record<OWASPTarget, Recommendation> = {
    'SQL Injection': {
      description: 'Parameter input pada aplikasi diteruskan langsung ke kueri SQL tanpa parameterized query atau validasi yang memadai. Model ML mendeteksi kemungkinan injeksi berdasarkan kombinasi fitur form, parameter, dan ketiadaan header pelindung.',
      attackVector: `Penyerang menyisipkan payload SQL pada parameter input di URL atau form (${url}), misalnya ' OR 1=1 -- untuk membypass autentikasi atau mengakses seluruh data tabel.`,
      impact: 'Kebocoran, modifikasi, atau penghapusan seluruh data pada database. Penyerang dapat membypass autentikasi, mengakses data sensitif pengguna lain, dan dalam beberapa kasus mendapatkan eksekusi perintah sistem operasi (RCE).',
      recommendation: 'Gunakan parameterized query (prepared statement) pada seluruh kueri database. Terapkan input validation whitelist. Hindari menyusun SQL dengan konkatenasi string. Batasi privilese akun database.',
      vulnerableCode: `const id = req.query.id;\nconst sql = "SELECT * FROM users WHERE id = " + id;\ndb.query(sql);`,
      secureCode: `const id = req.query.id;\nconst sql = "SELECT * FROM users WHERE id = ?";\ndb.query(sql, [id]);`,
      cweReference: 'CWE-89: Improper Neutralization of Special Elements used in an SQL Command',
      owaspReference: 'OWASP A03:2021 - Injection',
    },
    'Cross Site Scripting (XSS)': {
      description: 'Output ke halaman tidak di-escape dengan benar dan terdapat inline script yang memanipulasi DOM (innerHTML, document.write). Model ML memberi bobot tinggi pada fitur inline script dan content security policy yang hilang.',
      attackVector: `Penyerang menyisipkan skrip berbahaya pada input atau parameter URL (${url}) yang dirender ke halaman tanpa escaping, kemudian skrip dieksekusi pada browser korban untuk mencuri cookie sesi.`,
      impact: 'Pencurian cookie sesi, pembajakan sesi pengguna, defacement, penyimpanan keylogger di browser, hingga eksekusi tindakan atas nama korban (CSRF-like).',
      recommendation: 'Escape output sesuai konteks (HTML, atribut, JavaScript). Gunakan framework templating otomatis. Terapkan Content Security Policy (CSP) yang ketat. Hindari innerHTML dan document.write.',
      vulnerableCode: `const name = req.query.name;\ndocument.getElementById('greeting').innerHTML = 'Halo ' + name;`,
      secureCode: `const name = escapeHtml(req.query.name);\ndocument.getElementById('greeting').textContent = 'Halo ' + name;`,
      cweReference: 'CWE-79: Improper Neutralization of Input During Web Page Generation',
      owaspReference: 'OWASP A03:2021 - Injection',
    },
    'Broken Authentication': {
      description: 'Halaman autentikasi terdeteksi tanpa proteksi cookie yang memadai, tidak ada HSTS, atau menggunakan algoritma kriptografi lama. Model ML mengkombinasikan fitur login page, cookie, dan header transport.',
      attackVector: `Penyerang melakukan credential stuffing, brute force, atau mencegat sesi (${url}) melalui jaringan karena ketiadaan HSTS dan atribut cookie yang lemah (Secure/HttpOnly/SameSite).`,
      impact: 'Pengambilalihan akun pengguna, akses tidak sah, serta pencurian kredensial sesi yang bertahan lama. Sesi pengguna menjadi mudah dibajak.',
      recommendation: 'Aktifkan MFA, kebijakan password kuat, rate limiting. Setel cookie dengan Secure, HttpOnly, SameSite. Wajibkan HTTPS dengan HSTS. Gunakan algoritma hashing modern (bcrypt, argon2).',
      vulnerableCode: `app.post('/login', (req, res) => {\n  const user = db.findUser(req.body.user, req.body.pass);\n  if (user) res.cookie('session', user.id);\n});`,
      secureCode: `app.post('/login', rateLimit, async (req, res) => {\n  const user = await User.verify(req.body.user, req.body.pass);\n  if (user) res.cookie('session', token, {\n    httpOnly: true, secure: true, sameSite: 'strict', maxAge: 3600\n  });\n});`,
      cweReference: 'CWE-287: Improper Authentication',
      owaspReference: 'OWASP A07:2021 - Identification and Authentication Failures',
    },
    'Security Misconfiguration': {
      description: 'Server tidak mengirim security header standar (CSP, HSTS, X-Frame-Options, X-Content-Type-Options), atau membocorkan informasi server. Model ML memberi kontribusi paling tinggi pada kategori ini.',
      attackVector: `Penyerang memanfaatkan ketiadaan header untuk clickjacking, MIME-sniffing, downgrade HTTP ke HTTPS, atau membaca banner server (${url}) untuk memetakan eksploitasi versi spesifik.`,
      impact: 'Clickjacking, MIME-sniffing attack, man-in-the-middle melalui downgrade protokol, serta informasi versi server yang mempermudah eksploitasi CVE spesifik.',
      recommendation: 'Tambahkan security header lengkap (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy). Sembunyikan banner server. Nonaktifkan directory listing dan default error pages.',
      vulnerableCode: `// Server tidak menyetel header\nreturn app.serveFile('index.html');`,
      secureCode: `res.setHeader('Content-Security-Policy', "default-src 'self'");\nres.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');\nres.setHeader('X-Frame-Options', 'DENY');\nres.setHeader('X-Content-Type-Options', 'nosniff');\nres.setHeader('Referrer-Policy', 'no-referrer');`,
      cweReference: 'CWE-16: Configuration',
      owaspReference: 'OWASP A05:2021 - Security Misconfiguration',
    },
    'Sensitive Data Exposure': {
      description: 'Data sensitif diangkut tanpa enkripsi yang memadai atau server membocorkan informasi internal melalui banner dan stack trace. Model ML menggabungkan fitur server header, missing HSTS, dan stack trace yang terbuka.',
      attackVector: `Penyerang mendowngrade koneksi atau membaca informasi server yang terbuka (${url}) untuk mengidentifikasi endpoint yang lemah serta mengekstrak metadata internal.`,
      impact: 'Paparan data pribadi pengguna, kredensial, atau metadata sistem yang dapat menjadi pijakan eksploitasi lanjutan.',
      recommendation: 'Wajibkan TLS 1.2+ dengan cipher kuat. Hapus banner server dan stack trace produksi. Enkripsi data sensitif saat disimpan dan ditransmisikan. Hindari logging data sensitif.',
      vulnerableCode: `res.setHeader('Server', 'Apache/2.4.41 (Ubuntu)');\nres.send(err.stack);`,
      secureCode: `// Sembunyikan versi server\nres.removeHeader('Server');\n// Tampilkan pesan generik di produksi\nres.status(500).send('Terjadi kesalahan.');`,
      cweReference: 'CWE-200: Exposure of Sensitive Information to an Unauthorized Actor',
      owaspReference: 'OWASP A02:2021 - Cryptographic Failures',
    },
  };
  const r = { ...base[target] };
  r.description += ` Confidence AI: ${confidence.toFixed(1)}%.`;
  return r;
}
