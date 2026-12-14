import type {
  DatabaseConnection, DiagnosticTest, MiningSite, Patient, SyncLogEntry, SyncQueueItem, TestCondition, TestMetric, TestSeverity, ReviewStatus,
} from "@/types/sisa";

export const seedSites: MiningSite[] = [
  { id: "s-ant", name: "U.M. Antamina", region: "Áncash · San Marcos", altitudeMeters: 4300, totalWorkers: 412, screenedWorkers: 287, activeAlerts: 3 },
  { id: "s-lbm", name: "Las Bambas", region: "Apurímac · Cotabambas", altitudeMeters: 4000, totalWorkers: 356, screenedWorkers: 198, activeAlerts: 2 },
  { id: "s-yan", name: "Yanacocha", region: "Cajamarca", altitudeMeters: 3700, totalWorkers: 298, screenedWorkers: 241, activeAlerts: 1 },
  { id: "s-que", name: "Quellaveco", region: "Moquegua · Torata", altitudeMeters: 3500, totalWorkers: 274, screenedWorkers: 133, activeAlerts: 2 },
];

const site = (id: string) => seedSites.find((s) => s.id === id)!;

const P = (
  id: string, dni: string, fullName: string, age: number, sex: "M" | "F", bloodType: string, siteId: string,
  contractor: string, jobRole: string, phone: string, riskFlags: string[], createdAt: string,
): Patient => ({ id, dni, fullName, age, sex, bloodType, siteId, siteName: site(siteId).name, contractor, jobRole, phone, riskFlags, createdAt, syncStatus: "synced" });

export const seedPatients: Patient[] = [
  P("p01", "43817265", "Wilber Quispe Huamán", 38, "M", "O+", "s-ant", "Stracon GyM", "Operador de camión 797F", "987 412 306", ["Anemia previa", "Altura > 4000 m"], "2024-11-04T08:12:00"),
  P("p02", "46201983", "Rosa Mamani Condori", 31, "F", "O+", "s-ant", "Antamina directo", "Técnica de laboratorio metalúrgico", "954 228 117", [], "2024-11-06T09:40:00"),
  P("p03", "41562077", "Edwin Ccahuana Ttito", 45, "M", "A+", "s-lbm", "Graña y Montero", "Supervisor de voladura", "966 104 552", ["Diabetes tipo 2", "Sobrepeso"], "2024-10-18T07:55:00"),
  P("p04", "72093418", "Yesenia Huillca Puma", 27, "F", "O+", "s-lbm", "Komatsu-Mitsui", "Mecánica de equipo pesado", "943 770 219", ["Anemia previa"], "2024-12-02T10:20:00"),
  P("p05", "40877129", "Julio César Paredes Rojas", 52, "M", "B+", "s-yan", "San Martín Contratistas", "Jefe de guardia", "976 551 840", ["Hipertensión", "Dislipidemia"], "2024-09-30T06:45:00"),
  P("p06", "45338902", "Marleni Chávez Cueva", 34, "F", "O-", "s-yan", "Yanacocha directo", "Analista ambiental", "951 300 762", [], "2024-11-21T11:05:00"),
  P("p07", "44012786", "Nilton Apaza Flores", 41, "M", "O+", "s-que", "Ferreyros", "Técnico electricista", "958 663 401", ["Exposición a sílice"], "2024-10-09T08:30:00"),
  P("p08", "70451239", "Karina Ticona Vilca", 29, "F", "A+", "s-que", "Anglo American directo", "Ingeniera de procesos", "984 120 337", [], "2024-12-10T09:15:00"),
  P("p09", "42760915", "Fredy Huanca Layme", 48, "M", "O+", "s-ant", "Stracon GyM", "Soldador", "962 870 145", ["Exposición a humos metálicos", "Hipertensión"], "2024-08-14T07:10:00"),
  P("p10", "47189023", "Lucía Ramos Espinoza", 36, "F", "B+", "s-lbm", "Sodexo Perú", "Jefa de comedor", "945 382 906", ["Viaje reciente a Selva"], "2025-01-07T12:00:00"),
  P("p11", "43920651", "Percy Sulca Gutiérrez", 39, "M", "O+", "s-yan", "Orica Mining", "Operador de explosivos", "989 014 223", [], "2024-11-28T06:30:00"),
  P("p12", "71830264", "Elmer Choque Mendoza", 25, "M", "O+", "s-que", "Ferreyros", "Ayudante de mantenimiento", "953 441 780", ["Viaje reciente a Selva"], "2025-01-12T10:40:00"),
  P("p13", "41093357", "Gladys Pari Cutipa", 44, "F", "A-", "s-ant", "Antamina directo", "Enfermera ocupacional", "967 205 918", ["Diabetes tipo 2"], "2024-10-01T08:00:00"),
  P("p14", "46677410", "Jhonatan Laura Ccori", 33, "M", "O+", "s-lbm", "Graña y Montero", "Operador de pala", "940 116 572", ["Exposición a sílice"], "2024-12-19T07:25:00"),
];

