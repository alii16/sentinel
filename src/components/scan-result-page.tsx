import * as React from 'react';
import {
  ShieldCheck,
  Globe,
  Bug,
  Activity,
  Download,
  ChevronRight,
  Lock,
  AlertTriangle,
  Code2,
  Lightbulb,
  ExternalLink,
  Brain,
  FileText,
  BarChart3,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { useNav } from '@/lib/nav';
import { ScoreRing, SeverityBadge, Tag } from './common';
import { SEVERITY_META, type Severity } from '@/lib/ai-engine';
import type { Vulnerability, ScanResult } from '@/lib/types';


export function ScanResultPage() {
  const { scans } = useApp();
  const { scanId } = useNav();
  const scan = scans.find((s) => s.id === scanId);

  if (!scan) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Bug className="h-10 w-10 text-muted-foreground/40" />
        <h2 className="mt-3 font-semibold">Hasil tidak ditemukan</h2>
        <p className="mt-1 text-sm text-muted-foreground">Pemindaian mungkin telah dihapus.</p>
      </div>
    );
  }

  return <ScanResultView scan={scan} />;
}

function ScanResultView({ scan }: { scan: ScanResult }) {
  const severityDist = (['Kritis', 'Tinggi', 'Sedang', 'Rendah', 'Informasi'] as Severity[]).map((s) => ({
    s,
    n: scan.vulnerabilities.filter((v) => v.severity === s).length,
  }));
  const owaspDist = React.useMemo(() => {
    const m = new Map<string, number>();
    scan.vulnerabilities.forEach((v) => m.set(v.owaspCategory, (m.get(v.owaspCategory) ?? 0) + 1));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [scan.vulnerabilities]);
  const [selected, setSelected] = React.useState<Vulnerability | null>(scan.vulnerabilities[0] ?? null);

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/40 p-6 backdrop-blur-2xl">
        <div className="absolute inset-0 -z-10 grid-bg opacity-20" />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
              <Globe className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-mono text-lg font-semibold">{scan.url}</h2>
                <Tag color="emerald">{scan.status}</Tag>
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                Dipindai {new Date(scan.completedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })} · Model: {scan.modelUsed}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="flex h-9 items-center gap-1.5 rounded-lg border border-border/60 bg-background/40 px-3 text-xs hover:bg-accent">
              <Download className="h-3.5 w-3.5" /> PDF
            </button>
            <button className="flex h-9 items-center gap-1.5 rounded-lg border border-border/60 bg-background/40 px-3 text-xs hover:bg-accent">
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button className="flex h-9 items-center gap-1.5 rounded-lg border border-border/60 bg-background/40 px-3 text-xs hover:bg-accent">
              <Download className="h-3.5 w-3.5" /> JSON
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Skor */}
        <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl text-center">
          <div className="mb-3 text-sm text-muted-foreground">Security Score</div>
          <div className="flex justify-center"><ScoreRing score={scan.score} size={140} /></div>
          <div className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
            scan.score >= 90 ? 'bg-emerald-500/10 text-emerald-400' : scan.score >= 75 ? 'bg-green-500/10 text-green-400' : scan.score >= 50 ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
          }`}>{scan.scoreCategory}</div>
        </div>

        {/* Stat */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-3">
          <StatBox label="Kerentanan Ditemukan" value={scan.vulnerabilities.length} icon={Bug} tint="amber" />
          <StatBox label="Halaman Dipindai" value={scan.summary.pagesScanned} icon={FileText} tint="blue" />
          <StatBox label="Form Ditemukan" value={scan.summary.formsFound} icon={Code2} tint="violet" />
          <StatBox label="Durasi Audit" value={`${(scan.summary.durationMs / 1000).toFixed(1)}s`} icon={Activity} tint="emerald" />
          <StatBox label="Parameter" value={scan.summary.paramsFound} icon={BarChart3} tint="blue" />
          <StatBox label="Cookie" value={scan.summary.cookiesFound} icon={Lock} tint="amber" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Distribusi Severity</h3>
            <Activity className="h-4 w-4 text-blue-400" />
          </div>
          <div className="flex items-center justify-center py-2">
            <div className="relative h-44 w-44">
              <div className="absolute inset-0 rounded-full" style={{ background: pieGradient(severityDist) }} />
              <div className="absolute inset-4 rounded-full bg-card grid place-items-center">
                <div className="text-center">
                  <div className="font-mono text-2xl font-bold">{scan.vulnerabilities.length}</div>
                  <div className="text-[10px] text-muted-foreground">kerentanan</div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {severityDist.map((d) => (
              <div key={d.s} className="flex items-center gap-1.5 text-xs">
                <span className={`h-2 w-2 rounded-full ${SEVERITY_META[d.s].bg.replace('/10', '')}`} />
                <span className="text-muted-foreground">{d.s}</span>
                <span className="font-mono">{d.n}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Kerentanan per Kategori OWASP</h3>
            <Tag color="violet">{owaspDist.length} kategori</Tag>
          </div>
          <div className="space-y-3">
            {owaspDist.map(([cat, n]) => {
              const max = owaspDist[0][1] || 1;
              return (
                <div key={cat}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted-foreground">{cat}</span>
                    <span className="font-mono">{n}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${(n / max) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Vulnerability list + detail */}
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-border/60 bg-card/40 p-4 backdrop-blur-xl lg:col-span-2">
          <div className="mb-3 flex items-center justify-between px-2">
            <h3 className="font-semibold">Daftar Kerentanan</h3>
            <Tag color="amber">{scan.vulnerabilities.length}</Tag>
          </div>
          <div className="max-h-[520px] space-y-2 overflow-y-auto pr-1">
            {scan.vulnerabilities.length === 0 && (
              <div className="flex flex-col items-center py-12 text-center">
                <ShieldCheck className="h-8 w-8 text-emerald-400" />
                <div className="mt-2 text-sm">Tidak ada kerentanan terdeteksi</div>
              </div>
            )}
            {scan.vulnerabilities.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelected(v)}
                className={`group flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-all ${
                  selected?.id === v.id ? 'border-primary/40 bg-primary/5' : 'border-border/40 bg-background/40 hover:border-border hover:bg-accent'
                }`}
              >
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded ${SEVERITY_META[v.severity].bg} ${SEVERITY_META[v.severity].text}`}>
                  <AlertTriangle className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{v.title}</div>
                  <div className="mt-0.5 truncate text-xs text-muted-foreground">{v.owaspCategory}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <SeverityBadge severity={v.severity} />
                    <span className="text-[11px] text-muted-foreground">{v.confidence}% keyakinan</span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 self-center text-muted-foreground/40 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">
          {selected ? <VulnerabilityDetail vuln={selected} /> : (
            <div className="flex h-full min-h-[300px] items-center justify-center rounded-xl border border-border/60 bg-card/40 p-6 text-center backdrop-blur-xl">
              <div>
                <Bug className="mx-auto h-8 w-8 text-muted-foreground/40" />
                <div className="mt-2 text-sm text-muted-foreground">Pilih kerentanan untuk melihat analisis AI</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function VulnerabilityDetail({ vuln }: { vuln: Vulnerability }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/40 backdrop-blur-xl">
      <div className="border-b border-border/60 p-5">
        <div className="flex items-center gap-2">
          <SeverityBadge severity={vuln.severity} />
          <Tag color="blue">{vuln.owaspCategory}</Tag>
          <span className="ml-auto text-xs text-muted-foreground">{vuln.url}</span>
        </div>
        <h3 className="mt-3 text-lg font-semibold">{vuln.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{vuln.description}</p>
      </div>

      {/* Confidence AI */}
      <div className="border-b border-border/60 p-5">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-blue-400" />
            <span className="text-sm font-medium">Confidence AI</span>
          </div>
          <span className="font-mono text-lg font-bold text-blue-400">{vuln.confidence}%</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all" style={{ width: `${vuln.confidence}%` }} />
        </div>
        <div className="mt-2 text-xs text-muted-foreground">Model: {vuln.modelUsed} · Status: {vuln.status}</div>
        <div className="mt-2 rounded-md border border-border/40 bg-background/40 p-2.5">
          <div className="mb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Evidence</div>
          <p className="font-mono text-[11px] text-muted-foreground">{vuln.evidence}</p>
        </div>
      </div>

      {/* Detail sections */}
      <DetailSection icon={AlertTriangle} title="Vektor Serangan" color="red">
        {vuln.attackVector}
      </DetailSection>
      <DetailSection icon={AlertTriangle} title="Dampak" color="orange">
        {vuln.impact}
      </DetailSection>
      <DetailSection icon={Lightbulb} title="Rekomendasi" color="emerald">
        {vuln.recommendation}
      </DetailSection>

      <div className="border-b border-border/60 p-5">
        <div className="mb-2 flex items-center gap-2">
          <Code2 className="h-4 w-4 text-red-400" />
          <span className="text-sm font-medium">Contoh Kode Rentan</span>
        </div>
        <pre className="overflow-x-auto rounded-lg border border-red-500/20 bg-red-500/5 p-3 font-mono text-xs text-red-300">{vuln.vulnerableCode}</pre>
        <div className="mb-2 mt-4 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span className="text-sm font-medium">Contoh Kode Aman</span>
        </div>
        <pre className="overflow-x-auto rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 font-mono text-xs text-emerald-300">{vuln.secureCode}</pre>
      </div>

      <div className="flex flex-col gap-3 p-5 sm:flex-row">
        <div className="flex-1 rounded-lg border border-border/40 bg-background/40 p-3">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Referensi CWE</div>
          <div className="mt-1 text-xs">{vuln.cweReference}</div>
        </div>
        <div className="flex-1 rounded-lg border border-border/40 bg-background/40 p-3">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Referensi OWASP</div>
          <div className="mt-1 text-xs">{vuln.owaspReference}</div>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, icon: Icon, tint = 'blue' }: { label: string; value: React.ReactNode; icon: React.ComponentType<{ className?: string }>; tint?: string }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/40 p-4 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <Icon className={`h-4 w-4 ${tint === 'blue' ? 'text-blue-400' : tint === 'amber' ? 'text-amber-400' : tint === 'violet' ? 'text-violet-400' : tint === 'emerald' ? 'text-emerald-400' : 'text-muted-foreground'}`} />
      </div>
      <div className="mt-2 font-mono text-2xl font-bold">{value}</div>
    </div>
  );
}

function DetailSection({ icon: Icon, title, color, children }: { icon: React.ComponentType<{ className?: string }>; title: string; color: string; children: React.ReactNode }) {
  const colorMap: Record<string, string> = {
    red: 'text-red-400', orange: 'text-orange-400', emerald: 'text-emerald-400',
  };
  return (
    <div className="border-b border-border/60 p-5">
      <div className="mb-2 flex items-center gap-2">
        <Icon className={`h-4 w-4 ${colorMap[color]}`} />
        <span className="text-sm font-medium">{title}</span>
      </div>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

function pieGradient(dist: { s: string; n: number }[]): string {
  const total = dist.reduce((a, d) => a + d.n, 0) || 1;
  const colors: Record<string, string> = { Kritis: '#ef4444', Tinggi: '#f97316', Sedang: '#f59e0b', Rendah: '#3b82f6', Informasi: '#64748b' };
  let acc = 0;
  const stops = dist.map((d) => {
    const start = (acc / total) * 100;
    acc += d.n;
    const end = (acc / total) * 100;
    return `${colors[d.s]} ${start}% ${end}%`;
  });
  return `conic-gradient(${stops.join(', ')})`;
}

export { ExternalLink };
