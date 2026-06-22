import * as React from 'react';
import { FileText, Download, Eye, Search, FileJson, FileSpreadsheet, FileType2, ShieldCheck } from 'lucide-react';
import { useApp } from '@/lib/store';
import { useNav } from '@/lib/nav';
import { Tag } from './common';
import { toast } from 'sonner';
import type { ScanResult } from '@/lib/types';

export function ReportsPage() {
  const { scans } = useApp();
  const { openScan } = useNav();
  const [query, setQuery] = React.useState('');
  const [selected, setSelected] = React.useState<ScanResult | null>(null);

  const filtered = scans.filter((s) => !query || s.url.toLowerCase().includes(query.toLowerCase()));

  function exportReport(scan: ScanResult, format: 'pdf' | 'csv' | 'json') {
    if (format === 'json') {
      const data = buildExecutiveSummary(scan);
      download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `laporan-${scan.id}.json`);
    } else if (format === 'csv') {
      const rows = [['Judul', 'Kategori OWASP', 'Severity', 'Confidence (%)', 'URL', 'CWE', 'Rekomendasi']];
      scan.vulnerabilities.forEach((v) => {
        rows.push([v.title, v.owaspCategory, v.severity, String(v.confidence), v.url, v.cweReference, v.recommendation.replace(/\n/g, ' ')]);
      });
      const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
      download(new Blob([csv], { type: 'text/csv' }), `laporan-${scan.id}.csv`);
    } else {
      // PDF simulasi: buat dokumen HTML sederhana yang bisa dicetak
      const html = buildPdfHtml(scan);
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const w = window.open(url, '_blank');
      if (w) {
        w.onload = () => { setTimeout(() => w.print(), 600); };
        toast.success('Laporan PDF dibuka', { description: 'Gunakan dialog cetak untuk menyimpan sebagai PDF' });
      } else {
        download(blob, `laporan-${scan.id}.html`);
      }
    }
    toast.success(`Laporan ${format.toUpperCase()} diunduh`, { description: scan.url });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="lg:col-span-2 space-y-4">
        <div className="rounded-xl border border-border/60 bg-card/40 p-4 backdrop-blur-xl">
          <h3 className="mb-3 font-semibold">Pilih Pemindaian</h3>
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari URL..."
              className="h-9 w-full rounded-lg border border-border/60 bg-background/40 pl-9 pr-3 text-sm focus:border-primary/50 focus:outline-none"
            />
          </div>
          <div className="max-h-[520px] space-y-2 overflow-y-auto">
            {filtered.length === 0 && <div className="py-8 text-center text-xs text-muted-foreground">Belum ada laporan</div>}
            {filtered.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelected(s)}
                className={`group flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all ${
                  selected?.id === s.id ? 'border-primary/40 bg-primary/5' : 'border-border/40 bg-background/40 hover:border-border hover:bg-accent'
                }`}
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${s.score >= 75 ? 'bg-emerald-500/10 text-emerald-400' : s.score >= 50 ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'}`}>
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{s.url}</div>
                  <div className="text-xs text-muted-foreground">{new Date(s.completedAt).toLocaleString('id-ID', { dateStyle: 'medium' })}</div>
                </div>
                <div className="text-right">
                  <div className={`font-mono font-bold ${s.score >= 75 ? 'text-emerald-400' : s.score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{s.score}</div>
                  <div className="text-[10px] text-muted-foreground">skor</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-3">
        {selected ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">Unduh Laporan</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Pilih format ekspor untuk laporan audit keamanan</p>
                </div>
                <button onClick={() => openScan(selected.id)} className="flex h-8 items-center gap-1.5 rounded-lg border border-border/60 px-3 text-xs hover:bg-accent">
                  <Eye className="h-3.5 w-3.5" /> Lihat Hasil
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {([
                  { fmt: 'pdf' as const, icon: FileType2, label: 'PDF', desc: 'Dokumen formal', color: 'red' },
                  { fmt: 'csv' as const, icon: FileSpreadsheet, label: 'CSV', desc: 'Data tabel', color: 'emerald' },
                  { fmt: 'json' as const, icon: FileJson, label: 'JSON', desc: 'Integrasi sistem', color: 'blue' },
                ]).map((f) => (
                  <button
                    key={f.fmt}
                    onClick={() => exportReport(selected, f.fmt)}
                    className="group rounded-lg border border-border/60 bg-background/40 p-4 text-left transition-all hover:border-primary/40 hover:bg-primary/5"
                  >
                    <f.icon className={`h-6 w-6 ${f.color === 'red' ? 'text-red-400' : f.color === 'emerald' ? 'text-emerald-400' : 'text-blue-400'}`} />
                    <div className="mt-2 font-medium">{f.label}</div>
                    <div className="text-xs text-muted-foreground">{f.desc}</div>
                    <div className="mt-3 flex items-center gap-1 text-xs text-blue-400">
                      <Download className="h-3 w-3" /> unduh
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
              <h3 className="mb-3 font-semibold">Ringkasan Eksekutif</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-border/40 bg-background/40 p-3">
                  <div className="text-[10px] uppercase text-muted-foreground">Skor</div>
                  <div className={`mt-1 font-mono text-xl font-bold ${selected.score >= 75 ? 'text-emerald-400' : selected.score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{selected.score}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-background/40 p-3">
                  <div className="text-[10px] uppercase text-muted-foreground">Kategori</div>
                  <div className="mt-1 text-sm font-medium">{selected.scoreCategory}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-background/40 p-3">
                  <div className="text-[10px] uppercase text-muted-foreground">Kerentanan</div>
                  <div className="mt-1 font-mono text-xl font-bold">{selected.vulnerabilities.length}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-background/40 p-3">
                  <div className="text-[10px] uppercase text-muted-foreground">Halaman</div>
                  <div className="mt-1 font-mono text-xl font-bold">{selected.summary.pagesScanned}</div>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Audit pada <span className="font-mono text-foreground">{selected.url}</span> menggunakan model <span className="text-foreground">{selected.modelUsed}</span> menemukan <span className="text-foreground">{selected.vulnerabilities.length} kerentanan</span> dengan skor keamanan <span className="text-foreground">{selected.score}/100</span> ({selected.scoreCategory}). {selected.score >= 75 ? 'Sistem dinilai aman dengan beberapa catatan.' : 'Segera lakukan perbaikan pada kerentanan kritis dan tinggi.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {selected.vulnerabilities.map((v) => (
                  <Tag key={v.id} color={v.severity === 'Kritis' || v.severity === 'Tinggi' ? 'red' : v.severity === 'Sedang' ? 'amber' : 'blue'}>
                    {v.title}
                  </Tag>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-[400px] items-center justify-center rounded-xl border border-border/60 bg-card/40 p-6 text-center backdrop-blur-xl">
            <div>
              <ShieldCheck className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <div className="mt-2 text-sm text-muted-foreground">Pilih pemindaian untuk menghasilkan laporan</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function buildExecutiveSummary(scan: ScanResult) {
  return {
    judul: 'Laporan Audit Keamanan SENTINEL AI',
    sistem: 'SENTINEL AI - AI Security Auditor Berbasis Machine Learning',
    tanggalAudit: scan.completedAt,
    urlTarget: scan.url,
    modelAI: scan.modelUsed,
    securityScore: scan.score,
    kategori: scan.scoreCategory,
    ringkasan: {
      halamanDipindai: scan.summary.pagesScanned,
      formDitemukan: scan.summary.formsFound,
      parameterDitemukan: scan.summary.paramsFound,
      skripDitemukan: scan.summary.scriptsFound,
      cookie: scan.summary.cookiesFound,
      headerDianalisis: scan.summary.headersAnalyzed,
      durasiMs: scan.summary.durationMs,
    },
    kerentanan: scan.vulnerabilities.map((v) => ({
      judul: v.title,
      kategoriOWASP: v.owaspCategory,
      severity: v.severity,
      confidence: v.confidence,
      status: v.status,
      vektorSerangan: v.attackVector,
      dampak: v.impact,
      rekomendasi: v.recommendation,
      referensiCWE: v.cweReference,
      referensiOWASP: v.owaspReference,
    })),
    kesimpulan: scan.score >= 75
      ? 'Sistem dinyatakan aman dengan beberapa rekomendasi perbaikan minor.'
      : 'Sistem memerlukan perbaikan segera pada kerentanan kritis dan tinggi.',
  };
}

function buildPdfHtml(scan: ScanResult): string {
  const vulnRows = scan.vulnerabilities
    .map(
      (v) => `<tr>
        <td>${v.title}</td>
        <td>${v.owaspCategory}</td>
        <td>${v.severity}</td>
        <td>${v.confidence}%</td>
        <td>${v.cweReference}</td>
      </tr>`
    )
    .join('');
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Laporan Audit - ${scan.url}</title>
  <style>
    body { font-family: -apple-system, sans-serif; color: #0a0a0a; padding: 40px; max-width: 800px; margin: auto; }
    h1 { font-size: 22px; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; }
    h2 { font-size: 16px; margin-top: 24px; }
    .meta { background: #f4f4f5; padding: 12px 16px; border-radius: 8px; font-size: 13px; }
    .score { font-size: 32px; font-weight: 700; color: ${scan.score >= 75 ? '#16a34a' : scan.score >= 50 ? '#d97706' : '#dc2626'}; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
    th, td { border: 1px solid #e4e4e7; padding: 8px; text-align: left; }
    th { background: #f4f4f5; }
    .footer { margin-top: 32px; font-size: 11px; color: #71717a; border-top: 1px solid #e4e4e7; padding-top: 12px; }
  </style></head>
  <body>
    <h1>SENTINEL AI — Laporan Audit Keamanan</h1>
    <div class="meta">
      <strong>URL Target:</strong> ${scan.url}<br>
      <strong>Model AI:</strong> ${scan.modelUsed}<br>
      <strong>Tanggal Audit:</strong> ${new Date(scan.completedAt).toLocaleString('id-ID')}<br>
      <strong>Security Score:</strong> <span class="score">${scan.score}/100</span> — ${scan.scoreCategory}
    </div>
    <h2>Ringkasan Eksekutif</h2>
    <p>Audit menemukan ${scan.vulnerabilities.length} kerentanan pada ${scan.summary.pagesScanned} halaman yang dipindai. Skor keamanan ${scan.score}/100 (${scan.scoreCategory}).</p>
    <h2>Daftar Kerentanan</h2>
    <table>
      <thead><tr><th>Judul</th><th>OWASP</th><th>Severity</th><th>Confidence</th><th>CWE</th></tr></thead>
      <tbody>${vulnRows}</tbody>
    </table>
    <h2>Kesimpulan</h2>
    <p>${scan.score >= 75 ? 'Sistem dinyatakan aman dengan beberapa rekomendasi perbaikan minor.' : 'Sistem memerlukan perbaikan segera pada kerentanan kritis dan tinggi.'}</p>
    <div class="footer">Dibuat oleh SENTINEL AI — AI Security Auditor Berbasis Machine Learning · ${new Date().toISOString()}</div>
  </body></html>`;
}

function download(blob: Blob, filename: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
