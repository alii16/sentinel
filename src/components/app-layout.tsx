import * as React from 'react';
import { Menu, Bell, Search, ChevronRight } from 'lucide-react';
import { Sidebar } from './sidebar';
import { Logo } from './brand';
import { useNav, type RouteKey } from '@/lib/nav';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';

const ROUTE_TITLES: Record<RouteKey, { title: string; desc: string }> = {
  dashboard: { title: 'Dashboard', desc: 'Ringkasan aktivitas audit keamanan' },
  'scan-new': { title: 'Pemindaian Baru', desc: 'Mulai audit keamanan website baru menggunakan AI' },
  'scan-result': { title: 'Hasil Pemindaian', desc: 'Detail hasil audit keamanan' },
  history: { title: 'Riwayat Pemindaian', desc: 'Seluruh riwayat audit keamanan' },
  reports: { title: 'Laporan', desc: 'Hasilkan dan unduh laporan audit' },
  models: { title: 'Model AI', desc: 'Katalog model machine learning' },
  dataset: { title: 'Dataset', desc: 'Kelola dan impor dataset pelatihan' },
  'admin-users': { title: 'Kelola Pengguna', desc: 'Administrasi akun pengguna' },
  'admin-logs': { title: 'Log Sistem', desc: 'Catatan aktivitas sistem' },
  'admin-reports': { title: 'Kelola Laporan', desc: 'Administrasi seluruh laporan audit' },
  settings: { title: 'Pengaturan', desc: 'Konfigurasi sistem' },
  profile: { title: 'Profil', desc: 'Akun dan preferensi Anda' },
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const { route, goTo } = useNav();
  const { user, logs } = useApp();
  const meta = ROUTE_TITLES[route];
  const recentUnread = logs.slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-2xl lg:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-md p-2 text-muted-foreground hover:bg-accent lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="lg:hidden">
            <Logo withText={false} size="sm" />
          </div>
          <div className="hidden lg:block">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>SENTINEL AI</span>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground">{meta.title}</span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder="Cari kerentanan, URL, laporan..."
                className="h-9 w-64 rounded-lg border border-border/60 bg-card/40 pl-9 pr-3 text-sm placeholder:text-muted-foreground/60 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
              />
            </div>
            <button className="relative rounded-md p-2 text-muted-foreground hover:bg-accent" title="Notifikasi">
              <Bell className="h-5 w-5" />
              {recentUnread.length > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-background" />
              )}
            </button>
            <button
              onClick={() => goTo('app', 'profile')}
              className={cn(
                'flex items-center gap-2.5 rounded-full border border-border/60 bg-card/40 py-1 pl-1 pr-3 transition-all hover:border-border'
              )}
            >
              <Avatar color={user?.avatarColor} name={user?.name} />
              <div className="hidden text-left lg:block">
                <div className="text-xs font-medium leading-tight">{user?.name}</div>
                <div className="text-[10px] capitalize leading-tight text-muted-foreground">
                  {user?.role === 'administrator' ? 'Administrator' : 'Pengguna'}
                </div>
              </div>
            </button>
          </div>
        </header>
        <main className="p-4 lg:p-8">
          <div className="mb-6 hidden lg:block">
            <h1 className="text-2xl font-semibold tracking-tight">{meta.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{meta.desc}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

function Avatar({ color, name }: { color?: string; name?: string }) {
  const initial = name?.[0]?.toUpperCase() ?? '?';
  const map: Record<string, string> = {
    blue: 'bg-blue-500/20 text-blue-300 ring-blue-500/30',
    emerald: 'bg-emerald-500/20 text-emerald-300 ring-emerald-500/30',
    violet: 'bg-violet-500/20 text-violet-300 ring-violet-500/30',
  };
  return (
    <span
      className={cn(
        'grid h-7 w-7 place-items-center rounded-full text-xs font-semibold ring-1',
        map[color ?? 'blue']
      )}
    >
      {initial}
    </span>
  );
}
