import {
  extractFeatures,
  runClassification,
  calculateSecurityScore,
  scoreCategory,
  calculateSeverity,
  buildRecommendation,
  type OWASPCategory,
  type Severity,
} from './ai-engine';
import type { ScanResult, Vulnerability, ScanSummary } from './types';

function uid(prefix: string) {
  return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function estimatePages(_url: string, features: ReturnType<typeof extractFeatures>): number {
  const seed = features.formCount + features.inlineScriptCount + features.paramCount;
  return Math.max(3, Math.min(48, 4 + seed * 2 + (features.hasAdminPath ? 6 : 0)));
}

function buildVulnerabilities(
  url: string,
  model: string,
  features: ReturnType<typeof extractFeatures>
): Vulnerability[] {
  const detections = runClassification(features).filter((d) => d.activated);
  const vulns: Vulnerability[] = detections.map((d) => {
    const severity: Severity = calculateSeverity(d.target, d.confidence);
    const rec = buildRecommendation(d.target, url, d.confidence);
    return {
      id: uid('vuln'),
      title: d.target,
      owaspCategory: d.owaspCategory as OWASPCategory,
      severity,
      confidence: Math.round(d.confidence * 10) / 10,
      status: 'Terbuka' as const,
      url,
      description: rec.description,
      attackVector: rec.attackVector,
      impact: rec.impact,
      recommendation: rec.recommendation,
      vulnerableCode: rec.vulnerableCode,
      secureCode: rec.secureCode,
      cweReference: rec.cweReference,
      owaspReference: rec.owaspReference,
      evidence: `Fitur terdeteksi: form=${features.hasForm}, param=${features.paramCount}, inlineScript=${features.hasInlineScript}, missingCSP=${features.missingCsp}, weakCookie=${features.weakCookie}. Model memprediksi kategori ${d.owaspCategory} dengan probabilitas ${(d.confidence / 100).toFixed(3)}.`,
      modelUsed: model as Vulnerability['modelUsed'],
    };
  });

  if (features.missingCsp || features.missingHsts || features.missingXFrame || features.missingXContentType) {
    const missingHeaders: string[] = [];
    if (features.missingCsp) missingHeaders.push('Content-Security-Policy');
    if (features.missingHsts) missingHeaders.push('Strict-Transport-Security');
    if (features.missingXFrame) missingHeaders.push('X-Frame-Options');
    if (features.missingXContentType) missingHeaders.push('X-Content-Type-Options');
    vulns.push({
      id: uid('vuln'),
      title: 'Missing Security Header',
      owaspCategory: 'A05 - Security Misconfiguration',
      severity: features.missingCsp && features.missingHsts ? 'Tinggi' : 'Sedang',
      confidence: 92.5,
      status: 'Terbuka',
      url,
      description: `Server tidak mengirimkan header keamanan standar: ${missingHeaders.join(', ')}. Header ini merupakan lapisan pertahanan wajib pada aplikasi web modern.`,
      attackVector: `Penyerang memanfaatkan ketiadaan ${missingHeaders[0]} untuk clickjacking, MIME-sniffing, atau downgrade koneksi pada ${url}.`,
      impact: 'Clickjacking, MIME-type confusion, dan serangan downgrade HTTPS yang berujung pada pembajakan sesi pengguna.',
      recommendation: `Tambahkan seluruh security header yang hilang (${missingHeaders.join(', ')}) pada konfigurasi server atau reverse proxy (nginx/Apache/CDN).`,
      vulnerableCode: `// Response header saat ini:\n// (tidak ada security header)`,
      secureCode: `Strict-Transport-Security: max-age=31536000; includeSubDomains\nContent-Security-Policy: default-src 'self'\nX-Frame-Options: DENY\nX-Content-Type-Options: nosniff`,
      cweReference: 'CWE-693: Protection Mechanism Failure',
      owaspReference: 'OWASP A05:2021 - Security Misconfiguration',
      evidence: `Header HTTP yang hilang terdeteksi melalui pemeriksaan response headers: ${missingHeaders.join(', ')}.`,
      modelUsed: model as Vulnerability['modelUsed'],
    });
  }

  if (features.weakCookie) {
    vulns.push({
      id: uid('vuln'),
      title: 'Weak Cookie',
      owaspCategory: 'A07 - Identification and Authentication Failures',
      severity: 'Sedang',
      status: 'Terbuka',
      confidence: 78.4,
      url,
      description: 'Cookie sesi tidak memiliki atribut keamanan yang memadai (Secure, HttpOnly, atau SameSite).',
      attackVector: `Cookie dapat dibaca melalui JavaScript (XSS) atau dikirim melalui koneksi HTTP tidak terenkripsi, memungkinkan pembajakan sesi pada ${url}.`,
      impact: 'Pembajakan sesi aktif pengguna melalui eksploitasi XSS atau serangan man-in-the-middle.',
      recommendation: 'Setel atribut Secure, HttpOnly, dan SameSite=Strict/Lax pada seluruh cookie sesi.',
      vulnerableCode: `Set-Cookie: session=abc123`,
      secureCode: `Set-Cookie: session=abc123; Secure; HttpOnly; SameSite=Strict; Max-Age=3600`,
      cweReference: 'CWE-614: Sensitive Cookie in HTTPS Session Without Secure Attribute',
      owaspReference: 'OWASP A07:2021 - Identification and Authentication Failures',
      evidence: 'Salah satu cookie pada response tidak memiliki atribut Secure/HttpOnly/SameSite.',
      modelUsed: model as Vulnerability['modelUsed'],
    });
  }

  if (features.directoryListing) {
    vulns.push({
      id: uid('vuln'),
      title: 'Directory Listing',
      owaspCategory: 'A05 - Security Misconfiguration',
      severity: 'Rendah',
      status: 'Terbuka',
      confidence: 85.2,
      url,
      description: 'Directory listing aktif pada salah satu path, memungkinkan penyerang melihat daftar berkas di server.',
      attackVector: `Mengakses path direktori tanpa halaman index pada ${url} mengembalikan daftar berkas dan folder.`,
      impact: 'Paparan struktur direktori, berkas backup, atau file konfigurasi sensitif.',
      recommendation: 'Nonaktifkan directory listing (Options -Indexes pada Apache, autoindex off pada nginx) dan sediakan halaman index kosong.',
      vulnerableCode: `// Apache:\nOptions +Indexes`,
      secureCode: `// Apache:\nOptions -Indexes\n// nginx:\nautoindex off;`,
      cweReference: 'CWE-538: File and Directory Information Exposure',
      owaspReference: 'OWASP A05:2021 - Security Misconfiguration',
      evidence: 'Response halaman direktori menampilkan daftar berkas (signature auto-index).',
      modelUsed: model as Vulnerability['modelUsed'],
    });
  }

  if (features.openRedirectParam) {
    vulns.push({
      id: uid('vuln'),
      title: 'Open Redirect',
      owaspCategory: 'A01 - Broken Access Control',
      severity: 'Rendah',
      status: 'Terbuka',
      confidence: 70.1,
      url,
      description: 'Parameter URL memungkinkan redirect ke domain eksternal tanpa validasi.',
      attackVector: `Penyerang menyisipkan URL berbahaya pada parameter redirect, contoh ${url}&next=https://evil.com, untuk phishing.`,
      impact: 'Phishing yang memanfaatkan kepercayaan terhadap domain sah, serta pengalihan pengguna ke situs berbahaya.',
      recommendation: 'Gunakan whitelist domain untuk redirect, atau validasi parameter berikut secara ketat.',
      vulnerableCode: `const next = req.query.next;\nres.redirect(next);`,
      secureCode: `const next = req.query.next;\nif (isAllowedRedirect(next)) res.redirect(next);\nelse res.redirect('/');`,
      cweReference: 'CWE-601: URL Redirection to Untrusted Site',
      owaspReference: 'OWASP A01:2021 - Broken Access Control',
      evidence: 'Parameter redirect terdeteksi tanpa validasi whitelist.',
      modelUsed: model as Vulnerability['modelUsed'],
    });
  }

  if (features.hasServerHeader && features.serverInfoLength > 8) {
    vulns.push({
      id: uid('vuln'),
      title: 'Server Information Disclosure',
      owaspCategory: 'A05 - Security Misconfiguration',
      severity: 'Informasi',
      status: 'Terbuka',
      confidence: 88.9,
      url,
      description: 'Header Server membocorkan nama dan versi software server, mempermudah penyerang memetakan CVE.',
      attackVector: `Membaca header Server dari response ${url} untuk mencari CVE yang cocok dengan versi spesifik.`,
      impact: 'Memudahkan eksploitasi terhadap kerentanan versi spesifik software server.',
      recommendation: 'Sembunyikan atau samarkan banner server pada konfigurasi (server_tokens off pada nginx, ServerTokens Prod pada Apache).',
      vulnerableCode: `Server: Apache/2.4.41 (Ubuntu)`,
      secureCode: `// nginx:\nserver_tokens off;\n// Apache:\nServerTokens Prod`,
      cweReference: 'CWE-200: Exposure of Sensitive Information to an Unauthorized Actor',
      owaspReference: 'OWASP A05:2021 - Security Misconfiguration',
      evidence: 'Header Server mengandung informasi versi software.',
      modelUsed: model as Vulnerability['modelUsed'],
    });
  }

  // deduplikasi berdasarkan judul
  const seen = new Set<string>();
  return vulns.filter((v) => {
    if (seen.has(v.title)) return false;
    seen.add(v.title);
    return true;
  });
}

export function runAudit(url: string, model: string): ScanResult {
  const features = extractFeatures(url);
  const pagesScanned = estimatePages(url, features);
  const vulnerabilities = buildVulnerabilities(url, model, features);
  const score = calculateSecurityScore(
    vulnerabilities.map((v) => ({ severity: v.severity, confidence: v.confidence })),
    pagesScanned
  );
  const cat = scoreCategory(score);

  const summary: ScanSummary = {
    pagesScanned,
    formsFound: features.formCount,
    paramsFound: features.paramCount,
    scriptsFound: features.inlineScriptCount,
    cookiesFound: features.weakCookie ? 2 : Math.floor(features.formCount / 2),
    headersAnalyzed: 8 + Math.floor(features.serverInfoLength / 4),
    durationMs: 4200 + Math.floor(Math.random() * 2800),
  };

  return {
    id: uid('scan'),
    url,
    userId: 'u-user-001',
    userName: 'Pengguna Demo',
    status: 'Selesai',
    createdAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    score,
    scoreCategory: cat.label,
    modelUsed: model as Vulnerability['modelUsed'],
    summary,
    vulnerabilities,
    featureSnapshot: featuresToSnapshot(features),
  };
}

function featuresToSnapshot(f: ReturnType<typeof extractFeatures>): Record<string, number> {
  return {
    hasHttps: f.hasHttps,
    hasForm: f.hasForm,
    formCount: f.formCount,
    hasInputField: f.hasInputField,
    hasQueryParam: f.hasQueryParam,
    paramCount: f.paramCount,
    missingCsp: f.missingCsp,
    missingHsts: f.missingHsts,
    missingXFrame: f.missingXFrame,
    missingXContentType: f.missingXContentType,
    hasServerHeader: f.hasServerHeader,
    serverInfoLength: f.serverInfoLength,
    weakCookie: f.weakCookie,
    hasInlineScript: f.hasInlineScript,
    inlineScriptCount: f.inlineScriptCount,
    hasEval: f.hasEval,
    hasInnerHtml: f.hasInnerHtml,
    hasOldCrypto: f.hasOldCrypto,
    directoryListing: f.directoryListing,
    openRedirectParam: f.openRedirectParam,
  };
}

// Seed scans demo agar dashboard tidak kosong.
export function buildSeedScans(): ScanResult[] {
  const urls = [
    'https://demo-toko-online.test/login',
    'https://portal-akademik.test/mahasiswa/nilai',
    'https://blog-keamanan.test/artikel',
    'https://bank-mini.test/transaksi',
    'https://layanan-publik.test/layanan',
  ];
  return urls.map((u, i) => {
    const s = runAudit(u, ['Random Forest', 'XGBoost', 'CNN', 'Decision Tree', 'Support Vector Machine'][i]);
    return {
      ...s,
      id: 'seed-' + (i + 1),
      createdAt: new Date(Date.now() - (i + 1) * 3600000 * (i + 2)).toISOString(),
      completedAt: new Date(Date.now() - (i + 1) * 3600000 * (i + 2) + 60000).toISOString(),
      userName: i % 2 === 0 ? 'Pengguna Demo' : 'Administrator Sentinel',
    };
  });
}
