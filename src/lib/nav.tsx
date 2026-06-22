import * as React from 'react';

export type RouteKey =
  | 'dashboard'
  | 'scan-new'
  | 'scan-result'
  | 'history'
  | 'reports'
  | 'models'
  | 'dataset'
  | 'admin-users'
  | 'admin-logs'
  | 'admin-reports'
  | 'settings'
  | 'profile';

export type Page =
  | 'landing'
  | 'login'
  | 'register'
  | 'forgot'
  | 'app';

interface NavState {
  page: Page;
  route: RouteKey;
  scanId?: string;
}

interface NavContextValue extends NavState {
  goTo: (page: Page, route?: RouteKey, scanId?: string) => void;
  openScan: (scanId: string) => void;
}

const NavContext = React.createContext<NavContextValue | null>(null);

export function NavProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<NavState>({ page: 'landing', route: 'dashboard' });
  const goTo = React.useCallback((page: Page, route: RouteKey = 'dashboard', scanId?: string) => {
    setState({ page, route, scanId });
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);
  const openScan = React.useCallback((scanId: string) => {
    setState({ page: 'app', route: 'scan-result', scanId });
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);
  const value: NavContextValue = { ...state, goTo, openScan };
  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNav() {
  const ctx = React.useContext(NavContext);
  if (!ctx) throw new Error('useNav must be used within NavProvider');
  return ctx;
}
