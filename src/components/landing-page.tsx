import * as React from 'react';
import {
  ShieldCheck,
  Radar,
  Brain,
  Zap,
  Globe,
  Lock,
  Code2,
  FileText,
  Network,
  ChevronRight,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Bot,
  GitBranch,
  Activity,
  Bug,
  Server,
  AlertTriangle,
  ScrollText,
  Mail,
  Github,
  Twitter,
  Linkedin,
} from 'lucide-react';
import { Logo } from './brand';
import { useNav } from '@/lib/nav';
import { Tag } from './common';
import { OWASP_TOP10 } from '@/lib/ai-engine';

export function LandingPage() {
  const { goTo } = useNav();
  return (
    <div className="min-h-screen bg-background">
      <LandingHeader onCta={() => goTo('login')} onDashboard={() => goTo('app', 'dashboard')} onLogo={() => goTo('landing')} />
      <Hero onCta={() => goTo('register')} onDemo={() => goTo('login')} />
      <TrustedBy />
      <About />
      <HowAIWorks />
      <Advantages />
      <Features />
      <OWASPSection />
      <TechStack />
      <SystemFlow />
      <ScreenshotDashboard onCta={() => goTo('register')} />
      <FAQ />
      <Contact />
      <LandingFooter onLogo={() => goTo('landing')} />
    </div>
  );
}

