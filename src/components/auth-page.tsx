import * as React from 'react';
import { useApp } from '@/lib/store';
import { useNav } from '@/lib/nav';
import { Logo } from '@/components/brand';
import { ShieldCheck, Lock, Mail, User, ArrowRight, Github, ShieldAlert, Brain } from 'lucide-react';
import { toast } from 'sonner';

export function AuthPage({ mode }: { mode: 'login' | 'register' | 'forgot' }) {
  const { login, register } = useApp();
  const { goTo } = useNav();
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      if (mode === 'login') {
        login(email || 'pengguna@sentinel.ai', password);
        toast.success('Berhasil masuk', { description: 'Selamat datang kembali di SENTINEL AI.' });
        goTo('app', 'dashboard');
      } else if (mode === 'register') {
        register(name || 'Pengguna Baru', email || 'pengguna@sentinel.ai', password);
        toast.success('Akun berhasil dibuat', { description: 'Akun Anda siap digunakan.' });
        goTo('app', 'dashboard');
      } else {
        toast.success('Tautan reset terkirim', { description: `Periksa kotak masuk ${email || 'email Anda'}.` });
        goTo('landing');
      }
      setLoading(false);
    }, 900);
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="grid min-h-screen lg:grid-cols-2">
        <AuthLeftPanel />
        <div className="relative flex items-center justify-center p-6">
          <div className="absolute inset-0 grid-bg opacity-40 lg:opacity-0" />
          <div className="relative z-10 w-full max-w-md">
            <div className="mb-6 flex justify-center lg:hidden">
              <button onClick={() => goTo('landing')}>
                <Logo size="lg" />
              </button>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/60 p-8 backdrop-blur-xl">
              <h1 className="text-xl font-semibold tracking-tight">
                {mode === 'login' && 'Masuk ke akun'}
                {mode === 'register' && 'Buat akun baru'}
                {mode === 'forgot' && 'Lupa password'}
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {mode === 'login' && 'Masuk untuk mulai audit keamanan dengan AI.'}
                {mode === 'register' && 'Daftar untuk menggunakan SENTINEL AI.'}
                {mode === 'forgot' && 'Kami akan mengirimkan tautan reset ke email Anda.'}
              </p>

              <form onSubmit={submit} className="mt-6 space-y-4">
                {mode === 'register' && (
                  <Field label="Nama Lengkap" icon={User}>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="auth-input"
                    />
                  </Field>
                )}
                <Field label="Email" icon={Mail}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@perusahaan.id"
                    className="auth-input"
                  />
                </Field>
                {mode !== 'forgot' && (
                  <Field label="Password" icon={Lock}>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="auth-input"
                    />
                  </Field>
                )}

                {mode === 'login' && (
                  <div className="flex items-center justify-between text-xs">
                    <button type="button" onClick={() => goTo('landing')} className="text-muted-foreground hover:text-foreground">
                      Kembali ke beranda
                    </button>
                    <button type="button" onClick={() => goTo('forgot')} className="text-blue-400 hover:text-blue-300">
                      Lupa password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary font-medium text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      {mode === 'login' && 'Masuk'}
                      {mode === 'register' && 'Daftar Sekarang'}
                      {mode === 'forgot' && 'Kirim Tautan Reset'}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </form>

              {mode === 'login' && (
                <>
                  <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-border/60" />
                    <span className="text-[11px] text-muted-foreground">ATAU MASUK DEMO SEBAGAI</span>
                    <div className="h-px flex-1 bg-border/60" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        login('admin@sentinel.ai', 'demo');
                        toast.success('Masuk sebagai Administrator');
                        goTo('app', 'dashboard');
                      }}
                      className="flex h-10 items-center justify-center gap-2 rounded-lg border border-border/60 bg-card/40 text-sm transition-all hover:border-primary/40 hover:bg-primary/5"
                    >
                      <ShieldAlert className="h-4 w-4 text-orange-400" />
                      Admin
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        login('pengguna@sentinel.ai', 'demo');
                        toast.success('Masuk sebagai Pengguna');
                        goTo('app', 'dashboard');
                      }}
                      className="flex h-10 items-center justify-center gap-2 rounded-lg border border-border/60 bg-card/40 text-sm transition-all hover:border-primary/40 hover:bg-primary/5"
                    >
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      Pengguna
                    </button>
                  </div>
                </>
              )}

              <div className="mt-6 text-center text-sm text-muted-foreground">
                {mode === 'login' && (
                  <>
                    Belum punya akun?{' '}
                    <button onClick={() => goTo('register')} className="font-medium text-blue-400 hover:text-blue-300">
                      Daftar sekarang
                    </button>
                  </>
                )}
                {mode === 'register' && (
                  <>
                    Sudah punya akun?{' '}
                    <button onClick={() => goTo('login')} className="font-medium text-blue-400 hover:text-blue-300">
                      Masuk
                    </button>
                  </>
                )}
                {mode === 'forgot' && (
                  <button onClick={() => goTo('login')} className="font-medium text-blue-400 hover:text-blue-300">
                    Kembali ke halaman masuk
                  </button>
                )}
              </div>
            </div>
            <div className="mt-6 flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5"><Github className="h-3.5 w-3.5" /> v2.4.0</span>
              <span>·</span>
              <span className="flex items-center gap-1.5"><Brain className="h-3.5 w-3.5" /> Model: Random Forest</span>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .auth-input {
          width: 100%;
          height: 2.75rem;
          border-radius: 0.5rem;
          border: 1px solid hsl(var(--border));
          background: hsl(var(--background) / 0.4);
          padding: 0 0.75rem 0 2.5rem;
          font-size: 0.875rem;
          color: hsl(var(--foreground));
        }
        .auth-input::placeholder { color: hsl(var(--muted-foreground) / 0.6); }
        .auth-input:focus { border-color: hsl(var(--primary) / 0.5); outline: none; box-shadow: 0 0 0 3px hsl(var(--primary) / 0.15); }
      `}</style>
    </div>
  );
}

function Field({ label, icon: Icon, children }: { label: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        {children}
      </div>
    </div>
  );
}

function AuthLeftPanel() {
  const { goTo } = useNav();
  const features = [
    { icon: ShieldCheck, title: 'Audit Otomatis Berbasis AI', desc: 'Pemindaian kerentanan menggunakan model Machine Learning dengan standar OWASP Top 10.' },
    { icon: Brain, title: 'Model Multi-Algoritma', desc: 'Random Forest, XGBoost, CNN, Decision Tree, dan SVM untuk prediksi kerentanan.' },
    { icon: ShieldAlert, title: 'Rekomendasi Terperinci', desc: 'Contoh kode rentan dan aman, referensi CWE/OWASP, serta tingkat risiko.' },
  ];
  return (
    <div className="relative hidden overflow-hidden border-r border-border/60 bg-card/30 lg:flex lg:flex-col lg:justify-between lg:p-12">
      <div className="absolute inset-0 grid-bg opacity-30" />
      <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-emerald-500/10 blur-[120px]" />
      <div className="relative z-10">
        <button onClick={() => goTo('landing')}>
          <Logo size="lg" />
        </button>
      </div>
      <div className="relative z-10 max-w-lg">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/5 px-3 py-1 text-xs text-blue-300">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />
          Sistem Audit Keamanan Generasi Baru
        </div>
        <h2 className="text-3xl font-bold leading-tight tracking-tight">
          Audit Keamanan Website Otomatis Berbasis
          <span className="text-gradient-blue"> Machine Learning</span>
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">
          SENTINEL AI menggabungkan crawler web modern dengan model klasifikasi AI untuk mendeteksi kerentanan sesuai standar OWASP Top 10 — lengkap dengan confidence score, rekomendasi, dan contoh perbaikan.
        </p>
        <div className="mt-8 space-y-4">
          {features.map((f) => (
            <div key={f.title} className="flex gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 ring-1 ring-blue-500/20">
                <f.icon className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <div className="text-sm font-medium">{f.title}</div>
                <div className="text-xs text-muted-foreground">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative z-10 flex items-center gap-3 text-xs text-muted-foreground">
        <ShieldCheck className="h-4 w-4 text-blue-400" />
        Patuh OWASP Top 10 · ISO 27001 · CIS Benchmarks
      </div>
    </div>
  );
}

