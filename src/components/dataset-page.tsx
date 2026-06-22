import * as React from 'react';
import { Database, Upload, Search, BarChart3, Filter, FileSpreadsheet, FileJson, CheckCircle2 } from 'lucide-react';
import { Tag } from './common';
import { toast } from 'sonner';

interface DatasetRecord {
  id: string;
  url: string;
  label: string;
  features: { sql: number; xss: number; auth: number; misconfig: number; sqliPattern: number };
  createdAt: string;
}

const LABELS = ['SQL Injection', 'XSS', 'Broken Authentication', 'Security Misconfiguration', 'Sensitive Data Exposure', 'Aman'];

function generateSample(count: number): DatasetRecord[] {
  const out: DatasetRecord[] = [];
  const base = ['https://demo-toko.test/login', 'https://portal.test/mahasiswa', 'https://bank.test/transaksi', 'https://cms.test/admin', 'https://api.test/v1/users'];
  for (let i = 0; i < count; i++) {
    const url = base[i % base.length] + `?id=${i + 1}`;
    out.push({
      id: 'ds-' + i,
      url,
      label: LABELS[i % LABELS.length],
      features: {
        sql: Math.random(),
        xss: Math.random(),
        auth: Math.random(),
        misconfig: Math.random(),
        sqliPattern: Math.random(),
      },
      createdAt: new Date(Date.now() - i * 3600000).toISOString(),
    });
  }
  return out;
}