function LandingHeader({ onCta, onDashboard, onLogo }: { onCta: () => void; onDashboard: () => void; onLogo: () => void }) {
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const links = [
    { label: 'Tentang', href: '#tentang' },
    { label: 'Cara Kerja AI', href: '#cara-kerja' },
    { label: 'Fitur', href: '#fitur' },
    { label: 'OWASP Top 10', href: '#owasp' },
    { label: 'Teknologi', href: '#teknologi' },
    { label: 'FAQ', href: '#faq' },
  ];
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all ${
        scrolled ? 'border-b border-border/60 bg-background/80 backdrop-blur-2xl' : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
        <button onClick={onLogo}>
          <Logo />
        </button>
        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={onDashboard} className="hidden rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground sm:block">
            Masuk
          </button>
          <button
            onClick={onCta}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-all hover:opacity-90"
          >
            Mulai Gratis
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero({ onCta, onDemo }: { onCta: () => void; onDemo: () => void }) {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 lg:pt-40">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 grid-bg animate-grid-move opacity-40" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-blue-500/10 blur-[160px]" />
        <div className="absolute right-0 top-1/3 h-72 w-72 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute left-0 top-2/3 h-72 w-72 rounded-full bg-violet-500/10 blur-[120px]" />
      </div>
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/40 px-3 py-1 text-xs text-muted-foreground backdrop-blur-xl">
            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Didukung oleh Random Forest, XGBoost & CNN
            <ChevronRight className="h-3 w-3" />
          </div>
          <h1 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Audit Keamanan Website
            <br />
            <span className="text-gradient-blue">Berbasis Machine Learning</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg">
            SENTINEL AI mengotomatiskan audit keamanan website menggunakan model Machine Learning untuk mendeteksi kerentanan sesuai standar OWASP Top 10 — dengan confidence score, rekomendasi perbaikan, dan referensi CWE.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              onClick={onCta}
              className="group flex h-11 items-center gap-2 rounded-lg bg-primary px-6 font-medium text-primary-foreground transition-all hover:bg-primary/90 glow-blue"
            >
              Mulai Pemindaian Gratis
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              onClick={onDemo}
              className="flex h-11 items-center gap-2 rounded-lg border border-border/60 bg-card/40 px-6 font-medium backdrop-blur-xl transition-all hover:bg-card/80"
            >
              <Globe className="h-4 w-4 text-muted-foreground" />
              Lihat Demo
            </button>
          </div>
          <div className="mt-6 flex items-center justify-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Tanpa kartu kredit</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> 5 model AI siap pakai</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Patuh OWASP</span>
          </div>
        </div>
        <HeroIllustration />
      </div>
    </section>
  );
}

function HeroIllustration() {
  return (
    <div className="relative mx-auto mt-16 max-w-5xl">
      <div className="absolute inset-x-0 -top-8 h-32 bg-blue-500/20 blur-[80px]" />
      <div className="relative rounded-2xl border border-border/60 bg-card/40 p-2 backdrop-blur-2xl">
        <div className="rounded-xl border border-border/40 bg-background/60 overflow-hidden">
          <div className="flex items-center gap-1.5 border-b border-border/40 px-4 py-2.5">
            <div className="flex gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
              <div className="h-2.5 w-2.5 rounded-full bg-amber-500/60" />
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/60" />
            </div>
            <div className="mx-auto flex items-center gap-2 rounded-md border border-border/40 bg-card/40 px-3 py-1 text-[11px] text-muted-foreground">
              <Lock className="h-3 w-3 text-emerald-400" />
              sentinel.ai/dashboard
            </div>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-3">
            {[
              { l: 'Security Score', v: '87', t: 'Aman', c: 'text-emerald-400' },
              { l: 'Kerentanan', v: '12', t: 'Terdeteksi', c: 'text-amber-400' },
              { l: 'Risiko Tinggi', v: '2', t: 'Kritis', c: 'text-red-400' },
            ].map((s) => (
              <div key={s.l} className="rounded-lg border border-border/40 bg-card/40 p-4">
                <div className="text-xs text-muted-foreground">{s.l}</div>
                <div className="mt-1 font-mono text-2xl font-bold">{s.v}</div>
                <div className={`mt-0.5 text-xs ${s.c}`}>{s.t}</div>
              </div>
            ))}
          </div>
          <div className="grid gap-3 px-4 pb-4 lg:grid-cols-2">
            <div className="rounded-lg border border-border/40 bg-card/40 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Distribusi Kerentanan</span>
                <Activity className="h-3.5 w-3.5 text-blue-400" />
              </div>
              <div className="space-y-2">
                {[
                  { l: 'SQL Injection', v: 60, c: 'bg-red-500' },
                  { l: 'XSS', v: 45, c: 'bg-orange-500' },
                  { l: 'Security Misconfig', v: 80, c: 'bg-amber-500' },
                  { l: 'Broken Auth', v: 30, c: 'bg-blue-500' },
                ].map((b) => (
                  <div key={b.l}>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="text-muted-foreground">{b.l}</span>
                      <span className="font-mono">{b.v}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className={`h-full ${b.c}`} style={{ width: `${b.v}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-lg border border-border/40 bg-card/40 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Aktivitas AI</span>
                <Bot className="h-3.5 w-3.5 text-blue-400" />
              </div>
              <div className="space-y-2 font-mono text-[11px]">
                {[
                  { t: '21:04:12', m: 'Memulai crawler pada contoh.com', c: 'text-blue-400' },
                  { t: '21:04:18', m: 'Ekstraksi 28 fitur dari 14 halaman', c: 'text-muted-foreground' },
                  { t: '21:04:25', m: 'Model CNN: 3 kerentanan terdeteksi', c: 'text-amber-400' },
                  { t: '21:04:31', m: 'Skor keamanan dihitung: 87/100', c: 'text-emerald-400' },
                ].map((r, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-muted-foreground">{r.t}</span>
                    <span className={r.c}>{r.m}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {['Python', 'FastAPI', 'Scikit-Learn', 'XGBoost', 'BeautifulSoup', 'MySQL'].map((t) => (
          <span key={t} className="rounded-md border border-border/40 bg-card/40 px-2.5 py-1 text-[11px] text-muted-foreground">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function TrustedBy() {
  const orgs = ['Bank Digital', 'E-Commerce', 'Fintech', 'Universitas', 'Kementerian', 'Startup SaaS'];
  return (
    <section className="border-y border-border/40 bg-card/20 py-8">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center text-xs text-muted-foreground">Digunakan oleh tim keamanan di berbagai sektor</div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {orgs.map((o) => (
            <div key={o} className="flex items-center gap-2 text-sm text-muted-foreground/60">
              <ShieldCheck className="h-4 w-4" /> {o}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="tentang" className="py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead label="Tentang Sistem" title="Bukan sekadar scanner berbasis aturan" desc="SENTINEL AI adalah sistem audit keamanan otomatis yang benar-benar memanfaatkan kecerdasan buatan. Alih-alih pencocokan pola statis, sistem melakukan ekstraksi fitur dan klasifikasi machine learning untuk memprediksi kerentanan beserta tingkat keyakinannya." />
        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {[
            { icon: Brain, t: 'AI Prediktif', d: 'Model Random Forest, XGBoost, dan CNN melakukan klasifikasi dari vektor fitur untuk memprediksi kerentanan dengan confidence score.' },
            { icon: Network, t: 'Crawler Modern', d: 'BeautifulSoup dan Requests menjelajah halaman, form, parameter, cookie, header, dan skrip untuk mengumpulkan bahan analisis.' },
            { icon: FileText, t: 'Laporan Lengkap', d: 'Setiap kerentanan disertai alasan, dampak, rekomendasi, contoh kode rentan & aman, serta referensi CWE/OWASP.' },
          ].map((c) => (
            <div key={c.t} className="group relative overflow-hidden rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl transition-all hover:border-border">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <c.icon className="h-5 w-5 text-blue-400" />
              </div>
              <h3 className="mt-4 font-semibold">{c.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.d}</p>
              <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/5 blur-2xl transition-all group-hover:bg-primary/10" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowAIWorks() {
  const stages = [
    {
      n: '01', icon: Network, title: 'Crawler',
      items: ['Halaman', 'Link', 'Form', 'Input', 'Parameter', 'Cookie', 'Header', 'Script'],
      desc: 'Menjelajahi target dan mengumpulkan elemen yang relevan untuk analisis.',
    },
    {
      n: '02', icon: Cpu, title: 'Feature Extraction',
      items: ['HTTP Header', 'Status Code', 'Server', 'Cookie', 'Meta Tag', 'DOM', 'Input Form', 'Script', 'Response Header', 'Request Parameter'],
      desc: 'Mengubah temuan menjadi vektor fitur numerik untuk dikonsumsi model ML.',
    },
    {
      n: '03', icon: Brain, title: 'Machine Learning',
      items: ['Random Forest', 'XGBoost', 'CNN', 'Decision Tree', 'SVM'],
      desc: 'Model melakukan klasifikasi berdasarkan dataset hasil training untuk memprediksi kerentanan.',
    },
  ];
  return (
    <section id="cara-kerja" className="py-24 relative">
      <div className="absolute inset-0 -z-10 bg-radial-fade" />
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead label="Cara Kerja AI" title="Tiga tahap pipeline kecerdasan buatan" desc="Dari pengumpulan data hingga prediksi kerentanan, SENTINEL AI menjalankan pipeline end-to-end yang transparan dan dapat dijelaskan." />
        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {stages.map((s, i) => (
            <div key={s.n} className="relative rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                  <s.icon className="h-5 w-5 text-blue-400" />
                </div>
                <span className="font-mono text-3xl font-bold text-muted-foreground/20">0{i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {s.items.map((it) => (
                  <span key={it} className="rounded-md border border-border/40 bg-background/40 px-2 py-0.5 text-[11px] text-muted-foreground">{it}</span>
                ))}
              </div>
              {i < stages.length - 1 && (
                <div className="absolute -right-2 top-1/2 hidden -translate-y-1/2 lg:block">
                  <ChevronRight className="h-5 w-5 text-muted-foreground/40" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Advantages() {
  const items = [
    { icon: Bot, t: 'Benar-Benar AI', d: 'Bukan pattern matching statis. Setiap prediksi memiliki confidence score dan alasan yang dapat dijelaskan.' },
    { icon: Zap, t: 'Proses Realtime', d: 'Pantau setiap tahap audit secara langsung dengan animasi progress yang modern.' },
    { icon: ShieldCheck, t: 'Patuh OWASP', d: 'Fokus pada 5 kategori utama OWASP dan pemeriksaan keamanan tambahan.' },
    { icon: Code2, t: 'Rekomendasi Kode', d: 'Contoh kode rentan dan kode aman untuk setiap kerentanan yang terdeteksi.' },
    { icon: Activity, t: 'Security Score', d: 'Skor keamanan 0-100 dengan kategori dari Berisiko Tinggi hingga Sangat Aman.' },
    { icon: FileText, t: 'Laporan Ekspor', d: 'Unduh laporan dalam format PDF, CSV, dan JSON untuk kebutuhan dokumentasi.' },
  ];
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead label="Keunggulan" title="Mengapa SENTINEL AI" desc="Sistem ini dirancang untuk memberikan kesan profesional setara produk SaaS keamanan siber modern." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => (
            <div key={c.t} className="group rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl transition-all hover:border-border hover:bg-card/60">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <c.icon className="h-5 w-5 text-blue-400" />
              </div>
              <h3 className="mt-4 font-semibold">{c.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const groups = [
    {
      icon: Radar, title: 'Pemindaian', color: 'blue',
      items: ['Input URL sederhana', 'Crawler otomatis', 'Progress realtime', 'Ekstraksi fitur', 'Analisis multi-halaman'],
    },
    {
      icon: Brain, title: 'Model AI', color: 'violet',
      items: ['Random Forest, XGBoost, CNN, Decision Tree, SVM', 'Akurasi, Precision, Recall, F1', 'Confusion Matrix', 'ROC Curve', 'Pemilihan model terbaik'],
    },
    {
      icon: FileText, title: 'Hasil & Laporan', color: 'emerald',
      items: ['Security Score 0-100', 'Diagram pie & batang', 'Daftar kerentanan terperinci', 'Ekspor PDF, CSV, JSON', 'Referensi CWE & OWASP'],
    },
    {
      icon: Database, title: 'Dataset', color: 'amber',
      items: ['Impor CSV dan JSON', 'Pencarian data', 'Statistik dataset', 'Distribusi label', 'Manajemen data training'],
    },
  ];
  return (
    <section id="fitur" className="py-24 bg-card/20 border-y border-border/40">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead label="Fitur" title="Fitur lengkap untuk audit keamanan" desc="Seluruh fitur yang dibutuhkan tim keamanan untuk melakukan audit otomatis, dalam satu platform." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {groups.map((g) => (
            <div key={g.title} className="rounded-xl border border-border/60 bg-card/40 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                  <g.icon className="h-5 w-5 text-blue-400" />
                </div>
                <h3 className="font-semibold">{g.title}</h3>
                <Tag color={g.color as never} className="ml-auto">{g.items.length} fitur</Tag>
              </div>
              <ul className="mt-4 space-y-2">
                {g.items.map((it) => (
                  <li key={it} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function OWASPSection() {
  return (
    <section id="owasp" className="py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead label="OWASP Top 10" title="Sesuai standar keamanan aplikasi web" desc="Sistem memetakan hasil deteksi ke OWASP Top 10 dengan fokus pada lima kategori utama: SQL Injection, XSS, Broken Authentication, Security Misconfiguration, dan Sensitive Data Exposure." />
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-2">
          {OWASP_TOP10.map((o) => (
            <div key={o.code} className="group flex items-start gap-4 rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-xl transition-all hover:border-border">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-sm font-bold text-blue-400 ring-1 ring-primary/20">
                {o.code}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{o.title}</h3>
                  <span className="text-[11px] text-muted-foreground">({o.name})</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{o.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TechStack() {
  const groups = [
    { cat: 'Frontend', color: 'blue', items: [
      { n: 'HTML', d: 'Struktur semantik' },
      { n: 'TailwindCSS', d: 'Utility-first styling' },
      { n: 'JavaScript', d: 'Interaktivitas' },
      { n: 'Shadcn UI', d: 'Komponen reusable' },
      { n: 'Lucide Icon', d: 'Ikon konsisten' },
    ] },
    { cat: 'Backend', color: 'emerald', items: [
      { n: 'Python', d: 'Bahasa utama' },
      { n: 'FastAPI', d: 'REST API modern' },
      { n: 'MySQL', d: 'Database relasional' },
    ] },
    { cat: 'Machine Learning', color: 'violet', items: [
      { n: 'Scikit-Learn', d: 'Klasifikasi ML' },
      { n: 'Random Forest', d: 'Ensemble pohon' },
      { n: 'XGBoost', d: 'Gradient boosting' },
      { n: 'CNN', d: 'Jaringan saraf konvolusi' },
      { n: 'Joblib', d: 'Serialisasi model' },
    ] },
    { cat: 'Crawler', color: 'amber', items: [
      { n: 'Requests', d: 'Klien HTTP' },
      { n: 'BeautifulSoup', d: 'Parsing HTML' },
      { n: 'Selenium', d: 'Render dinamis (opsional)' },
    ] },
  ];
  const icons: Record<string, React.ComponentType<{ className?: string }>> = {
    Frontend: Code2, Backend: Server, 'Machine Learning': Brain, Crawler: Network,
  };
  return (
    <section id="teknologi" className="py-24 bg-card/20 border-y border-border/40">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead label="Teknologi" title="Tumpukan teknologi modern" desc="Setiap lapisan sistem dibangun di atas teknologi yang andal dan banyak digunakan di industri." />
        <div className="mt-12 grid gap-4 lg:grid-cols-4">
          {groups.map((g) => {
            const Icon = icons[g.cat];
            return (
              <div key={g.cat} className="rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-xl">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
                    {Icon && <Icon className="h-4 w-4 text-blue-400" />}
                  </div>
                  <h3 className="font-semibold">{g.cat}</h3>
                </div>
                <div className="mt-4 space-y-3">
                  {g.items.map((it) => (
                    <div key={it.n} className="flex items-center justify-between border-b border-border/40 pb-2 last:border-0 last:pb-0">
                      <span className="text-sm font-medium">{it.n}</span>
                      <span className="text-[11px] text-muted-foreground">{it.d}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function SystemFlow() {
  const steps = [
    { icon: Globe, t: 'Input URL', d: 'Pengguna memasukkan URL target untuk diaudit.' },
    { icon: Network, t: 'Crawler', d: 'Sistem menjelajah halaman, form, parameter, dan skrip.' },
    { icon: Cpu, t: 'Ekstraksi Fitur', d: 'Temuan dikonversi menjadi vektor fitur numerik.' },
    { icon: Brain, t: 'Klasifikasi ML', d: 'Model memprediksi kerentanan dan confidence-nya.' },
    { icon: Activity, t: 'Skor Risiko', d: 'Sistem menghitung skor keamanan 0-100.' },
    { icon: FileText, t: 'Laporan', d: 'Laporan lengkap dengan rekomendasi disusun.' },
  ];
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead label="Alur Sistem" title="Dari URL hingga laporan keamanan" desc="Alur kerja SENTINEL AI yang transparan dari awal hingga akhir." />
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {steps.map((s, i) => (
            <div key={s.t} className="relative rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-xl">
              <div className="absolute right-3 top-3 font-mono text-xs text-muted-foreground/40">{i + 1}</div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <s.icon className="h-5 w-5 text-blue-400" />
              </div>
              <h3 className="mt-3 text-sm font-semibold">{s.t}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ScreenshotDashboard({ onCta }: { onCta: () => void }) {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-radial-fade" />
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead label="Dashboard" title="Antarmuka yang dirancang untuk profesional" desc="Dashboard yang bersih dengan visualisasi data keamanan secara realtime." />
        <div className="mt-12 rounded-2xl border border-border/60 bg-card/40 p-2 backdrop-blur-2xl">
          <div className="rounded-xl border border-border/40 bg-background/60 overflow-hidden">
            <div className="grid gap-3 p-4 sm:grid-cols-4">
              {[
                { l: 'Website Dipindai', v: '248', i: Globe, c: 'blue' },
                { l: 'Total Kerentanan', v: '1.432', i: Bug, c: 'amber' },
                { l: 'Risiko Tinggi', v: '34', i: AlertTriangle, c: 'red' },
                { l: 'Model AI Aktif', v: '5', i: Brain, c: 'violet' },
              ].map((s) => (
                <div key={s.l} className="rounded-lg border border-border/40 bg-card/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{s.l}</span>
                    <s.i className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold">{s.v}</div>
                </div>
              ))}
            </div>
            <div className="grid gap-3 px-4 pb-4 lg:grid-cols-2">
              <div className="rounded-lg border border-border/40 bg-card/40 p-4">
                <div className="mb-3 text-xs text-muted-foreground">Tren Kerentanan (30 hari)</div>
                <div className="flex h-32 items-end gap-1">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <div key={i} className="flex-1 rounded-t bg-blue-500/40" style={{ height: `${20 + Math.sin(i) * 30 + (i % 5) * 8}%` }} />
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-border/40 bg-card/40 p-4">
                <div className="mb-3 text-xs text-muted-foreground">Distribusi Severity</div>
                <div className="flex h-32 items-center justify-center">
                  <div className="relative h-28 w-28">
                    <div className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(#ef4444 0% 22%, #f97316 22% 45%, #f59e0b 45% 70%, #3b82f6 70% 90%, #64748b 90% 100%)' }} />
                    <div className="absolute inset-3 rounded-full bg-background grid place-items-center">
                      <div className="text-center">
                        <div className="font-mono text-lg font-bold">1.432</div>
                        <div className="text-[9px] text-muted-foreground">total</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8 text-center">
          <button onClick={onCta} className="group inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 font-medium text-primary-foreground transition-all hover:bg-primary/90">
            Coba Dashboard Sekarang
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const faqs = [
    { q: 'Apakah SENTINEL AI benar-benar menggunakan Machine Learning?', a: 'Ya. Sistem melakukan ekstraksi fitur dari hasil crawler, lalu menjalankan model klasifikasi (Random Forest, XGBoost, CNN, Decision Tree, atau SVM). Setiap prediksi memiliki confidence score dan alasan yang dapat dijelaskan.' },
    { q: 'Apakah data yang dipindai aman?', a: 'Hasil pemindaian disimpan per pengguna dengan kebijakan akses yang ketat. URL target hanya digunakan untuk keperluan audit dan tidak dibagikan ke pihak ketiga.' },
    { q: 'Format laporan apa saja yang didukung?', a: 'Laporan dapat diunduh dalam tiga format: PDF (untuk dokumentasi formal), CSV (untuk analisis data), dan JSON (untuk integrasi sistem).' },
    { q: 'Apakah sistem mendukung banyak model AI?', a: 'Ya, ada 5 model yang dapat dibandingkan. Setiap model menampilkan akurasi, precision, recall, F1 score, ROC curve, dan confusion matrix.' },
    { q: 'Standar apa yang menjadi acuan?', a: 'Sistem berfokus pada OWASP Top 10, khususnya SQL Injection, XSS, Broken Authentication, Security Misconfiguration, dan Sensitive Data Exposure, ditambah pemeriksaan header keamanan.' },
  ];
  return (
    <section id="faq" className="py-24 bg-card/20 border-y border-border/40">
      <div className="mx-auto max-w-3xl px-4 lg:px-8">
        <SectionHead label="FAQ" title="Pertanyaan yang sering diajukan" desc="Hal-hal yang ingin Anda ketahui tentang SENTINEL AI." />
        <div className="mt-10 space-y-3">
          {faqs.map((f, i) => (
            <details key={i} className="group rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-xl">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                <span className="font-medium">{f.q}</span>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="kontak" className="py-24">
      <div className="mx-auto max-w-5xl px-4 lg:px-8">
        <div className="rounded-2xl border border-border/60 bg-card/40 p-8 backdrop-blur-2xl sm:p-12">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <SectionHead label="Kontak" title="Hubungi tim kami" desc="Punya pertanyaan teknis atau ingin kolaborasi skripsi? Tim kami siap membantu." align="left" />
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-center gap-3 text-muted-foreground"><Mail className="h-4 w-4 text-blue-400" /> tim@sentel.ai</div>
                <div className="flex items-center gap-3 text-muted-foreground"><Globe className="h-4 w-4 text-blue-400" /> sentinel.ai</div>
                <div className="flex items-center gap-3 text-muted-foreground"><ScrollText className="h-4 w-4 text-blue-400" /> Dokumentasi tersedia di dalam aplikasi</div>
              </div>
            </div>
            <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
              <input placeholder="Nama" className="h-11 w-full rounded-lg border border-border/60 bg-background/40 px-3 text-sm focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30" />
              <input placeholder="Email" className="h-11 w-full rounded-lg border border-border/60 bg-background/40 px-3 text-sm focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30" />
              <textarea placeholder="Pesan" rows={4} className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30" />
              <button type="submit" className="h-11 w-full rounded-lg bg-primary font-medium text-primary-foreground transition-all hover:bg-primary/90">Kirim Pesan</button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function LandingFooter({ onLogo }: { onLogo: () => void }) {
  return (
    <footer className="border-t border-border/40 py-12">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <button onClick={onLogo}><Logo /></button>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">AI Security Auditor berbasis Machine Learning untuk audit keamanan website otomatis sesuai standar OWASP Top 10.</p>
            <div className="mt-4 flex gap-3">
              {[Github, Twitter, Linkedin].map((I, i) => (
                <a key={i} href="#" className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 bg-card/40 text-muted-foreground hover:text-foreground">
                  <I className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          {[
            { t: 'Produk', l: ['Fitur', 'Cara Kerja', 'Model AI', 'Dataset', 'Laporan'] },
            { t: 'Sumber Daya', l: ['OWASP Top 10', 'Dokumentasi', 'API', 'FAQ'] },
            { t: 'Perusahaan', l: ['Tentang', 'Kontak', 'Kebijakan Privasi', 'Syarat Layanan'] },
          ].map((col) => (
            <div key={col.t}>
              <div className="text-sm font-semibold">{col.t}</div>
              <ul className="mt-3 space-y-2">
                {col.l.map((it) => (
                  <li key={it}><a href="#" className="text-sm text-muted-foreground hover:text-foreground">{it}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border/40 pt-6 text-xs text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} SENTINEL AI. Dibuat untuk keperluan skripsi.</span>
          <span className="flex items-center gap-2"><GitBranch className="h-3.5 w-3.5" /> v2.4.0 · Model: Random Forest</span>
        </div>
      </div>
    </footer>
  );
}

function SectionHead({ label, title, desc, align = 'center' }: { label: string; title: string; desc: string; align?: 'center' | 'left' }) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'}>
      <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/40 px-3 py-1 text-xs text-blue-300 backdrop-blur-xl">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-400" /> {label}
      </div>
      <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-3 text-muted-foreground">{desc}</p>
    </div>
  );
}
