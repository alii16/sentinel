import { ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className, withText = true, size = 'md' }: { className?: string; withText?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const text = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className={cn('relative grid place-items-center rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/5 ring-1 ring-blue-500/30', dim)}>
        <ShieldCheck className="h-[58%] w-[58%] text-blue-400" />
        <div className="absolute inset-0 rounded-lg bg-blue-500/20 blur-md -z-10" />
      </div>
      {withText && (
        <div className="leading-none">
          <div className={cn('font-semibold tracking-tight', text)}>
            SENTINEL <span className="text-blue-400">AI</span>
          </div>
          <div className="mt-0.5 text-[10px] text-muted-foreground">AI Security Auditor</div>
        </div>
      )}
    </div>
  );
}