export function DatasetPage() {
  const [records, setRecords] = React.useState<DatasetRecord[]>(() => generateSample(24));
  const [query, setQuery] = React.useState('');
  const [labelFilter, setLabelFilter] = React.useState('all');
  const [page, setPage] = React.useState(1);
  const perPage = 8;

  const filtered = records.filter((r) => {
    const mq = !query || r.url.toLowerCase().includes(query.toLowerCase()) || r.label.toLowerCase().includes(query.toLowerCase());
    const ml = labelFilter === 'all' || r.label === labelFilter;
    return mq && ml;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  const labelDist = LABELS.map((l) => ({ l, n: records.filter((r) => r.label === l).length }));

  function importFile(format: 'csv' | 'json') {
    const count = 4 + Math.floor(Math.random() * 6);
    const newRecs = generateSample(count).map((r, i) => ({ ...r, id: 'ds-imp-' + Date.now() + i, createdAt: new Date().toISOString() }));
    setRecords((prev) => [...newRecs, ...prev]);
    toast.success(`Impor ${format.toUpperCase()} berhasil`, { description: `${count} record ditambahkan ke dataset.` });
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total Data</span>
            <Database className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold">{records.length}</div>
          <div className="text-xs text-muted-foreground">record dataset</div>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Jumlah Label</span>
            <Filter className="h-4 w-4 text-violet-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold">{LABELS.length}</div>
          <div className="text-xs text-muted-foreground">kelas klasifikasi</div>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Distribusi Data</span>
            <BarChart3 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex h-3 overflow-hidden rounded-full">
            {labelDist.map((d, i) => (
              <div key={d.l} className={`h-full ${['bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-blue-500', 'bg-violet-500', 'bg-emerald-500'][i]}`} style={{ width: `${(d.n / records.length) * 100}%` }} title={d.l} />
            ))}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">sebaran seluruh kelas</div>
        </div>
      </div>

      {/* Import */}
      <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
        <h3 className="font-semibold">Impor Dataset</h3>
        <p className="mt-1 text-sm text-muted-foreground">Unggah dataset baru dalam format CSV atau JSON untuk menambah data training model AI.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button onClick={() => importFile('csv')} className="group flex items-center gap-3 rounded-lg border border-border/60 bg-background/40 p-4 text-left transition-all hover:border-emerald-500/40 hover:bg-emerald-500/5">
            <FileSpreadsheet className="h-6 w-6 text-emerald-400" />
            <div className="flex-1">
              <div className="text-sm font-medium">Impor CSV</div>
              <div className="text-xs text-muted-foreground">Format kolom: url, label, fitur</div>
            </div>
            <Upload className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5" />
          </button>
          <button onClick={() => importFile('json')} className="group flex items-center gap-3 rounded-lg border border-border/60 bg-background/40 p-4 text-left transition-all hover:border-blue-500/40 hover:bg-blue-500/5">
            <FileJson className="h-6 w-6 text-blue-400" />
            <div className="flex-1">
              <div className="text-sm font-medium">Impor JSON</div>
              <div className="text-xs text-muted-foreground">Array objek dengan field url, label, fitur</div>
            </div>
            <Upload className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      {/* Distribution detail */}
      <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
        <h3 className="mb-4 font-semibold">Distribusi Label</h3>
        <div className="space-y-2">
          {labelDist.map((d, i) => (
            <div key={d.l} className="flex items-center gap-3">
              <span className="w-48 shrink-0 text-sm text-muted-foreground">{d.l}</span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                <div className={`h-full ${['bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-blue-500', 'bg-violet-500', 'bg-emerald-500'][i]}`} style={{ width: `${(d.n / records.length) * 100}%` }} />
              </div>
              <span className="w-12 shrink-0 text-right font-mono text-xs">{d.n}</span>
              <span className="w-12 shrink-0 text-right text-xs text-muted-foreground">{((d.n / records.length) * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/60 bg-card/40 backdrop-blur-xl overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border/60 p-4 sm:flex-row sm:items-center">
          <h3 className="font-semibold">Data Dataset</h3>
          <div className="flex flex-1 items-center gap-2 sm:justify-end">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                placeholder="Cari URL atau label..."
                className="h-9 w-full rounded-lg border border-border/60 bg-background/40 pl-9 pr-3 text-sm focus:border-primary/50 focus:outline-none"
              />
            </div>
            <select value={labelFilter} onChange={(e) => { setLabelFilter(e.target.value); setPage(1); }} className="h-9 rounded-lg border border-border/60 bg-background/40 px-3 text-sm focus:border-primary/50 focus:outline-none">
              <option value="all">Semua Label</option>
              {LABELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-background/40 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">URL</th>
                <th className="px-4 py-3 text-left">Label</th>
                <th className="hidden px-4 py-3 text-left md:table-cell">SQLi</th>
                <th className="hidden px-4 py-3 text-left md:table-cell">XSS</th>
                <th className="hidden px-4 py-3 text-left md:table-cell">Auth</th>
                <th className="hidden px-4 py-3 text-left md:table-cell">Misconfig</th>
                <th className="px-4 py-3 text-left">Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((r) => (
                <tr key={r.id} className="border-b border-border/40 hover:bg-accent/40">
                  <td className="px-4 py-3 font-mono text-xs">{r.url}</td>
                  <td className="px-4 py-3">
                    <Tag color={
                      r.label === 'SQL Injection' ? 'red' :
                      r.label === 'XSS' ? 'orange' :
                      r.label === 'Broken Authentication' ? 'amber' :
                      r.label === 'Security Misconfiguration' ? 'blue' :
                      r.label === 'Sensitive Data Exposure' ? 'violet' : 'emerald'
                    }>{r.label}</Tag>
                  </td>
                  <td className="hidden px-4 py-3 font-mono text-xs text-muted-foreground md:table-cell">{r.features.sql.toFixed(2)}</td>
                  <td className="hidden px-4 py-3 font-mono text-xs text-muted-foreground md:table-cell">{r.features.xss.toFixed(2)}</td>
                  <td className="hidden px-4 py-3 font-mono text-xs text-muted-foreground md:table-cell">{r.features.auth.toFixed(2)}</td>
                  <td className="hidden px-4 py-3 font-mono text-xs text-muted-foreground md:table-cell">{r.features.misconfig.toFixed(2)}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t border-border/60 px-4 py-3 text-xs text-muted-foreground">
            <span>{filtered.length} record · halaman {page} dari {totalPages}</span>
            <div className="flex gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="rounded-md border border-border/40 px-3 py-1 hover:bg-accent disabled:opacity-40">Sebelumnya</button>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="rounded-md border border-border/40 px-3 py-1 hover:bg-accent disabled:opacity-40">Berikutnya</button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-muted-foreground">
        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
        Dataset terenkripsi dan hanya digunakan untuk pelatihan model. Tidak dibagikan ke pihak ketiga.
      </div>
    </div>
  );
}
