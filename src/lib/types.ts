import type {
  OWASPCategory,
  Severity,
  ScanStatus,
  ModelName,
} from './ai-engine';

export type UserRole = 'administrator' | 'pengguna';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarColor: string;
  createdAt: string;
}

export interface Vulnerability {
  id: string;
  title: string;
  owaspCategory: OWASPCategory;
  severity: Severity;
  confidence: number; // 0-100
  status: 'Terbuka' | 'Diperbaiki' | 'Ditolak';
  url: string;
  description: string;
  attackVector: string;
  impact: string;
  recommendation: string;
  vulnerableCode: string;
  secureCode: string;
  cweReference: string;
  owaspReference: string;
  evidence: string;
  modelUsed: ModelName;
}

export interface ScanSummary {
  pagesScanned: number;
  formsFound: number;
  paramsFound: number;
  scriptsFound: number;
  cookiesFound: number;
  headersAnalyzed: number;
  durationMs: number;
}

export interface ScanResult {
  id: string;
  url: string;
  userId: string;
  userName: string;
  status: ScanStatus;
  createdAt: string;
  completedAt: string;
  score: number;
  scoreCategory: string;
  modelUsed: ModelName;
  summary: ScanSummary;
  vulnerabilities: Vulnerability[];
  featureSnapshot: Record<string, number>;
}

export interface AIModel {
  id: string;
  name: ModelName;
  displayName: string;
  dataset: string;
  trainedAt: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  auc: number;
  status: 'Aktif' | 'Tidak Aktif';
  description: string;
  type: string;
}

export interface DatasetRecord {
  id: string;
  url: string;
  label: OWASPCategory | 'Aman';
  features: Record<string, number>;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  detail: string;
  level: 'info' | 'warning' | 'error';
  createdAt: string;
}

export interface SystemLog {
  id: string;
  level: 'info' | 'warning' | 'error';
  module: string;
  message: string;
  createdAt: string;
}
