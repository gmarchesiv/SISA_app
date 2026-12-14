export type Role = "field_staff" | "doctor" | "admin";

export interface MiningSite {
  id: string;
  name: string;
  region: string;
  altitudeMeters: number;
  totalWorkers: number;
  screenedWorkers: number;
  activeAlerts: number;
}

export type SyncStatus = "synced" | "pending";

export interface Patient {
  id: string;
  dni: string;
  fullName: string;
  age: number;
  sex: "M" | "F";
  bloodType: string;
  siteId: string;
  siteName: string;
  contractor: string;
  jobRole: string;
  phone: string;
  riskFlags: string[];
  createdAt: string;
  syncStatus: SyncStatus;
}

export type TestCondition =
  | "anemia"
  | "diabetes"
  | "dengue"
  | "malaria"
  | "hipertension"
  | "perfil_lipidico"
  | "espirometria";

export type TestSeverity = "normal" | "observacion" | "critico";
export type ReviewStatus = "pendiente" | "en_revision" | "validado";
export type FollowUpAction = "alta" | "seguimiento" | "tratamiento" | "derivacion";

export interface TestMetric {
  key: string;
  label: string;
  value: number | string;
  unit: string;
  referenceRange: string;
}

export interface DiagnosticTest {
  id: string;
  patientId: string;
  patientName: string;
  patientDni: string;
  siteId: string;
  siteName: string;
  condition: TestCondition;
  panelLabel: string;
  recordedAt: string;
  recordedBy: string;
  metrics: TestMetric[];
  summaryValue: string;
  severity: TestSeverity;
  reviewStatus: ReviewStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  doctorNotes?: string;
  followUpAction?: FollowUpAction;
  syncStatus: SyncStatus;
}

export type DbKey = "clinical" | "epidemiology" | "occupational";

export interface DatabaseConnection {
  id: string;
  name: string;
  key: DbKey;
  baseUrl: string;
  status: "conectado" | "modo_local" | "latencia_alta";
  lastSyncAt: string;
  pendingCount: number;
}

export interface SyncLogEntry {
  id: string;
  timestamp: string;
  recordsSynced: number;
  targetDb: string;
  status: "exitoso" | "parcial" | "pendiente";
  message: string;
}

export interface SyncQueueItem {
  id: string;
  kind: "patient" | "test";
  refId: string;
  label: string;
  targetDb: DbKey;
  queuedAt: string;
}
