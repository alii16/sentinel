import * as React from 'react';
import { cn } from '@/lib/utils';

const severityMap = {
  Kritis: 'bg-red-500/10 text-red-400 border-red-500/30',
  Tinggi: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
  Sedang: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  Rendah: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  Informasi: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
} as const;

const tagMap = {
  blue: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  red: 'bg-red-500/10 text-red-400 border-red-500/30',
  green: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  amber: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  orange: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
  violet: 'bg-violet-500/10 text-violet-400 border-violet-500/30',
  purple: 'bg-violet-500/10 text-violet-400 border-violet-500/30',
  slate: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
} as const;

type TagColor = keyof typeof tagMap;

export function SeverityBadge({ severity }: { severity: keyof typeof severityMap }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        severityMap[severity]
      )}
    >
      {severity}
    </span>
  );
}

export function Tag({
  children,
  color = 'blue',
  className,
}: {
  children: React.ReactNode;
  color?: TagColor;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tagMap[color],
        className
      )}
    >
      {children}
    </span>
  );
}

export function ScoreRing({ score, size = 120 }: { score: number; size?: number }) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  const color = score >= 90 ? '#10b981' : score >= 75 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-2xl font-bold" style={{ color }}>
          {score}
        </span>
        <span className="text-[10px] text-muted-foreground">Skor</span>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tint = 'blue',
  sub,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  tint?: TagColor;
  sub?: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border/60 bg-card/60 p-5 backdrop-blur-xl transition-all hover:border-border">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg border', tagMap[tint])}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 font-mono text-3xl font-bold tracking-tight">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
      <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-primary/5 blur-2xl transition-all group-hover:bg-primary/10" />
    </div>
  );
}
