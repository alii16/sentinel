import * as React from 'react';
import {
  Users, Trash2, ShieldCheck, ScrollText, FileText, Download,
  Settings as SettingsIcon, User, Mail, Lock, Bell, Palette, Globe, Shield, Save, Brain, Key,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { Tag } from './common';
import { toast } from 'sonner';

export function AdminUsersPage() {
  const { users, removeUser, addLog } = useApp();
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total Pengguna" value={users.length} icon={Users} tint="blue" />
        <Stat label="Administrator" value={users.filter((u) => u.role === 'administrator').length} icon={ShieldCheck} tint="emerald" />
        <Stat label="Pengguna" value={users.filter((u) => u.role === 'pengguna').length} icon={User} tint="violet" />
      </div>
      <div className="rounded-xl border border-border/60 bg-card/40 backdrop-blur-xl overflow-hidden">
        <div className="border-b border-border/60 p-4">
          <h3 className="font-semibold">Kelola Pengguna</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-background/40 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Pengguna</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Peran</th>
                <th className="hidden px-4 py-3 text-left md:table-cell">Bergabung</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-border/40 hover:bg-accent/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                        u.avatarColor === 'blue' ? 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/30' :
                        u.avatarColor === 'emerald' ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30' :
                        'bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/30'
                      }`}>{u.name[0]}</span>
                      <span className="font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{u.email}</td>
                  <td className="px-4 py-3">
                    <Tag color={u.role === 'administrator' ? 'emerald' : 'blue'}>
                      {u.role === 'administrator' ? 'Administrator' : 'Pengguna'}
                    </Tag>
                  </td>
                  <td className="hidden px-4 py-3 text-xs text-muted-foreground md:table-cell">
                    {new Date(u.createdAt).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => {
                        if (users.length <= 1) { toast.error('Tidak dapat menghapus pengguna terakhir'); return; }
                        removeUser(u.id);
                        addLog({ userId: u.id, userName: u.name, action: 'Hapus Pengguna', detail: `Akun ${u.name} dihapus oleh administrator.`, level: 'warning' });
                        toast.success('Pengguna dihapus');
                      }}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminLogsPage() {
  const { logs } = useApp();
  const [filter, setFilter] = React.useState('all');
  const filtered = logs.filter((l) => filter === 'all' || l.level === filter);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {['all', 'info', 'warning', 'error'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg border px-3 py-1.5 text-xs capitalize transition-all ${
              filter === f ? 'border-primary/40 bg-primary/5 text-primary' : 'border-border/60 text-muted-foreground hover:bg-accent'
            }`}
          >
            {f === 'all' ? 'Semua' : f === 'info' ? 'Info' : f === 'warning' ? 'Peringatan' : 'Error'}
            <span className="ml-1.5 font-mono text-[10px] opacity-60">{f === 'all' ? logs.length : logs.filter((l) => l.level === f).length}</span>
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-border/60 bg-card/40 backdrop-blur-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-background/40 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Level</th>
                <th className="px-4 py-3 text-left">Aksi</th>
                <th className="px-4 py-3 text-left">Detail</th>
                <th className="px-4 py-3 text-left">Pengguna</th>
                <th className="px-4 py-3 text-left">Waktu</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">Belum ada log</td></tr>
              )}
              {filtered.map((l) => (
                <tr key={l.id} className="border-b border-border/40 hover:bg-accent/40">
                  <td className="px-4 py-3">
                    <Tag color={l.level === 'error' ? 'red' : l.level === 'warning' ? 'amber' : 'blue'}>{l.level}</Tag>
                  </td>
                  <td className="px-4 py-3">{l.action}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{l.detail}</td>
                  <td className="px-4 py-3 text-xs">{l.userName}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(l.createdAt).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminReportsPage() {
  const { scans } = useApp();
  return (
    <div className="rounded-xl border border-border/60 bg-card/40 backdrop-blur-xl overflow-hidden">
      <div className="border-b border-border/60 p-4">
        <h3 className="font-semibold">Kelola Laporan</h3>
        <p className="mt-1 text-xs text-muted-foreground">Seluruh laporan audit yang dihasilkan dalam sistem</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-background/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">URL</th>
              <th className="px-4 py-3 text-left">Skor</th>
              <th className="px-4 py-3 text-left">Kategori</th>
              <th className="px-4 py-3 text-left">Tanggal</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {scans.map((s) => (
              <tr key={s.id} className="border-b border-border/40 hover:bg-accent/40">
                <td className="px-4 py-3 font-mono text-xs">{s.url}</td>
                <td className="px-4 py-3"><span className={`font-mono font-bold ${s.score >= 75 ? 'text-emerald-400' : s.score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{s.score}</span></td>
                <td className="px-4 py-3"><Tag color={s.score >= 75 ? 'emerald' : s.score >= 50 ? 'amber' : 'red'}>{s.scoreCategory}</Tag></td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(s.completedAt).toLocaleDateString('id-ID', { dateStyle: 'short' })}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => toast.success('Laporan diunduh', { description: 'Format JSON' })} className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                    <Download className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { activeModel, setActiveModel } = useApp();
  const [notifications, setNotifications] = React.useState(true);
  const [autoScan, setAutoScan] = React.useState(false);
  const [theme, setTheme] = React.useState('dark');
  const [language, setLanguage] = React.useState('id');

  return (
    <div className="space-y-4">
      <SettingsCard icon={Brain} title="Model AI" desc="Konfigurasi model machine learning">
        <div className="space-y-3">
          <Row label="Model Aktif" desc="Model yang digunakan untuk pemindaian baru">
            <select value={activeModel} onChange={(e) => { setActiveModel(e.target.value as never); toast.success('Model diubah'); }} className="h-9 rounded-lg border border-border/60 bg-background/40 px-3 text-sm">
              {['Random Forest', 'XGBoost', 'CNN', 'Decision Tree', 'Support Vector Machine'].map((m) => <option key={m}>{m}</option>)}
            </select>
          </Row>
          <Row label="Pemindaian Otomatis" desc="Jalankan ulang audit terjadwal">
            <Switch checked={autoScan} onChange={setAutoScan} />
          </Row>
        </div>
      </SettingsCard>

      <SettingsCard icon={Bell} title="Notifikasi" desc="Pengaturan notifikasi sistem">
        <div className="space-y-3">
          <Row label="Notifikasi Email" desc="Terima email saat pemindaian selesai">
            <Switch checked={notifications} onChange={setNotifications} />
          </Row>
          <Row label="Alert Kerentanan Kritis" desc="Beri tahu saat kerentanan kritis terdeteksi">
            <Switch checked={true} onChange={() => {}} />
          </Row>
        </div>
      </SettingsCard>

      <SettingsCard icon={Palette} title="Tampilan" desc="Preferensi tampilan">
        <div className="space-y-3">
          <Row label="Tema" desc="Dark theme direkomendasikan">
            <select value={theme} onChange={(e) => setTheme(e.target.value)} className="h-9 rounded-lg border border-border/60 bg-background/40 px-3 text-sm">
              <option value="dark">Gelap</option>
              <option value="light">Terang</option>
            </select>
          </Row>
          <Row label="Bahasa" desc="Bahasa antarmuka">
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="h-9 rounded-lg border border-border/60 bg-background/40 px-3 text-sm">
              <option value="id">Bahasa Indonesia</option>
              <option value="en">English</option>
            </select>
          </Row>
        </div>
      </SettingsCard>

      <SettingsCard icon={Shield} title="Keamanan" desc="Konfigurasi keamanan akun">
        <div className="space-y-3">
          <Row label="Autentikasi Dua Faktor" desc="Tingkatkan keamanan akun">
            <Switch checked={false} onChange={() => toast.info('Fitur 2FA segera hadir')} />
          </Row>
          <Row label="Sesi Aktif" desc="Kelola perangkat yang masuk">
            <button className="text-xs text-blue-400 hover:text-blue-300">Lihat sesi</button>
          </Row>
        </div>
      </SettingsCard>

      <div className="flex justify-end">
        <button onClick={() => toast.success('Pengaturan disimpan')} className="flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Save className="h-4 w-4" /> Simpan Pengaturan
        </button>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user } = useApp();
  if (!user) return null;
  const [name, setName] = React.useState(user.name);
  const [email, setEmail] = React.useState(user.email);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className={`flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold ${
            user.avatarColor === 'blue' ? 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/30' :
            user.avatarColor === 'emerald' ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30' :
            'bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/30'
          }`}>{user.name[0]}</div>
          <div>
            <h2 className="text-xl font-semibold">{user.name}</h2>
            <div className="mt-1 flex items-center gap-2">
              <Tag color={user.role === 'administrator' ? 'emerald' : 'blue'}>
                {user.role === 'administrator' ? 'Administrator' : 'Pengguna'}
              </Tag>
              <span className="text-xs text-muted-foreground">ID: {user.id}</span>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">Bergabung {new Date(user.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
        <h3 className="mb-4 font-semibold">Informasi Akun</h3>
        <div className="space-y-4">
          <Field label="Nama Lengkap" icon={User}>
            <input value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-lg border border-border/60 bg-background/40 px-3 text-sm focus:border-primary/50 focus:outline-none" />
          </Field>
          <Field label="Email" icon={Mail}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 w-full rounded-lg border border-border/60 bg-background/40 px-3 text-sm focus:border-primary/50 focus:outline-none" />
          </Field>
        </div>
      </div>

      <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
        <h3 className="mb-4 font-semibold">Ubah Password</h3>
        <div className="space-y-4">
          <Field label="Password Saat Ini" icon={Lock}>
            <input type="password" placeholder="••••••••" className="h-10 w-full rounded-lg border border-border/60 bg-background/40 px-3 text-sm focus:border-primary/50 focus:outline-none" />
          </Field>
          <Field label="Password Baru" icon={Lock}>
            <input type="password" placeholder="••••••••" className="h-10 w-full rounded-lg border border-border/60 bg-background/40 px-3 text-sm focus:border-primary/50 focus:outline-none" />
          </Field>
          <Field label="Konfirmasi Password" icon={Lock}>
            <input type="password" placeholder="••••••••" className="h-10 w-full rounded-lg border border-border/60 bg-background/40 px-3 text-sm focus:border-primary/50 focus:outline-none" />
          </Field>
        </div>
      </div>

      <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
        <h3 className="mb-4 font-semibold">API Access</h3>
        <div className="flex items-center gap-3 rounded-lg border border-border/40 bg-background/40 p-3">
          <Key className="h-4 w-4 text-muted-foreground" />
          <code className="flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-muted-foreground">
            sk-sentinel-••••••••••••••••••••••••••••••••
          </code>
          <button onClick={() => toast.success('API key disalin')} className="text-xs text-blue-400 hover:text-blue-300">Salin</button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Gunakan API key untuk integrasi sistem dengan endpoint REST API.</p>
      </div>

      <div className="flex justify-end gap-2">
        <button className="h-9 rounded-lg border border-border/60 px-4 text-sm hover:bg-accent">Batal</button>
        <button onClick={() => toast.success('Profil diperbarui')} className="flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Save className="h-4 w-4" /> Simpan Perubahan
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon, tint }: { label: string; value: number; icon: React.ComponentType<{ className?: string }>; tint: string }) {
  const colors: Record<string, string> = { blue: 'text-blue-400', emerald: 'text-emerald-400', violet: 'text-violet-400' };
  return (
    <div className="rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Icon className={`h-4 w-4 ${colors[tint]}`} />
      </div>
      <div className="mt-2 font-mono text-3xl font-bold">{value}</div>
    </div>
  );
}

function SettingsCard({ icon: Icon, title, desc, children }: { icon: React.ComponentType<{ className?: string }>; title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
          <Icon className="h-4 w-4 text-blue-400" />
        </div>
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Row({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/40 pb-3 last:border-0 last:pb-0">
      <div>
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
      {children}
    </div>
  );
}

function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-muted'}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  );
}

function Field({ label, icon: Icon, children }: { label: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <div className="[&_input]:pl-9">{children}</div>
      </div>
    </div>
  );
}

export { SettingsIcon, ScrollText, FileText, Globe };