const m = (key: string, label: string, value: number | string, unit: string, referenceRange: string): TestMetric => ({ key, label, value, unit, referenceRange });

let n = 0;
const T = (
  patientId: string, condition: TestCondition, panelLabel: string, recordedAt: string, recordedBy: string,
  metrics: TestMetric[], summaryValue: string, severity: TestSeverity, reviewStatus: ReviewStatus,
  extra: Partial<DiagnosticTest> = {},
): DiagnosticTest => {
  const p = seedPatients.find((x) => x.id === patientId)!;
  n += 1;
  return {
    id: `t${String(n).padStart(3, "0")}`, patientId, patientName: p.fullName, patientDni: p.dni, siteId: p.siteId, siteName: p.siteName,
    condition, panelLabel, recordedAt, recordedBy, metrics, summaryValue, severity, reviewStatus, syncStatus: "synced", ...extra,
  };
};

const hb = (v: number, alt: number) => [m("hb", "Hemoglobina", v, "g/dL", "≥ 13,0 (H) / ≥ 12,0 (M) corregida"), m("alt", "Altitud de toma", alt, "m s.n.m.", "—"), m("hbc", "Hb corregida por altitud", Number((v - (alt >= 4000 ? 2.9 : alt >= 3500 ? 2.2 : 1.6)).toFixed(1)), "g/dL", "≥ 13,0 / ≥ 12,0")];
const gl = (g: number, a: number) => [m("glu", "Glucosa en ayunas", g, "mg/dL", "70 – 99"), m("hba1c", "HbA1c", a, "%", "< 5,7")];
const pa = (s: number, d: number) => [m("sis", "Sistólica", s, "mmHg", "< 130"), m("dia", "Diastólica", d, "mmHg", "< 85")];

const DR = "Dra. Milagros Vásquez Salinas";

