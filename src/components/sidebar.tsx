import * as React from 'react';
import {
  LayoutDashboard,
  Radar,
  History,
  FileText,
  Brain,
  Database,
  Settings,
  UserCircle,
  LogOut,
  ShieldAlert,
  ScrollText,
  Users,
  X,
} from 'lucide-react';
import { Logo } from './brand';
import { cn } from '@/lib/utils';
import { useNav, type RouteKey } from '@/lib/nav';
import { useApp } from '@/lib/store';

interface NavItem {
  key: RouteKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  badge?: string;
}

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Utama',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { key: 'scan-new', label: 'Pemindaian Baru', icon: Radar },
      { key: 'history', label: 'Riwayat Pemindaian', icon: History },
      { key: 'reports', label: 'Laporan', icon: FileText },
    ],
  },
  {
    title: 'AI',
    items: [
      { key: 'models', label: 'Model AI', icon: Brain },
      { key: 'dataset', label: 'Dataset', icon: Database },
    ],
  },
  {
    title: 'Administrasi',
    items: [
      { key: 'admin-users', label: 'Kelola Pengguna', icon: Users, adminOnly: true },
      { key: 'admin-logs', label: 'Log Sistem', icon: ScrollText, adminOnly: true },
      { key: 'admin-reports', label: 'Kelola Laporan', icon: ShieldAlert, adminOnly: true },
    ],
  },
  {
    title: 'Akun',
    items: [
      { key: 'settings', label: 'Pengaturan', icon: Settings },
      { key: 'profile', label: 'Profil', icon: UserCircle },
    ],
  },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { route, goTo } = useNav();
  const { user, logout, activeModel } = useApp();

  const items = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((i) => !i.adminOnly || user?.role === 'administrator'),
  }));

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden',
          open ? 'block' : 'hidden'
        )}
        onClick={onClose}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border/60 bg-card/80 backdrop-blur-2xl transition-transform lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border/60 px-5">
          <Logo />
          <button onClick={onClose} className="rounded-md p-1.5 text-muted-foreground hover:bg-accent lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {items.map((section) => (
            <div key={section.title} className="mb-5">
              <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                {section.title}
              </div>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const active = route === item.key || (item.key === 'history' && route === 'scan-result');
                  return (
                    <button
                      key={item.key}
                      onClick={() => {
                        goTo('app', item.key);
                        onClose();
                      }}
                      className={cn(
                        'group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all',
                        active
                          ? 'bg-primary/10 text-primary ring-1 ring-primary/20'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                      )}
                    >
                      <item.icon className={cn('h-4 w-4 shrink-0', active && 'text-primary')} />
                      <span className="flex-1 text-left">{item.label}</span>
                      {active && <div className="h-1.5 w-1.5 rounded-full bg-primary" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-border/60 p-3">
          <div className="mb-2 rounded-lg border border-border/60 bg-background/40 p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground">Model AI Aktif</span>
              <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Online
              </span>
            </div>
            <div className="mt-1 font-mono text-xs font-semibold">{activeModel}</div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-all hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
