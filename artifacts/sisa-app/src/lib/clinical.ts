import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import type { FollowUpAction, ReviewStatus, Role, TestCondition, TestSeverity } from "@/types/sisa";

export const CONDITION_LABEL: Record<TestCondition, string> = {
  anemia: "Anemia", diabetes: "Diabetes", dengue: "Dengue", malaria: "Malaria",
  hipertension: "Presión arterial", perfil_lipidico: "Perfil lipídico", espirometria: "Espirometría",
};
export const CONDITION_CODE: Record<TestCondition, string> = {
  anemia: "HB", diabetes: "GLU", dengue: "DEN", malaria: "MAL", hipertension: "PA", perfil_lipidico: "LIP", espirometria: "ESP",
};
export const SEVERITY_LABEL: Record<TestSeverity, string> = { normal: "Normal", observacion: "Observación", critico: "Crítico" };
export const REVIEW_LABEL: Record<ReviewStatus, string> = { pendiente: "Pendiente", en_revision: "En revisión", validado: "Validado" };
export const FOLLOWUP_LABEL: Record<FollowUpAction, string> = {
  alta: "Alta", seguimiento: "Seguimiento en campamento", tratamiento: "Tratamiento farmacológico", derivacion: "Derivación hospitalaria",
};
export const ROLE_LABEL: Record<Role, string> = {
  field_staff: "Enfermería / Laboratorio", doctor: "Médico Revisor", admin: "Coordinador de Sede",
};
export const ROLE_PERSON: Record<Role, string> = {
  field_staff: "Lic. Enf. Carmen Rojas", doctor: "Dra. Milagros Vásquez Salinas", admin: "Ing. Óscar Benavides Tapia",
};

export const SEV_CLASS: Record<TestSeverity, string> = {
  normal: "bg-primary/10 text-primary border-primary/25",
  observacion: "bg-[hsl(42_88%_48%/0.14)] text-[hsl(32_80%_30%)] border-[hsl(42_88%_48%/0.4)]",
  critico: "bg-destructive/10 text-destructive border-destructive/30",
};
export const SEV_DOT: Record<TestSeverity, string> = {
  normal: "bg-primary", observacion: "bg-[hsl(42_88%_48%)]", critico: "bg-destructive",
};

export const fmtDate = (iso: string) => format(new Date(iso), "dd MMM yyyy", { locale: es });
export const fmtDateTime = (iso: string) => format(new Date(iso), "dd MMM · HH:mm", { locale: es });
export const fmtAgo = (iso: string) => formatDistanceToNow(new Date(iso), { locale: es, addSuffix: true });
export const num = (n: number, d = 1) => n.toLocaleString("es-PE", { minimumFractionDigits: d, maximumFractionDigits: d });

/** Corrección de Hb por altitud (OMS 2024, aproximación por tramos). */
export const altitudeCorrection = (alt: number) =>
  alt >= 4500 ? 3.5 : alt >= 4000 ? 2.9 : alt >= 3500 ? 2.2 : alt >= 3000 ? 1.6 : alt >= 2500 ? 1.0 : alt >= 2000 ? 0.6 : alt >= 1000 ? 0.2 : 0;

export function classifyAnemia(hb: number, alt: number, sex: "M" | "F"): TestSeverity {
  const c = hb - altitudeCorrection(alt);
  const lim = sex === "M" ? 13 : 12;
  if (c < lim - 1.5) return "critico";
  if (c < lim) return "observacion";
  return "normal";
}
export function classifyDiabetes(glu: number, a1c: number): TestSeverity {
  if (glu >= 250 || a1c >= 9 || glu < 60) return "critico";
  if (glu >= 100 || a1c >= 5.7) return "observacion";
  return "normal";
}
export function classifyBP(s: number, d: number): TestSeverity {
  if (s >= 160 || d >= 100) return "critico";
  if (s >= 130 || d >= 85) return "observacion";
  return "normal";
}
export function classifyLipids(ct: number, ldl: number, hdl: number, tg: number): TestSeverity {
  if (ldl >= 190 || tg >= 500) return "critico";
  if (ct >= 200 || ldl >= 130 || hdl < 40 || tg >= 150) return "observacion";
  return "normal";
}
export function classifySpiro(ratio: number, pred: number): TestSeverity {
  if (ratio < 70 && pred < 65) return "critico";
  if (ratio < 70 || pred < 80) return "observacion";
  return "normal";
}
export function classifyDengue(ns1: boolean, igm: boolean, temp: number, warning: boolean): TestSeverity {
  if ((ns1 || igm) && (warning || temp >= 38.5)) return "critico";
  if (ns1 || igm || temp >= 37.5) return "observacion";
  return "normal";
}
export function classifyMalaria(pos: boolean): TestSeverity {
  return pos ? "critico" : "normal";
}