export const seedTests: DiagnosticTest[] = [
  T("p01", "anemia", "Hemoglobina capilar", "2024-11-04T08:30:00", "Lic. Enf. Carmen Rojas", hb(17.9, 4300), "Hb 15,0 g/dL corr.", "normal", "validado", { reviewedBy: DR, reviewedAt: "2024-11-05T10:00:00", followUpAction: "alta", doctorNotes: "Valores adecuados para altura." }),
  T("p01", "anemia", "Hemoglobina capilar", "2025-01-10T08:20:00", "Lic. Enf. Carmen Rojas", hb(15.6, 4300), "Hb 12,7 g/dL corr.", "observacion", "validado", { reviewedBy: DR, reviewedAt: "2025-01-11T09:12:00", followUpAction: "seguimiento", doctorNotes: "Descenso de 2,3 g/dL. Control en 30 días y evaluación de dieta en comedor." }),
  T("p01", "anemia", "Hemoglobina capilar", "2025-02-14T07:50:00", "Tec. Lab. Raúl Inga", hb(14.1, 4300), "Hb 11,2 g/dL corr.", "critico", "pendiente"),
  T("p02", "anemia", "Hemoglobina capilar", "2025-02-12T09:10:00", "Lic. Enf. Carmen Rojas", hb(15.8, 4300), "Hb 12,9 g/dL corr.", "normal", "validado", { reviewedBy: DR, reviewedAt: "2025-02-13T08:00:00", followUpAction: "alta" }),
  T("p03", "diabetes", "Glucosa + HbA1c", "2024-10-18T08:00:00", "Tec. Lab. Rocío Ayala", gl(148, 7.4), "Glu 148 mg/dL · A1c 7,4 %", "observacion", "validado", { reviewedBy: "Dr. Hernán Lozano Peña", reviewedAt: "2024-10-19T11:00:00", followUpAction: "tratamiento", doctorNotes: "Inicia metformina 850 mg c/12 h." }),
  T("p03", "diabetes", "Glucosa + HbA1c", "2024-12-20T07:40:00", "Tec. Lab. Rocío Ayala", gl(132, 7.0), "Glu 132 mg/dL · A1c 7,0 %", "observacion", "validado", { reviewedBy: "Dr. Hernán Lozano Peña", reviewedAt: "2024-12-21T10:30:00", followUpAction: "seguimiento" }),
  T("p03", "diabetes", "Glucosa + HbA1c", "2025-02-15T07:35:00", "Tec. Lab. Rocío Ayala", gl(268, 9.1), "Glu 268 mg/dL · A1c 9,1 %", "critico", "pendiente"),
  T("p04", "anemia", "Hemoglobina capilar", "2025-02-13T10:30:00", "Lic. Enf. Diana Soto", hb(13.4, 4000), "Hb 10,5 g/dL corr.", "critico", "en_revision"),
  T("p05", "hipertension", "Presión arterial", "2025-02-11T06:50:00", "Lic. Enf. Jorge Cárdenas", pa(162, 101), "PA 162/101 mmHg", "critico", "pendiente"),
  T("p05", "perfil_lipidico", "Perfil lipídico", "2025-02-11T07:05:00", "Tec. Lab. Pamela Ruiz", [m("ct", "Colesterol total", 246, "mg/dL", "< 200"), m("ldl", "LDL", 162, "mg/dL", "< 130"), m("hdl", "HDL", 38, "mg/dL", "> 40"), m("tg", "Triglicéridos", 231, "mg/dL", "< 150")], "CT 246 · LDL 162 mg/dL", "observacion", "pendiente"),
  T("p05", "hipertension", "Presión arterial", "2024-12-05T06:40:00", "Lic. Enf. Jorge Cárdenas", pa(144, 92), "PA 144/92 mmHg", "observacion", "validado", { reviewedBy: DR, reviewedAt: "2024-12-06T09:00:00", followUpAction: "tratamiento", doctorNotes: "Losartán 50 mg/día. Restricción de sodio." }),
  T("p06", "diabetes", "Glucosa + HbA1c", "2025-02-10T08:15:00", "Tec. Lab. Pamela Ruiz", gl(88, 5.2), "Glu 88 mg/dL · A1c 5,2 %", "normal", "validado", { reviewedBy: DR, reviewedAt: "2025-02-10T15:00:00", followUpAction: "alta" }),
  T("p07", "espirometria", "Espirometría", "2025-02-09T09:00:00", "Tec. Lab. Raúl Inga", [m("fev1", "VEF1", 2.71, "L", "≥ 80 % pred."), m("fvc", "CVF", 3.92, "L", "≥ 80 % pred."), m("ratio", "VEF1/CVF", 69, "%", "≥ 70"), m("pred", "VEF1 % predicho", 74, "%", "≥ 80")], "VEF1/CVF 69 %", "observacion", "en_revision"),
  T("p08", "anemia", "Hemoglobina capilar", "2025-02-14T09:30:00", "Lic. Enf. Diana Soto", hb(14.6, 3500), "Hb 12,4 g/dL corr.", "normal", "validado", { reviewedBy: DR, reviewedAt: "2025-02-14T16:00:00", followUpAction: "alta" }),
  T("p09", "hipertension", "Presión arterial", "2025-02-12T06:20:00", "Lic. Enf. Carmen Rojas", pa(138, 88), "PA 138/88 mmHg", "observacion", "pendiente"),
  T("p09", "espirometria", "Espirometría", "2025-01-20T09:30:00", "Tec. Lab. Raúl Inga", [m("fev1", "VEF1", 3.12, "L", "≥ 80 % pred."), m("fvc", "CVF", 4.05, "L", "≥ 80 % pred."), m("ratio", "VEF1/CVF", 77, "%", "≥ 70"), m("pred", "VEF1 % predicho", 86, "%", "≥ 80")], "VEF1/CVF 77 %", "normal", "validado", { reviewedBy: "Dr. Hernán Lozano Peña", reviewedAt: "2025-01-21T08:00:00", followUpAction: "alta" }),
  T("p10", "dengue", "Prueba rápida NS1/IgM/IgG", "2025-02-15T11:00:00", "Lic. Enf. Diana Soto", [m("ns1", "Antígeno NS1", "Positivo", "", "Negativo"), m("igm", "IgM", "Negativo", "", "Negativo"), m("igg", "IgG", "Negativo", "", "Negativo"), m("temp", "Temperatura", 38.9, "°C", "< 37,5"), m("sx", "Síntomas", "Cefalea, mialgia, dolor retroocular", "", "—")], "NS1 positivo · 38,9 °C", "critico", "en_revision"),
  T("p10", "malaria", "Gota gruesa", "2025-02-15T11:20:00", "Tec. Lab. Rocío Ayala", [m("gg", "Gota gruesa", "Negativo", "", "Negativo"), m("ag", "Antígeno rápido", "Negativo", "", "Negativo")], "Gota gruesa negativa", "normal", "pendiente"),
  T("p11", "perfil_lipidico", "Perfil lipídico", "2025-02-08T07:00:00", "Tec. Lab. Pamela Ruiz", [m("ct", "Colesterol total", 186, "mg/dL", "< 200"), m("ldl", "LDL", 112, "mg/dL", "< 130"), m("hdl", "HDL", 47, "mg/dL", "> 40"), m("tg", "Triglicéridos", 134, "mg/dL", "< 150")], "CT 186 · LDL 112 mg/dL", "normal", "validado", { reviewedBy: DR, reviewedAt: "2025-02-09T10:00:00", followUpAction: "alta" }),
  T("p12", "dengue", "Prueba rápida NS1/IgM/IgG", "2025-02-14T15:10:00", "Lic. Enf. Jorge Cárdenas", [m("ns1", "Antígeno NS1", "Negativo", "", "Negativo"), m("igm", "IgM", "Positivo", "", "Negativo"), m("igg", "IgG", "Negativo", "", "Negativo"), m("temp", "Temperatura", 37.8, "°C", "< 37,5"), m("sx", "Síntomas", "Malestar general, artralgia", "", "—")], "IgM positivo · 37,8 °C", "observacion", "pendiente"),
  T("p12", "malaria", "Antígeno rápido", "2025-02-14T15:25:00", "Tec. Lab. Rocío Ayala", [m("gg", "Gota gruesa", "P. vivax +", "", "Negativo"), m("ag", "Antígeno rápido", "Positivo", "", "Negativo")], "P. vivax detectado", "critico", "pendiente"),
  T("p13", "diabetes", "Glucosa + HbA1c", "2025-01-15T07:30:00", "Lic. Enf. Carmen Rojas", gl(118, 6.4), "Glu 118 mg/dL · A1c 6,4 %", "observacion", "validado", { reviewedBy: DR, reviewedAt: "2025-01-16T09:00:00", followUpAction: "seguimiento" }),
  T("p13", "diabetes", "Glucosa + HbA1c", "2025-02-13T07:25:00", "Lic. Enf. Carmen Rojas", gl(109, 6.1), "Glu 109 mg/dL · A1c 6,1 %", "observacion", "pendiente"),
  T("p14", "espirometria", "Espirometría", "2025-02-13T10:00:00", "Tec. Lab. Raúl Inga", [m("fev1", "VEF1", 2.05, "L", "≥ 80 % pred."), m("fvc", "CVF", 3.4, "L", "≥ 80 % pred."), m("ratio", "VEF1/CVF", 60, "%", "≥ 70"), m("pred", "VEF1 % predicho", 58, "%", "≥ 80")], "VEF1/CVF 60 %", "critico", "pendiente"),
  T("p14", "anemia", "Hemoglobina capilar", "2025-02-13T09:40:00", "Lic. Enf. Diana Soto", hb(17.2, 4000), "Hb 14,3 g/dL corr.", "normal", "validado", { reviewedBy: DR, reviewedAt: "2025-02-14T08:00:00", followUpAction: "alta" }),
  T("p11", "hipertension", "Presión arterial", "2025-02-16T06:10:00", "Lic. Enf. Jorge Cárdenas", pa(124, 79), "PA 124/79 mmHg", "normal", "pendiente", { syncStatus: "pending" }),
  T("p07", "anemia", "Hemoglobina capilar", "2025-02-16T06:35:00", "Tec. Lab. Raúl Inga", hb(15.1, 3500), "Hb 12,9 g/dL corr.", "observacion", "pendiente", { syncStatus: "pending" }),
];

