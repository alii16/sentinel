import * as React from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  Eye,
  Trash2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { useNav } from '@/lib/nav';
import { SeverityBadge, Tag } from './common';
import { toast } from 'sonner';
import type { ScanResult } from '@/lib/types';

type SortKey = 'date' | 'score' | 'vulns' | 'url';

export function HistoryPage() {
  const { scans, removeScan } = useApp();
  const { openScan } = useNav();
  const [query, setQuery] = React.useState('');
  const [severityFilter, setSeverityFilter] = React.useState<string>('all');
  const [sort, setSort] = React.useState<SortKey>('date');
  const [sortDir, setSortDir] = React.useState<'asc' | 'desc'>('desc');
  const [page, setPage] = React.useState(1);
  const perPage = 8;

  const filtered = React.useMemo(() => {
    let list = scans.filter((s) => {
      const q = query.toLowerCase();
      const matchQ = !q || s.url.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
      const matchS = severityFilter === 'all' ||
        (severityFilter === 'risk' && s.score < 50) ||
        (severityFilter === 'attention' && s.score >= 50 && s.score < 75) ||
        (severityFilter === 'safe' && s.score >= 75);
      return matchQ && matchS;
    });
    const dir = sortDir === 'asc' ? 1 : -1;
    list = [...list].sort((a, b) => {
      if (sort === 'date') return (new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()) * dir;
      if (sort === 'score') return (a.score - b.score) * dir;
      if (sort === 'vulns') return (a.vulnerabilities.length - b.vulnerabilities.length) * dir;
      return a.url.localeCompare(b.url) * dir;
    });
    return list;
  }, [scans, query, severityFilter, sort, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paged = filtered.slice((page - 1) * perPage, page * perPage);
  React.useEffect(() => { if (page > totalPages) setPage(1); }, [totalPages, page]);

  function toggleSort(k: SortKey) {
    if (sort === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSort(k); setSortDir('desc'); }
  }

  function exportRow(scan: ScanResult) {
    const data = {
      id: scan.id, url: scan.url, score: scan.score, category: scan.scoreCategory,
      model: scan.modelUsed, completedAt: scan.completedAt,
      vulnerabilities: scan.vulnerabilities.map((v) => ({
        title: v.title, owasp: v.owaspCategory, severity: v.severity, confidence: v.confidence,
      })),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `riwayat-${scan.id}.json`;
    a.click();
    toast.success('Riwayat diunduh', { description: 'Format JSON' });
  }

  function remove(id: string) {
    removeScan(id);
    toast.success('Riwayat dihapus');
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card/40 p-4 backdrop-blur-xl lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Cari berdasarkan URL atau ID..."
            className="h-9 w-full rounded-lg border border-border/60 bg-background/40 pl-9 pr-3 text-sm focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={severityFilter}
            onChange={(e) => { setSeverityFilter(e.target.value); setPage(1); }}
            className="h-9 rounded-lg border border-border/60 bg-background/40 px-3 text-sm focus:border-primary/50 focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="safe">Aman</option>
            <option value="attention">Perlu Perhatian</option>
            <option value="risk">Berisiko Tinggi</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/60 bg-card/40 backdrop-blur-xl overflow-hidden">
        {paged.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Search className="h-8 w-8 text-muted-foreground/40" />
            <div className="mt-2 text-sm text-muted-foreground">Tidak ada riwayat yang cocok</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border/60 bg-background/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <button onClick={() => toggleSort('url')} className="flex items-center gap-1 hover:text-foreground">
                      URL <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">Skor</th>
                  <th className="px-4 py-3 text-left">Kategori</th>
                  <th className="px-4 py-3 text-left">
                    <button onClick={() => toggleSort('vulns')} className="flex items-center gap-1 hover:text-foreground">
                      Kerentanan <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="hidden px-4 py-3 text-left md:table-cell">Model</th>
                  <th className="px-4 py-3 text-left">
                    <button onClick={() => toggleSort('date')} className="flex items-center gap-1 hover:text-foreground">
                      Tanggal <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((s) => (
                  <tr key={s.id} className="border-b border-border/40 transition-colors hover:bg-accent/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className={`h-4 w-4 ${s.score >= 75 ? 'text-emerald-400' : s.score >= 50 ? 'text-amber-400' : 'text-red-400'}`} />
                        <span className="truncate font-mono text-xs">{s.url}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-mono font-bold ${s.score >= 75 ? 'text-emerald-400' : s.score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{s.score}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Tag color={s.score >= 90 ? 'emerald' : s.score >= 75 ? 'green' : s.score >= 50 ? 'amber' : 'red'}>{s.scoreCategory}</Tag>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(['Kritis', 'Tinggi', 'Sedang', 'Rendah'] as const).map((sev) => {
                          const n = s.vulnerabilities.filter((v) => v.severity === sev).length;
                          if (!n) return null;
                          return <SeverityBadge key={sev} severity={sev} />;
                        })}
                        <span className="ml-1 font-mono text-xs">{s.vulnerabilities.length}</span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-xs text-muted-foreground md:table-cell">{s.modelUsed}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(s.completedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openScan(s.id)} title="Lihat" className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button onClick={() => exportRow(s)} title="Unduh" className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                          <Download className="h-4 w-4" />
                        </button>
                        <button onClick={() => remove(s.id)} title="Hapus" className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t border-border/60 px-4 py-3 text-xs text-muted-foreground">
            <span>Menampilkan {(page - 1) * perPage + 1}–{Math.min(page * perPage, filtered.length)} dari {filtered.length} riwayat</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="rounded-md border border-border/40 p-1.5 hover:bg-accent disabled:opacity-40">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 font-mono">{page} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="rounded-md border border-border/40 p-1.5 hover:bg-accent disabled:opacity-40">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
