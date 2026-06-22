/**
 * Sentinel AI - API Client
 * Menghubungkan frontend ke backend Python FastAPI.
 * Ubah BACKEND_URL sesuai alamat server Python kamu.
 */

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

export interface BackendScanRequest {
  url: string;
  model: string;
  user_id?: string;
  user_name?: string;
}

export interface BackendScanResult {
  id: string;
  url: string;
  finalUrl: string;
  userId: string;
  userName: string;
  status: string;
  createdAt: string;
  completedAt: string;
  score: number;
  scoreCategory: string;
  modelUsed: string;
  summary: {
    pagesScanned: number;
    formsFound: number;
    paramsFound: number;
    scriptsFound: number;
    cookiesFound: number;
    headersAnalyzed: number;
    durationMs: number;
  };
  vulnerabilities: Array<{
    id: string;
    title: string;
    owaspCategory: string;
    severity: string;
    confidence: number;
    status: string;
    url: string;
    description: string;
    attackVector: string;
    impact: string;
    recommendation: string;
    vulnerableCode: string;
    secureCode: string;
    cweReference: string;
    owaspReference: string;
    evidence: string;
    modelUsed: string;
  }>;
  featureSnapshot: Record<string, number>;
  mlProbabilities: Record<string, number>;
  crawlInfo: {
    statusCode: number;
    isHttps: boolean;
    serverHeader: string;
    responseTimeMs: number;
    pagesVisited: number;
  };
  error?: string;
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function scanUrl(req: BackendScanRequest): Promise<BackendScanResult> {
  const res = await fetch(`${BACKEND_URL}/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
    signal: AbortSignal.timeout(60000), // 60 detik timeout
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    const msg = typeof err.detail === 'object' ? err.detail.message : String(err.detail);
    throw new Error(msg || `HTTP ${res.status}`);
  }

  return res.json();
}