export const seedQueue: SyncQueueItem[] = [
  { id: "q1", kind: "test", refId: seedTests[seedTests.length - 2].id, label: "Presión arterial · Percy Sulca Gutiérrez", targetDb: "clinical", queuedAt: "2025-02-16T06:11:00" },
  { id: "q2", kind: "test", refId: seedTests[seedTests.length - 1].id, label: "Hemoglobina · Nilton Apaza Flores", targetDb: "clinical", queuedAt: "2025-02-16T06:36:00" },
  { id: "q3", kind: "patient", refId: "p12", label: "Actualización de ficha · Elmer Choque Mendoza", targetDb: "occupational", queuedAt: "2025-02-16T06:40:00" },
];

export const seedConnections: DatabaseConnection[] = [
  { id: "db1", name: "Base Clínica", key: "clinical", baseUrl: "https://api.sisa.pe/v1/clinica", status: "conectado", lastSyncAt: "2025-02-16T05:58:00", pendingCount: 2 },
  { id: "db2", name: "Base Epidemiológica", key: "epidemiology", baseUrl: "https://api.sisa.pe/v1/epidemiologia", status: "latencia_alta", lastSyncAt: "2025-02-15T22:14:00", pendingCount: 0 },
  { id: "db3", name: "Base Ocupacional / Sedes", key: "occupational", baseUrl: "https://api.sisa.pe/v1/ocupacional", status: "modo_local", lastSyncAt: "2025-02-15T19:40:00", pendingCount: 1 },
];

export const seedLog: SyncLogEntry[] = [
  { id: "l1", timestamp: "2025-02-16T05:58:00", recordsSynced: 14, targetDb: "Base Clínica", status: "exitoso", message: "Lote de tamizaje matutino Antamina" },
  { id: "l2", timestamp: "2025-02-15T22:14:00", recordsSynced: 6, targetDb: "Base Epidemiológica", status: "parcial", message: "2 registros reintentados por latencia satelital" },
  { id: "l3", timestamp: "2025-02-15T19:40:00", recordsSynced: 0, targetDb: "Base Ocupacional / Sedes", status: "pendiente", message: "Sin enlace VSAT en Quellaveco" },
  { id: "l4", timestamp: "2025-02-15T12:05:00", recordsSynced: 21, targetDb: "Base Clínica", status: "exitoso", message: "Brigada Las Bambas — turno día" },
];
