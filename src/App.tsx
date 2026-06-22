import { AppProvider, useApp } from '@/lib/store';
import { NavProvider, useNav } from '@/lib/nav';
import { Toaster } from 'sonner';
import { LandingPage } from '@/components/landing-page';
import { AuthPage } from '@/components/auth-page';
import { AppLayout } from '@/components/app-layout';
import { DashboardPage } from '@/components/dashboard-page';
import { ScanNewPage } from '@/components/scan-new-page';
import { ScanResultPage } from '@/components/scan-result-page';
import { HistoryPage } from '@/components/history-page';
import { ReportsPage } from '@/components/reports-page';
import { ModelsPage } from '@/components/models-page';
import { DatasetPage } from '@/components/dataset-page';
import {
  AdminUsersPage, AdminLogsPage, AdminReportsPage, SettingsPage, ProfilePage,
} from '@/components/admin-pages';
import { buildSeedScans } from '@/lib/scan-engine';
import { useApp as useAppState } from '@/lib/store';
import * as React from 'react';

function AppRouter() {
  const { page } = useNav();
  const { scans, addScan } = useApp();

  React.useEffect(() => {
    if (scans.length === 0) {
      const seeds = buildSeedScans();
      seeds.forEach((s) => addScan(s));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (page === 'landing') return <LandingPage />;
  if (page === 'login') return <AuthPage mode="login" />;
  if (page === 'register') return <AuthPage mode="register" />;
  if (page === 'forgot') return <AuthPage mode="forgot" />;
  return <AppShell />;
}

function AppShell() {
  const { user } = useApp();
  const { route } = useNav();

  if (!user) {
    return <AuthPage mode="login" />;
  }

  return (
    <AppLayout>
      <div key={route} className="animate-fade-in-up">
        {route === 'dashboard' && <DashboardPage />}
        {route === 'scan-new' && <ScanNewPage />}
        {route === 'scan-result' && <ScanResultPage />}
        {route === 'history' && <HistoryPage />}
        {route === 'reports' && <ReportsPage />}
        {route === 'models' && <ModelsPage />}
        {route === 'dataset' && <DatasetPage />}
        {route === 'admin-users' && <AdminUsersPage />}
        {route === 'admin-logs' && <AdminLogsPage />}
        {route === 'admin-reports' && <AdminReportsPage />}
        {route === 'settings' && <SettingsPage />}
        {route === 'profile' && <ProfilePage />}
      </div>
    </AppLayout>
  );
}

function Root() {
  return (
    <AppProvider>
      <NavProvider>
        <AppRouter />
        <Toaster
          theme="dark"
          position="top-right"
          toastOptions={{
            style: {
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              color: 'hsl(var(--foreground))',
            },
          }}
        />
      </NavProvider>
    </AppProvider>
  );
}

// keep state import referenced to avoid unused warning in some bundlers
void useAppState;

export default Root;
