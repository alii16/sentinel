import * as React from 'react';
import { Brain, Trophy, Activity, TrendingUp, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/lib/store';
import { Tag } from './common';
import type { AIModel } from '@/lib/types';
import type { ModelName } from '@/lib/ai-engine';
import { toast } from 'sonner';

const MODELS: AIModel[] = [
  {
    id: 'm-rf', name: 'Random Forest', displayName: 'Random Forest', dataset: 'OWASP-2024 (12.480 sampel)',
    trainedAt: '2025-09-14', accuracy: 97.2, precision: 96.8, recall: 97.4, f1: 97.1, auc: 0.991,
    status: 'Aktif', description: 'Ensemble pohon keputusan dengan voting mayoritas. Robust terhadap overfitting dan memberi feature importance yang dapat dijelaskan.', type: 'Ensemble Learning',
  },
  {
    id: 'm-xgb', name: 'XGBoost', displayName: 'XGBoost', dataset: 'OWASP-2024 (12.480 sampel)',
    trainedAt: '2025-09-14', accuracy: 96.9, precision: 97.1, recall: 96.4, f1: 96.7, auc: 0.989,
    status: 'Aktif', description: 'Gradient boosting tree yang dioptimalkan. Sangat akurat untuk data tabular dan menangani imbalance kelas dengan baik.', type: 'Gradient Boosting',
  },
  {
    id: 'm-cnn', name: 'CNN', displayName: 'Convolutional Neural Network', dataset: 'OWASP-2024 (12.480 sampel)',
    trainedAt: '2025-09-15', accuracy: 94.5, precision: 94.2, recall: 94.8, f1: 94.5, auc: 0.976,
    status: 'Aktif', description: 'Jaringan saraf konvolusi yang memproses vektor fitur sebagai representasi spasial. Cocok untuk mendeteksi pola berurutan pada payload.', type: 'Deep Learning',
  },
  {
    id: 'm-dt', name: 'Decision Tree', displayName: 'Decision Tree', dataset: 'OWASP-2024 (12.480 sampel)',
    trainedAt: '2025-09-13', accuracy: 91.3, precision: 90.8, recall: 91.7, f1: 91.2, auc: 0.943,
    status: 'Tidak Aktif', description: 'Pohon keputusan tunggal yang sangat interpretable. Dasar yang baik untuk pembanding dan menjelaskan logika klasifikasi.', type: 'Tree-based',
  },
  {
    id: 'm-svm', name: 'Support Vector Machine', displayName: 'Support Vector Machine', dataset: 'OWASP-2024 (12.480 sampel)',
    trainedAt: '2025-09-13', accuracy: 93.7, precision: 93.9, recall: 93.4, f1: 93.6, auc: 0.968,
    status: 'Tidak Aktif', description: 'Pemisah hyperplane dengan margin maksimum. Efektif untuk klasifikasi biner pada ruang fitur berdimensi tinggi.', type: 'Margin-based',
  },
];

function rocCurveData(auc: number) {
  // generate ROC curve points approximate from AUC
  const pts: { x: number; y: number }[] = [{ x: 0, y: 0 }];
  for (let i = 1; i <= 20; i++) {
    const fpr = i / 20;
    const tpr = Math.min(1, Math.pow(fpr, 1 - auc * 0.95) * 1.05);
    pts.push({ x: fpr, y: tpr });
  }
  pts.push({ x: 1, y: 1 });
  return pts;
}

export function ModelsPage() {
  const { activeModel, setActiveModel } = useApp();
  const [selected, setSelected] = React.useState<AIModel>(MODELS.find((m) => m.name === activeModel) ?? MODELS[0]);

  function activate(m: AIModel) {
    setActiveModel(m.name as ModelName);
    setSelected(m);
    toast.success(`Model ${m.name} diaktifkan`, { description: 'Model ini kini digunakan untuk pemindaian baru.' });
  }

  const best = MODELS.reduce((a, b) => (a.f1 > b.f1 ? a : b));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20">
            <Trophy className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Model Terbaik</div>
            <div className="font-semibold">{best.displayName} <span className="font-mono text-amber-400">F1 {best.f1}</span></div>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> {MODELS.length} model</span>
          <Tag color="blue">Model aktif: {activeModel}</Tag>
        </div>
      </div>

      {/* Model cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODELS.map((m) => {
          const isActive = m.name === activeModel;
          return (
            <div
              key={m.id}
              className={`group rounded-xl border bg-card/40 p-5 backdrop-blur-xl transition-all ${
                isActive ? 'border-blue-500/40 ring-1 ring-blue-500/20' : 'border-border/60 hover:border-border'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                  <Brain className="h-5 w-5 text-blue-400" />
                </div>
                {isActive ? <Tag color="emerald">Aktif</Tag> : <Tag color="slate">{m.status}</Tag>}
              </div>
              <h3 className="mt-3 font-semibold">{m.displayName}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{m.type}</p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <Metric label="Akurasi" value={m.accuracy} />
                <Metric label="F1 Score" value={m.f1} />
                <Metric label="Precision" value={m.precision} />
                <Metric label="Recall" value={m.recall} />
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => setSelected(m)} className="flex-1 rounded-lg border border-border/60 bg-background/40 py-1.5 text-xs hover:bg-accent">Detail</button>
                {!isActive && (
                  <button onClick={() => activate(m)} className="flex-1 rounded-lg bg-primary/10 py-1.5 text-xs text-blue-400 ring-1 ring-primary/20 hover:bg-primary/20">Aktifkan</button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail panel */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">ROC Curve</h3>
            <Tag color="blue">AUC {selected.auc}</Tag>
          </div>
          <ROCCurve points={rocCurveData(selected.auc)} />
          <div className="mt-4 space-y-2 text-sm">
            <Row label="Dataset" value={selected.dataset} />
            <Row label="Tanggal Training" value={selected.trainedAt} />
            <Row label="Tipe" value={selected.type} />
            <Row label="Status" value={selected.status} />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{selected.description}</p>
        </div>

        <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Confusion Matrix</h3>
            <Tag color="violet">{selected.displayName}</Tag>
          </div>
          <ConfusionMatrix model={selected} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-border/40 bg-background/40 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><TrendingUp className="h-3.5 w-3.5 text-emerald-400" /> Akurasi</div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-400">{selected.accuracy}%</div>
            </div>
            <div className="rounded-lg border border-border/40 bg-background/40 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Activity className="h-3.5 w-3.5 text-blue-400" /> F1 Score</div>
              <div className="mt-1 font-mono text-xl font-bold text-blue-400">{selected.f1}%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-border/40 bg-background/40 p-2">
      <div className="text-[10px] uppercase text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-mono text-sm font-bold">{value}%</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/40 pb-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function ROCCurve({ points }: { points: { x: number; y: number }[] }) {
  const w = 280, h = 220, pad = 30;
  const maxX = 1, maxY = 1;
  const sx = (x: number) => pad + (x / maxX) * (w - pad * 2);
  const sy = (y: number) => h - pad - (y / maxY) * (h - pad * 2);
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.x)} ${sy(p.y)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <g key={t}>
          <line x1={sx(t)} y1={pad} x2={sx(t)} y2={h - pad} stroke="hsl(var(--border))" strokeWidth={0.5} />
          <line x1={pad} y1={sy(t)} x2={w - pad} y2={sy(t)} stroke="hsl(var(--border))" strokeWidth={0.5} />
          <text x={sx(t)} y={h - pad + 12} fill="hsl(var(--muted-foreground))" fontSize={8} textAnchor="middle">{t.toFixed(2)}</text>
          <text x={pad - 6} y={sy(t) + 3} fill="hsl(var(--muted-foreground))" fontSize={8} textAnchor="end">{t.toFixed(2)}</text>
        </g>
      ))}
      <line x1={pad} y1={h - pad} x2={w - pad} y2={pad} stroke="hsl(var(--muted-foreground))" strokeWidth={1} strokeDasharray="3,3" opacity={0.4} />
      <path d={path} fill="none" stroke="hsl(var(--chart-1))" strokeWidth={2} />
      <path d={`${path} L ${sx(1)} ${sy(0)} L ${sx(0)} ${sy(0)} Z`} fill="hsl(var(--chart-1))" opacity={0.1} />
      <text x={pad} y={14} fill="hsl(var(--muted-foreground))" fontSize={9}>True Positive Rate</text>
      <text x={w - pad} y={h - 2} fill="hsl(var(--muted-foreground))" fontSize={9} textAnchor="end">False Positive Rate</text>
    </svg>
  );
}

