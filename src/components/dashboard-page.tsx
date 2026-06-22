import * as React from 'react';
import {
  Globe,
  Bug,
  AlertTriangle,
  ShieldCheck,
  Brain,
  Activity,
  ArrowUpRight,
  CircleDot,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { useNav } from '@/lib/nav';
import { StatCard, ScoreRing, Tag } from './common';
import { SEVERITY_META } from '@/lib/ai-engine';
import type { ScanResult } from '@/lib/types';

export function DashboardPage() {
  const { scans, activeModel, logs } = useApp();
  const { goTo, openScan } = useNav();

  const all = scans;
  const totalWebsite = new Set(all.map((s) => s.url)).size;
  const allVulns = all.flatMap((s) => s.vulnerabilities);
  const totalVulns = allVulns.length;
  const highRisk = allVulns.filter((v) => v.severity === 'Tinggi' || v.severity === 'Kritis').length;
  const mediumRisk = allVulns.filter((v) => v.severity === 'Sedang').length;
  const lowRisk = allVulns.filter((v) => v.severity === 'Rendah' || v.severity === 'Informasi').length;
  const avgScore = all.length ? Math.round(all.reduce((a, s) => a + s.score, 0) / all.length) : 0;

  const severityDist = ['Kritis', 'Tinggi', 'Sedang', 'Rendah', 'Informasi'].map((s) => ({
    s,
    n: allVulns.filter((v) => v.severity === s).length,
  }));

  // distribusi OWASP
  const owaspDist = React.useMemo(() => {
    const m = new Map<string, number>();
    allVulns.forEach((v) => m.set(v.owaspCategory, (m.get(v.owaspCategory) ?? 0) + 1));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [allVulns]);

  const recent = all.slice(0, 5);
  const recentLogs = logs.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Website Dipindai" value={totalWebsite} icon={Globe} tint="blue" sub={`${all.length} audit dilakukan`} />
        <StatCard label="Total Kerentanan" value={totalVulns} icon={Bug} tint="amber" sub="seluruh kategori" />
        <StatCard label="Risiko Tinggi" value={highRisk} icon={AlertTriangle} tint="red" sub="kerentanan kritis & tinggi" />
        <StatCard label="Rata-rata Skor" value={avgScore} icon={ShieldCheck} tint="emerald" sub="skor keamanan rata-rata" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Skor ring */}
        <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Skor Keamanan Rata-rata</span>
            <Tag color="blue">{activeModel}</Tag>
          </div>
          <div className="flex flex-col items-center">
            <ScoreRing score={avgScore} size={160} />
            <div className="mt-4 text-center">
              <div className="text-lg font-semibold">
                {avgScore >= 90 ? 'Sangat Aman' : avgScore >= 75 ? 'Aman' : avgScore >= 50 ? 'Perlu Perhatian' : 'Berisiko Tinggi'}
              </div>
              <div className="text-xs text-muted-foreground">berdasarkan {all.length} pemindaian</div>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg border border-border/40 bg-background/40 p-2">
              <div className="font-mono text-lg font-bold text-red-400">{highRisk}</div>
              <div className="text-[10px] text-muted-foreground">Tinggi</div>
            </div>
            <div className="rounded-lg border border-border/40 bg-background/40 p-2">
              <div className="font-mono text-lg font-bold text-amber-400">{mediumRisk}</div>
              <div className="text-[10px] text-muted-foreground">Sedang</div>
            </div>
            <div className="rounded-lg border border-border/40 bg-background/40 p-2">
              <div className="font-mono text-lg font-bold text-blue-400">{lowRisk}</div>
              <div className="text-[10px] text-muted-foreground">Rendah</div>
            </div>
          </div>
        </div>

        {/* Distribusi severity pie */}
        <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Distribusi Severity</span>
            <Activity className="h-4 w-4 text-blue-400" />
          </div>
          <div className="flex items-center justify-center py-2">
            <div className="relative h-44 w-44">
              <div className="absolute inset-0 rounded-full" style={{ background: pieGradient(severityDist) }} />
              <div className="absolute inset-4 rounded-full bg-card grid place-items-center">
                <div className="text-center">
                  <div className="font-mono text-2xl font-bold">{totalVulns}</div>
                  <div className="text-[10px] text-muted-foreground">kerentanan</div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {severityDist.map((d) => (
              <div key={d.s} className="flex items-center gap-2 text-xs">
                <span className={`h-2 w-2 rounded-full ${SEVERITY_META[d.s as keyof typeof SEVERITY_META].bg.replace('/10', '')}`} />
                <span className="text-muted-foreground">{d.s}</span>
                <span className="ml-auto font-mono">{d.n}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Distribusi OWASP bar */}
        <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Kategori OWASP Teratas</span>
            <Tag color="violet">Top 6</Tag>
          </div>
          <div className="space-y-3">
            {owaspDist.length === 0 && <EmptyMini label="Belum ada data" />}
            {owaspDist.map(([cat, n]) => {
              const max = owaspDist[0][1] || 1;
              return (
                <div key={cat}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted-foreground">{cat.split(' - ')[0]}</span>
                    <span className="font-mono">{n}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all" style={{ width: `${(n / max) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Website terakhir dipindai */}
        <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Website Terakhir Dipindai</h3>
            <button onClick={() => goTo('app', 'history')} className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
              Lihat semua <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2">
            {recent.length === 0 && <EmptyMini label="Belum ada pemindaian. Mulai pemindaian baru." />}
            {recent.map((s) => (
              <button
                key={s.id}
                onClick={() => openScan(s.id)}
                className="group flex w-full items-center gap-3 rounded-lg border border-border/40 bg-background/40 p-3 text-left transition-all hover:border-border hover:bg-accent"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${s.score >= 75 ? 'bg-emerald-500/10 text-emerald-400' : s.score >= 50 ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'}`}>
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{s.url}</div>
                  <div className="text-xs text-muted-foreground">
                    {s.vulnerabilities.length} kerentanan · {new Date(s.completedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                </div>
                <span className={`font-mono text-lg font-bold ${s.score >= 75 ? 'text-emerald-400' : s.score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{s.score}</span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground/40 transition-all group-hover:text-foreground" />
              </button>
            ))}
          </div>
        </div>

        {/* Aktivitas terbaru */}
        <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Aktivitas Terbaru</h3>
            <CircleDot className="h-4 w-4 text-blue-400 animate-pulse" />
          </div>
          <div className="space-y-3">
            {recentLogs.length === 0 && <EmptyMini label="Belum ada aktivitas" />}
            {recentLogs.map((l) => (
              <div key={l.id} className="flex gap-3 text-xs">
                <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${l.level === 'error' ? 'bg-red-400' : l.level === 'warning' ? 'bg-amber-400' : 'bg-blue-400'}`} />
                <div className="flex-1">
                  <div className="text-muted-foreground">{l.detail}</div>
                  <div className="mt-0.5 text-[10px] text-muted-foreground/60">
                    {new Date(l.createdAt).toLocaleString('id-ID', { timeStyle: 'short', dateStyle: 'short' })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Model AI aktif banner */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-blue-500/20 bg-blue-500/5 p-5 backdrop-blur-xl sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-500/10 ring-1 ring-blue-500/20">
            <Brain className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <div className="font-semibold">Model AI Aktif: {activeModel}</div>
            <div className="text-xs text-muted-foreground">Model melakukan klasifikasi berdasarkan vektor fitur hasil crawler</div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="font-mono text-lg font-bold text-emerald-400">97.2%</div>
            <div className="text-[10px] text-muted-foreground">Akurasi</div>
          </div>
          <div className="text-center">
            <div className="font-mono text-lg font-bold text-blue-400">5</div>
            <div className="text-[10px] text-muted-foreground">Model tersedia</div>
          </div>
          <button onClick={() => goTo('app', 'models')} className="text-xs text-blue-400 hover:text-blue-300">Kelola →</button>
        </div>
      </div>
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

function EmptyMini({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <Bug className="h-6 w-6 text-muted-foreground/40" />
      <div className="mt-2 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

export type { ScanResult };
