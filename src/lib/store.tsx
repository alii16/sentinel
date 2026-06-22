import * as React from 'react';
import type { User, ScanResult, ActivityLog } from './types';
import { SCAN_STEPS, type ModelName } from './ai-engine';

const DEFAULT_ADMIN: User = {
  id: 'u-admin-001',
  email: 'admin@sentinel.ai',
  name: 'Administrator Sentinel',
  role: 'administrator',
  avatarColor: 'blue',
  createdAt: new Date(Date.now() - 86400000 * 90).toISOString(),
};

const DEFAULT_USER: User = {
  id: 'u-user-001',
  email: 'pengguna@sentinel.ai',
  name: 'Pengguna Demo',
  role: 'pengguna',
  avatarColor: 'emerald',
  createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
};

interface AppState {
  user: User | null;
  users: User[];
  scans: ScanResult[];
  logs: ActivityLog[];
  activeModel: ModelName;
  setSession: (email: string) => void;
  login: (email: string, password: string) => boolean;
  register: (name: string, email: string, password: string) => boolean;
  logout: () => void;
  addScan: (scan: ScanResult) => void;
  removeScan: (id: string) => void;
  setActiveModel: (m: ModelName) => void;
  addLog: (l: Omit<ActivityLog, 'id' | 'createdAt'>) => void;
  removeUser: (id: string) => void;
}

const STORAGE_KEY = 'sentinel-ai-store-v1';

function loadState(): Partial<AppState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveState(s: AppState) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        user: s.user,
        users: s.users,
        scans: s.scans.slice(0, 50),
        logs: s.logs.slice(0, 100),
        activeModel: s.activeModel,
      })
    );
  } catch {
    /* ignore */
  }
}

const AppContext = React.createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const persisted = loadState();
  const [user, setUser] = React.useState<User | null>(persisted.user ?? null);
  const [users, setUsers] = React.useState<User[]>(persisted.users ?? [DEFAULT_ADMIN, DEFAULT_USER]);
  const [scans, setScans] = React.useState<ScanResult[]>(persisted.scans ?? []);
  const [logs, setLogs] = React.useState<ActivityLog[]>(persisted.logs ?? []);
  const [activeModel, setActiveModel] = React.useState<ModelName>(persisted.activeModel ?? 'Random Forest');

  const stateRef = React.useRef<AppState>(null as unknown as AppState);
  stateRef.current = {
    user, users, scans, logs, activeModel,
    setSession, login, register, logout, addScan, removeScan, removeUser, addLog, setActiveModel: (m: ModelName) => setActiveModel(m),
  };

  function addLog(l: Omit<ActivityLog, 'id' | 'createdAt'>) {
    setLogs((prev) =>
      [
        {
          ...l,
          id: 'log-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 300)
    );
  }

  function setSession(email: string) {
    setUsers((current) => {
      let found = current.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!found) found = DEFAULT_USER;
      setUser(found);
      addLog({
        userId: found.id,
        userName: found.name,
        action: 'Login',
        detail: `${found.name} berhasil masuk ke sistem sebagai ${found.role === 'administrator' ? 'Administrator' : 'Pengguna'}.`,
        level: 'info',
      });
      return current;
    });
  }
  function login(email: string, _password: string) {
    setSession(email);
    return true;
  }
  function register(name: string, email: string, _password: string) {
    setUsers((current) => {
      const existing = current.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        setUser(existing);
        addLog({ userId: existing.id, userName: existing.name, action: 'Login', detail: `${existing.name} masuk ke sistem.`, level: 'info' });
        return current;
      }
      const newUser: User = {
        id: 'u-' + Date.now().toString(36),
        email,
        name,
        role: 'pengguna',
        avatarColor: 'violet',
        createdAt: new Date().toISOString(),
      };
      setUser(newUser);
      addLog({ userId: newUser.id, userName: newUser.name, action: 'Registrasi', detail: `Akun baru terdaftar: ${newUser.name} (${newUser.email}).`, level: 'info' });
      return [...current, newUser];
    });
    return true;
  }
  function logout() {
    setUser((u) => {
      if (u)
        addLog({ userId: u.id, userName: u.name, action: 'Logout', detail: `${u.name} keluar dari sistem.`, level: 'info' });
      return null;
    });
  }
  function addScan(scan: ScanResult) {
    setScans((prev) => [scan, ...prev].slice(0, 50));
  }
  function removeScan(id: string) {
    setScans((prev) => prev.filter((s) => s.id !== id));
  }
  function removeUser(id: string) {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }

  React.useEffect(() => {
    saveState({
      user, users, scans, logs, activeModel,
      setSession, login, register, logout, addScan, removeScan, removeUser, addLog, setActiveModel,
    });
  }, [user, users, scans, logs, activeModel]);

  const value: AppState = {
    user, users, scans, logs, activeModel,
    setSession, login, register, logout, addScan, removeScan, setActiveModel: (m: ModelName) => setActiveModel(m), addLog, removeUser,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = React.useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export const ScanStepLabels = SCAN_STEPS.map((s) => s.label);