function ConfusionMatrix({ model }: { model: AIModel }) {
  // sample confusion matrix derived from accuracy
  const total = 1000;
  const correct = Math.round((model.accuracy / 100) * total);
  const tp = Math.round(correct * 0.62);
  const tn = Math.round(correct * 0.38);
  const fp = Math.round((total - correct) * 0.45);
  const fn = total - tp - tn - fp;
  const cells = [
    { l: 'TP', v: tp, desc: 'Rentan → Rentan', color: 'emerald' },
    { l: 'FP', v: fp, desc: 'Aman → Rentan', color: 'orange' },
    { l: 'FN', v: fn, desc: 'Rentan → Aman', color: 'red' },
    { l: 'TN', v: tn, desc: 'Aman → Aman', color: 'blue' },
  ];
  const colorMap: Record<string, string> = {
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    orange: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    red: 'bg-red-500/10 text-red-400 border-red-500/30',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  };
  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {cells.map((c) => (
          <div key={c.l} className={`rounded-lg border p-4 ${colorMap[c.color]}`}>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs">{c.l}</span>
              <span className="font-mono text-2xl font-bold">{c.v}</span>
            </div>
            <div className="mt-1 text-[10px] opacity-80">{c.desc}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>Total sampel: <span className="font-mono text-foreground">{total}</span></span>
        <span>Benar: <span className="font-mono text-emerald-400">{tp + tn}</span> · Salah: <span className="font-mono text-red-400">{fp + fn}</span></span>
      </div>
    </div>
  );
}
