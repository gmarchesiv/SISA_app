/**
 * Capa de servicios SISA_app.
 * Hoy persiste en localStorage. Para conectar el backend real, implemente
 * `remote()` usando `getEndpoints()` — los componentes no necesitan cambios.
 */
import type {
  DatabaseConnection, DbKey, DiagnosticTest, MiningSite, Patient, SyncLogEntry, SyncQueueItem,
} from "@/types/sisa";
import { seedConnections, seedLog, seedPatients, seedQueue, seedSites, seedTests } from "@/data/seedData";

export const ENDPOINTS: Record<DbKey, Record<string, string>> = {
  clinical: { pacientes: "/pacientes", pruebas: "/pruebas", revisiones: "/pruebas/:id/revision" },
  epidemiology: { prevalencia: "/prevalencia", alertas: "/alertas" },
  occupational: { sedes: "/sedes", contratistas: "/contratistas" },
};

const K = {
  sites: "sisa.sites", patients: "sisa.patients", tests: "sisa.tests", queue: "sisa.queue",
  conns: "sisa.connections", log: "sisa.syncLog", seeded: "sisa.seeded.v1",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, v: T) {
  localStorage.setItem(key, JSON.stringify(v));
  listeners.forEach((l) => l());
}

const listeners = new Set<() => void>();
export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function ensureSeed() {
  if (localStorage.getItem(K.seeded)) return;
  localStorage.setItem(K.sites, JSON.stringify(seedSites));
  localStorage.setItem(K.patients, JSON.stringify(seedPatients));
  localStorage.setItem(K.tests, JSON.stringify(seedTests));
  localStorage.setItem(K.queue, JSON.stringify(seedQueue));
  localStorage.setItem(K.conns, JSON.stringify(seedConnections));
  localStorage.setItem(K.log, JSON.stringify(seedLog));
  localStorage.setItem(K.seeded, "1");
}
ensureSeed();

const delay = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export function getEndpoints() {
  const conns = read<DatabaseConnection[]>(K.conns, []);
  return conns.map((c) => ({ ...c, routes: ENDPOINTS[c.key] }));
}

function enqueue(item: Omit<SyncQueueItem, "id" | "queuedAt">) {
  const q = read<SyncQueueItem[]>(K.queue, []);
  write(K.queue, [...q, { ...item, id: uid("q"), queuedAt: new Date().toISOString() }]);
}

export const sisaApi = {
  async listSites() { await delay(); return read<MiningSite[]>(K.sites, []); },
  async listPatients() { await delay(); return read<Patient[]>(K.patients, []); },
  async getPatient(id: string) { await delay(); return read<Patient[]>(K.patients, []).find((p) => p.id === id) ?? null; },
  async listTests() {
    await delay();
    return read<DiagnosticTest[]>(K.tests, []).sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  },

  async createPatient(data: Omit<Patient, "id" | "createdAt" | "syncStatus" | "siteName">, online: boolean) {
    await delay(250);
    const sites = read<MiningSite[]>(K.sites, []);
    const p: Patient = {
      ...data, id: uid("p"), siteName: sites.find((s) => s.id === data.siteId)?.name ?? "",
      createdAt: new Date().toISOString(), syncStatus: online ? "synced" : "pending",
    };
    write(K.patients, [p, ...read<Patient[]>(K.patients, [])]);
    if (!online) enqueue({ kind: "patient", refId: p.id, label: `Nuevo trabajador · ${p.fullName}`, targetDb: "occupational" });
    return p;
  },

  async createTest(data: Omit<DiagnosticTest, "id" | "syncStatus" | "reviewStatus" | "recordedAt">, online: boolean) {
    await delay(300);
    const t: DiagnosticTest = { ...data, id: uid("t"), recordedAt: new Date().toISOString(), reviewStatus: "pendiente", syncStatus: online ? "synced" : "pending" };
    write(K.tests, [t, ...read<DiagnosticTest[]>(K.tests, [])]);
    if (!online) enqueue({ kind: "test", refId: t.id, label: `${t.panelLabel} · ${t.patientName}`, targetDb: "clinical" });
    return t;
  },

  async reviewTest(id: string, patch: Pick<DiagnosticTest, "doctorNotes" | "followUpAction" | "reviewedBy"> & { validate: boolean }) {
    await delay(300);
    const tests = read<DiagnosticTest[]>(K.tests, []).map((t) =>
      t.id === id
        ? { ...t, doctorNotes: patch.doctorNotes, followUpAction: patch.followUpAction, reviewedBy: patch.reviewedBy,
            reviewedAt: new Date().toISOString(), reviewStatus: patch.validate ? ("validado" as const) : ("en_revision" as const) }
        : t,
    );
    write(K.tests, tests);
  },

  async listQueue() { await delay(60); return read<SyncQueueItem[]>(K.queue, []); },
  async listConnections() { await delay(60); return read<DatabaseConnection[]>(K.conns, []); },
  async listSyncLog() { await delay(60); return read<SyncLogEntry[]>(K.log, []); },

  async updateConnection(id: string, baseUrl: string) {
    await delay(150);
    write(K.conns, read<DatabaseConnection[]>(K.conns, []).map((c) => (c.id === id ? { ...c, baseUrl } : c)));
  },

  async discardQueueItem(id: string) {
    write(K.queue, read<SyncQueueItem[]>(K.queue, []).filter((q) => q.id !== id));
  },

  /** Simula el envío por lotes. Reemplazar por POST a cada `baseUrl + ENDPOINTS`. */
  async syncNow(): Promise<SyncLogEntry> {
    const q = read<SyncQueueItem[]>(K.queue, []);
    await delay(1400);
    const now = new Date().toISOString();
    const ids = new Set(q.map((i) => i.refId));
    write(K.tests, read<DiagnosticTest[]>(K.tests, []).map((t) => (ids.has(t.id) ? { ...t, syncStatus: "synced" as const } : t)));
    write(K.patients, read<Patient[]>(K.patients, []).map((p) => (ids.has(p.id) ? { ...p, syncStatus: "synced" as const } : p)));
    write(K.conns, read<DatabaseConnection[]>(K.conns, []).map((c) => ({ ...c, lastSyncAt: now, pendingCount: 0, status: "conectado" as const })));
    write(K.queue, []);
    const dbs = Array.from(new Set(q.map((i) => i.targetDb)));
    const names: Record<DbKey, string> = { clinical: "Base Clínica", epidemiology: "Base Epidemiológica", occupational: "Base Ocupacional / Sedes" };
    const entry: SyncLogEntry = {
      id: uid("l"), timestamp: now, recordsSynced: q.length,
      targetDb: dbs.length ? dbs.map((d) => names[d]).join(" + ") : "Todas las bases",
      status: "exitoso", message: q.length ? `${q.length} registro(s) enviados desde cola local` : "Sin cambios pendientes — verificación de enlace",
    };
    write(K.log, [entry, ...read<SyncLogEntry[]>(K.log, [])]);
    return entry;
  },

  async resetDemo() {
    localStorage.removeItem(K.seeded);
    ensureSeed();
    listeners.forEach((l) => l());
  },
};
