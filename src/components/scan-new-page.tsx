import * as React from 'react';
import { Globe, Play, ShieldCheck, ArrowRight, RefreshCw, CheckCircle2, Loader2, AlertTriangle, Wifi, WifiOff } from 'lucide-react';
import { useApp } from '@/lib/store';
import { useNav } from '@/lib/nav';
import { runAudit } from '@/lib/scan-engine';
import { SCAN_STEPS } from '@/lib/ai-engine';
import { scanUrl, checkBackendHealth, BACKEND_URL, type BackendScanResult } from '@/lib/api-client';
import { toast } from 'sonner';
import type { ScanResult } from '@/lib/types';

type StepState = 'pending' | 'active' | 'done';
type BackendStatus = 'checking' | 'online' | 'offline';

export function ScanNewPage() {
  const { addScan, activeModel, addLog, user } = useApp();
  const { openScan } = useNav();
  const [url, setUrl] = React.useState('');
  const [phase, setPhase] = React.useState<'input' | 'running' | 'done'>('input');
  const [currentStep, setCurrentStep] = React.useState(-1);
  const [stepsState, setStepsState] = React.useState<StepState[]>(SCAN_STEPS.map(() => 'pending'));
  const [backendStatus, setBackendStatus] = React.useState<BackendStatus>('checking');
  const [errorMsg, setErrorMsg] = React.useState('');

  // Cek kesehatan backend saat halaman dimuat
  React.useEffect(() => {
    checkBackendHealth().then((ok) => setBackendStatus(ok ? 'online' : 'offline'));
  }, []);

  const sampleUrls = [
    'https://example.com',
    'https://httpbin.org',
    'https://testphp.vulnweb.com',
    'http://zero.webappsecurity.com',
  ];

  function mapBackendResult(raw: BackendScanResult): ScanResult {
    return {
      id: raw.id,
      url: raw.url,
      userId: raw.userId,
      userName: raw.userName,
      status: 'Selesai',
      createdAt: raw.createdAt,
      completedAt: raw.completedAt,
      score: raw.score,
      scoreCategory: raw.scoreCategory,
      modelUsed: raw.modelUsed as ScanResult['modelUsed'],
      summary: raw.summary,
      vulnerabilities: raw.vulnerabilities.map((v) => ({
        ...v,
        severity: v.severity as any,
        owaspCategory: v.owaspCategory as any,
        status: 'Terbuka' as const,
        modelUsed: v.modelUsed as any,
      })),
      featureSnapshot: raw.featureSnapshot,
    };
  }

  async function startScanWithBackend(target: string): Promise<void> {
    // Jalankan step animasi secara paralel dengan request backend
    let stepsDone = false;
    let backendDone = false;
    let backendResult: ScanResult | null = null;
    let backendError: string | null = null;

    // Step 1-10: animasi progress (estimasi backend biasanya 5-20 detik)
    const stepTimings = [600, 800, 700, 600, 700, 900, 700, 600, 800, 1000, 700, 500];
    let i = 0;
    const runAnimStep = () => {
      if (i >= SCAN_STEPS.length) {
        stepsDone = true;
        if (backendDone) finalize();
        return;
      }
      setCurrentStep(i);
      setStepsState((prev) => prev.map((s, idx) => (idx === i ? 'active' : s)));
      setTimeout(() => {
        setStepsState((prev) => prev.map((s, idx) => (idx === i ? 'done' : s)));
        i += 1;
        runAnimStep();
      }, stepTimings[i] ?? 600);
    };
    runAnimStep();

    // Backend call
    try {
      const raw = await scanUrl({
        url: target,
        model: activeModel,
        user_id: user?.id,
        user_name: user?.name,
      });
      backendResult = mapBackendResult(raw);
    } catch (err: any) {
      backendError = err.message ?? 'Gagal menghubungi backend';
    }
    backendDone = true;
    if (stepsDone) finalize();
    // Jika animasi belum selesai, finalize() akan dipanggil dari runAnimStep()

    function finalize() {
      if (backendError) {
        setPhase('input');
        setErrorMsg(backendError);
        toast.error('Pemindaian gagal', { description: backendError });
        return;
      }
      if (!backendResult) return;

      if (user) {
        backendResult.userId = user.id;
        backendResult.userName = user.name;
      }
      addScan(backendResult);
      addLog({
        userId: user?.id ?? 'u-unknown',
        userName: user?.name ?? 'Pengguna',
        action: 'Pemindaian',
        detail: `Audit selesai untuk ${target}. Skor: ${backendResult.score}. ${backendResult.vulnerabilities.length} kerentanan terdeteksi.`,
        level: backendResult.score < 50 ? 'warning' : 'info',
      });
      setPhase('done');
      toast.success('Pemindaian selesai', {
        description: `Skor keamanan: ${backendResult.score} · ${backendResult.vulnerabilities.length} kerentanan terdeteksi`,
      });
      setTimeout(() => openScan(backendResult!.id), 900);
    }
  }

  function startScanLocal(target: string) {
    let i = 0;
    const runNext = () => {
      if (i >= SCAN_STEPS.length) {
        const result = runAudit(target, activeModel);
        if (user) {
          result.userId = user.id;
          result.userName = user.name;
        }
        addScan(result);
        addLog({
          userId: user?.id ?? 'u-unknown',
          userName: user?.name ?? 'Pengguna',
          action: 'Pemindaian',
          detail: `Audit selesai (mode lokal) untuk ${target}. Skor: ${result.score}.`,
          level: result.score < 50 ? 'warning' : 'info',
        });
        setPhase('done');
        toast.success('Pemindaian selesai (mode simulasi)', {
          description: `Backend tidak tersedia. Skor: ${result.score} · ${result.vulnerabilities.length} kerentanan`,
        });
        setTimeout(() => openScan(result.id), 900);
        return;
      }
      setCurrentStep(i);
      setStepsState((prev) => prev.map((s, idx) => (idx === i ? 'active' : s)));
      const stepDelay = 500 + Math.random() * 600;
      setTimeout(() => {
        setStepsState((prev) => prev.map((s, idx) => (idx === i ? 'done' : s)));
        i += 1;
        runNext();
      }, stepDelay);
    };
    runNext();
  }

  function startScan() {
    const target = url.trim();
    if (!target) {
      toast.error('URL wajib diisi');
      return;
    }
    setErrorMsg('');
    setPhase('running');
    setCurrentStep(0);
    setStepsState(SCAN_STEPS.map(() => 'pending'));

    if (backendStatus === 'online') {
      startScanWithBackend(target);
    } else {
      toast.warning('Backend tidak tersedia — menjalankan mode simulasi');
      startScanLocal(target);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      {phase === 'input' && (
        <div className="space-y-6">
          {/* Backend status badge */}
          <div className="flex justify-end">
            <div className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
              backendStatus === 'online'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : backendStatus === 'offline'
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                : 'border-border/40 bg-muted/20 text-muted-foreground'
            }`}>
              {backendStatus === 'checking' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {backendStatus === 'online' && <Wifi className="h-3.5 w-3.5" />}
              {backendStatus === 'offline' && <WifiOff className="h-3.5 w-3.5" />}
              {backendStatus === 'checking' && 'Memeriksa backend...'}
              {backendStatus === 'online' && `Backend Python aktif — Scan Nyata`}
              {backendStatus === 'offline' && 'Backend offline — Mode Simulasi'}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/40 p-8 backdrop-blur-2xl">
            <div className="absolute inset-0 -z-10 grid-bg opacity-30" />
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/5 ring-1 ring-blue-500/30">
                <Globe className="h-7 w-7 text-blue-400" />
              </div>
              <h2 className="mt-4 text-2xl font-semibold">Pemindaian Keamanan AI</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {backendStatus === 'online'
                  ? `Sistem akan melakukan crawl HTTP nyata ke URL target, mengekstrak 36 fitur keamanan, lalu menjalankan model ${activeModel} untuk prediksi kerentanan OWASP Top 10.`
                  : `Masukkan URL website yang ingin diaudit. Backend Python belum aktif — jalankan server terlebih dahulu untuk scan nyata.`}
              </p>
            </div>

            <div className="mt-8">
              <label className="mb-2 block text-xs font-medium text-muted-foreground">URL Target</label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && startScan()}
                    placeholder="https://contoh.com"
                    className="h-12 w-full rounded-lg border border-border/60 bg-background/40 pl-10 pr-4 text-sm focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
                  />
                </div>
                <button
                  onClick={startScan}
                  className="group flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 font-medium text-primary-foreground transition-all hover:bg-primary/90 glow-blue"
                >
                  <Play className="h-4 w-4" />
                  Mulai Pemindaian
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="mt-4 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <div>
                  <div className="text-sm font-medium text-red-400">Pemindaian gagal</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">{errorMsg}</div>
                </div>
              </div>
            )}

            <div className="mt-6">
              <div className="mb-2 text-xs text-muted-foreground">Contoh URL yang dapat diakses publik:</div>
              <div className="flex flex-wrap gap-2">
                {sampleUrls.map((u) => (
                  <button
                    key={u}
                    onClick={() => setUrl(u)}
                    className="rounded-lg border border-border/40 bg-background/40 px-3 py-1.5 font-mono text-xs text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground"
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Info backend setup */}
          {backendStatus === 'offline' && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div>
                  <div className="text-sm font-semibold text-amber-400">Backend Python belum berjalan</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Untuk scan nyata, jalankan backend di terminal:
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {[
                      'cd backend',
                      'pip install -r requirements.txt',
                      'python main.py',
                    ].map((cmd) => (
                      <div key={cmd} className="font-mono text-xs rounded-md bg-background/60 border border-border/40 px-3 py-1.5 text-foreground/80">
                        $ {cmd}
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    Backend akan berjalan di <span className="font-mono text-foreground/70">{BACKEND_URL}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: Globe, t: 'Crawler Nyata', d: backendStatus === 'online' ? 'Fetch HTTP ke URL target, analisis header, cookie, HTML' : 'Memerlukan backend Python aktif' },
              { icon: ShieldCheck, t: 'Ekstraksi Fitur', d: '36 fitur keamanan diekstrak dari respons HTTP nyata' },
              { icon: Play, t: 'Klasifikasi ML', d: `Model ${activeModel} memprediksi 5 kategori OWASP + confidence score` },
            ].map((c) => (
              <div key={c.t} className="rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-xl">
                <c.icon className="h-5 w-5 text-blue-400" />
                <h3 className="mt-3 text-sm font-semibold">{c.t}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {phase === 'running' && (
        <ScanRunning currentStep={currentStep} stepsState={stepsState} url={url} model={activeModel} isReal={backendStatus === 'online'} />
      )}

      {phase === 'done' && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-12 text-center backdrop-blur-2xl">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 ring-1 ring-emerald-500/30">
            <CheckCircle2 className="h-8 w-8 text-emerald-400" />
          </div>
          <h2 className="mt-4 text-xl font-semibold">Pemindaian Selesai</h2>
          <p className="mt-1 text-sm text-muted-foreground">Mengalihkan ke halaman hasil...</p>
          <Loader2 className="mt-4 h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      )}
    </div>
  );
}

function ScanRunning({
  currentStep, stepsState, url, model, isReal,
}: {
  currentStep: number;
  stepsState: StepState[];
  url: string;
  model: string;
  isReal: boolean;
}) {
  const progress = Math.round((stepsState.filter((s) => s === 'done').length / SCAN_STEPS.length) * 100);
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/40 p-8 backdrop-blur-2xl">
        <div className="absolute inset-0 -z-10 grid-bg opacity-20 animate-grid-move" />
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl animate-pulse-glow" />

        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/5 ring-1 ring-blue-500/30">
              <Globe className="h-8 w-8 text-blue-400 animate-pulse" />
            </div>
            <div className="absolute inset-0 -z-10 rounded-xl bg-blue-500/20 blur-xl animate-pulse-glow" />
          </div>
          <h2 className="mt-4 text-xl font-semibold">
            {isReal ? 'Memindai Nyata' : 'Memindai (Simulasi)'}
          </h2>
          <p className="mt-1 font-mono text-sm text-muted-foreground">{url}</p>
          <div className="mt-1 text-xs text-blue-400">
            {isReal ? `Model ML aktif: ${model}` : `Mode simulasi — ${model}`}
          </div>
        </div>

        <div className="mt-8">
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-muted-foreground">Progress Audit</span>
            <span className="font-mono">{progress}%</span>
          </div>
          <div className="relative h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500" style={{ width: `${progress}%` }} />
            <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)', animation: 'shimmer 1.8s infinite' }} />
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {SCAN_STEPS.map((step, i) => {
          const state = stepsState[i];
          return (
            <div
              key={step.key}
              className={`flex items-start gap-3 rounded-xl border p-4 backdrop-blur-xl transition-all ${
                state === 'active'
                  ? 'border-blue-500/40 bg-blue-500/5'
                  : state === 'done'
                  ? 'border-emerald-500/20 bg-emerald-500/5'
                  : 'border-border/40 bg-card/20'
              }`}
            >
              <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                state === 'done' ? 'bg-emerald-500/10 text-emerald-400' : state === 'active' ? 'bg-blue-500/10 text-blue-400' : 'bg-muted text-muted-foreground'
              }`}>
                {state === 'done' ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : state === 'active' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span className="font-mono text-xs">{i + 1}</span>
                )}
              </div>
              <div className="flex-1">
                <div className={`text-sm ${state === 'pending' ? 'text-muted-foreground/60' : ''}`}>{step.label}</div>
                {state !== 'pending' && <div className="mt-0.5 text-xs text-muted-foreground/80">{step.detail}</div>}
              </div>
              {currentStep === i && state === 'active' && (
                <span className="text-[10px] text-blue-400">PROSES</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { RefreshCw };
