import { useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { CheckCircle2, CloudOff, FlaskConical, Search, UserPlus, Users } from "lucide-react";
import { useAppState, usePatients, useSites } from "@/hooks/use-sisa";
import { sisaApi } from "@/services/sisaApi";
import { useToast } from "@/hooks/use-toast";
import {
  CONDITION_LABEL, ROLE_PERSON, altitudeCorrection, classifyAnemia, classifyBP, classifyDengue, classifyDiabetes, classifyLipids, classifyMalaria, classifySpiro, num,
} from "@/lib/clinical";
import { Btn, CondChip, PageHeader, Panel, SeverityBadge, inputCls, labelCls } from "@/components/sisa/bits";
import { PatientForm } from "@/components/sisa/PatientDialog";
import type { TestCondition, TestMetric, TestSeverity } from "@/types/sisa";

type V = Record<string, string>;
const CONDS = Object.keys(CONDITION_LABEL) as TestCondition[];
const n = (s: string | undefined) => Number((s ?? "").replace(",", "."));

function NumField({ k, label, unit, v, set, hint }: { k: string; label: string; unit: string; v: V; set: (k: string, x: string) => void; hint?: string }) {
  return (
    <div>
      <label className={labelCls} htmlFor={`f-${k}`}>{label}</label>
      <div className="relative">
        <input id={`f-${k}`} data-testid={`input-metric-${k}`} inputMode="decimal" className={`${inputCls} h-11 pr-16 font-mono text-lg`} value={v[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
        <span className="absolute right-3 top-3 font-mono text-xs text-muted-foreground">{unit}</span>
      </div>
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function PosNeg({ k, label, v, set, pos = "Positivo" }: { k: string; label: string; v: V; set: (k: string, x: string) => void; pos?: string }) {
  return (
    <div>
      <div className={labelCls}>{label}</div>
      <div className="grid grid-cols-2 gap-1 rounded-md bg-secondary p-1">
        {["Negativo", pos].map((o) => (
          <button type="button" key={o} data-testid={`toggle-${k}-${o}`} onClick={() => set(k, o)}
            className={`rounded px-2 py-2 text-sm font-semibold transition ${v[k] === o ? (o === "Negativo" ? "bg-primary text-primary-foreground" : "bg-destructive text-destructive-foreground") : "text-muted-foreground"}`}>{o}</button>
        ))}
      </div>
    </div>
  );
}

export default function NewTest() {
  const search = useSearch();
  const [, nav] = useLocation();
  const { online, role } = useAppState();
  const { data: patients } = usePatients();
  const { data: sites } = useSites();
  const { toast } = useToast();
  const [pid, setPid] = useState<string>(() => new URLSearchParams(search).get("paciente") ?? "");
  const [mode, setMode] = useState<"buscar" | "nuevo">("buscar");
  const [q, setQ] = useState("");
  const [cond, setCond] = useState<TestCondition>("anemia");
  const [v, setV] = useState<V>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ id: string; sev: TestSeverity; queued: boolean } | null>(null);
  const set = (k: string, x: string) => setV((s) => ({ ...s, [k]: x }));

  const patient = patients?.find((p) => p.id === pid);
  const site = sites?.find((s) => s.id === patient?.siteId);
  const alt = v.alt ? n(v.alt) : site?.altitudeMeters ?? 0;
  const matches = (patients ?? []).filter((p) => !q || p.fullName.toLowerCase().includes(q.toLowerCase()) || p.dni.includes(q)).slice(0, 6);

  const result = useMemo((): { metrics: TestMetric[]; sev: TestSeverity; summary: string; panel: string } | null => {
    const M = (key: string, label: string, value: number | string, unit: string, referenceRange: string): TestMetric => ({ key, label, value, unit, referenceRange });
    switch (cond) {
      case "anemia": {
        const hb = n(v.hb); if (!hb) return null;
        const corr = Number((hb - altitudeCorrection(alt)).toFixed(1));
        return { panel: "Hemoglobina capilar", sev: classifyAnemia(hb, alt, patient?.sex ?? "M"), summary: `Hb ${num(corr)} g/dL corr.`,
          metrics: [M("hb", "Hemoglobina", hb, "g/dL", "≥ 13,0 (H) / ≥ 12,0 (M) corregida"), M("alt", "Altitud de toma", alt, "m s.n.m.", "—"), M("hbc", "Hb corregida por altitud", corr, "g/dL", "≥ 13,0 / ≥ 12,0")] };
      }
      case "diabetes": {
        const g = n(v.glu), a = n(v.hba1c); if (!g || !a) return null;
        return { panel: "Glucosa + HbA1c", sev: classifyDiabetes(g, a), summary: `Glu ${g} mg/dL · A1c ${num(a)} %`, metrics: [M("glu", "Glucosa en ayunas", g, "mg/dL", "70 – 99"), M("hba1c", "HbA1c", a, "%", "< 5,7")] };
      }
      case "dengue": {
        const t = n(v.temp); if (!v.ns1 || !v.igm || !v.igg || !t) return null;
        const ns1 = v.ns1 === "Positivo", igm = v.igm === "Positivo";
        return { panel: "Prueba rápida NS1/IgM/IgG", sev: classifyDengue(ns1, igm, t, v.warn === "Positivo"), summary: `${ns1 ? "NS1 positivo" : igm ? "IgM positivo" : "NS1/IgM negativos"} · ${num(t)} °C`,
          metrics: [M("ns1", "Antígeno NS1", v.ns1, "", "Negativo"), M("igm", "IgM", v.igm, "", "Negativo"), M("igg", "IgG", v.igg, "", "Negativo"), M("temp", "Temperatura", t, "°C", "< 37,5"), M("sx", "Síntomas", v.sx || "No refiere", "", "—")] };
      }
      case "malaria": {
        if (!v.gg || !v.ag) return null;
        const pos = v.gg !== "Negativo" || v.ag !== "Negativo";
        return { panel: "Gota gruesa / Antígeno", sev: classifyMalaria(pos), summary: pos ? "Plasmodium detectado" : "Gota gruesa negativa", metrics: [M("gg", "Gota gruesa", v.gg, "", "Negativo"), M("ag", "Antígeno rápido", v.ag, "", "Negativo")] };
      }
      case "hipertension": {
        const s = n(v.sis), d = n(v.dia); if (!s || !d) return null;
        return { panel: "Presión arterial", sev: classifyBP(s, d), summary: `PA ${s}/${d} mmHg`, metrics: [M("sis", "Sistólica", s, "mmHg", "< 130"), M("dia", "Diastólica", d, "mmHg", "< 85")] };
      }
      case "perfil_lipidico": {
        const ct = n(v.ct), ldl = n(v.ldl), hdl = n(v.hdl), tg = n(v.tg); if (!ct || !ldl || !hdl || !tg) return null;
        return { panel: "Perfil lipídico", sev: classifyLipids(ct, ldl, hdl, tg), summary: `CT ${ct} · LDL ${ldl} mg/dL`,
          metrics: [M("ct", "Colesterol total", ct, "mg/dL", "< 200"), M("ldl", "LDL", ldl, "mg/dL", "< 130"), M("hdl", "HDL", hdl, "mg/dL", "> 40"), M("tg", "Triglicéridos", tg, "mg/dL", "< 150")] };
      }
      case "espirometria": {
        const fev = n(v.fev1), fvc = n(v.fvc), pred = n(v.pred); if (!fev || !fvc || !pred) return null;
        const ratio = Math.round((fev / fvc) * 100);
        return { panel: "Espirometría", sev: classifySpiro(ratio, pred), summary: `VEF1/CVF ${ratio} %`,
          metrics: [M("fev1", "VEF1", fev, "L", "≥ 80 % pred."), M("fvc", "CVF", fvc, "L", "≥ 80 % pred."), M("ratio", "VEF1/CVF", ratio, "%", "≥ 70"), M("pred", "VEF1 % predicho", pred, "%", "≥ 80")] };
      }
    }
  }, [cond, v, alt, patient]);

  async function save() {
    if (!patient || !result) return;
    setBusy(true);
    const t = await sisaApi.createTest({
      patientId: patient.id, patientName: patient.fullName, patientDni: patient.dni, siteId: patient.siteId, siteName: patient.siteName,
      condition: cond, panelLabel: result.panel, recordedBy: role === "field_staff" ? ROLE_PERSON.field_staff : ROLE_PERSON[role],
      metrics: result.metrics, summaryValue: result.summary, severity: result.sev,
    }, online);
    setBusy(false);
    setDone({ id: t.id, sev: t.severity, queued: !online });
    toast({ title: online ? "Prueba registrada y sincronizada" : "Prueba guardada en cola local", description: `${result.panel} · ${result.summary}`, variant: result.sev === "critico" ? "destructive" : "default" });
  }

  if (done && patient) return (
    <div className="mx-auto max-w-lg pt-6">
      <div className="rise rounded-md border border-card-border bg-card p-6 text-center">
        <div className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full ${done.queued ? "bg-accent/15 text-accent" : "bg-primary/10 text-primary"}`}>
          {done.queued ? <CloudOff className="h-7 w-7" /> : <CheckCircle2 className="h-7 w-7" />}
        </div>
        <h2 className="font-display text-xl font-bold">{done.queued ? "Guardado en el dispositivo" : "Resultado registrado"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{patient.fullName} · {CONDITION_LABEL[cond]}</p>
        <div className="mt-3 flex justify-center"><SeverityBadge s={done.sev} /></div>
        {done.sev === "critico" && <p className="mt-3 rounded-md bg-destructive/10 p-2 text-xs font-medium text-destructive">Valor crítico: notifique al médico revisor de guardia de inmediato.</p>}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Btn variant="outline" data-testid="button-another-test" onClick={() => { setDone(null); setV({}); }}>Otra prueba</Btn>
          <Btn data-testid="button-go-profile" onClick={() => nav(`/pacientes/${patient.id}`)}>Ver ficha</Btn>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1200px]">
      <PageHeader eyebrow="Punto de atención" title="Registrar prueba diagnóstica">
        {!online && <span className="inline-flex items-center gap-1.5 rounded-md bg-accent/15 px-2.5 py-1.5 text-xs font-semibold text-accent"><CloudOff className="h-3.5 w-3.5" />Se guardará en cola local</span>}
      </PageHeader>

      <div className="grid gap-2.5 lg:grid-cols-[360px_1fr]">
        <Panel title="1 · Paciente" icon={Users}
          action={<div className="flex rounded-md bg-secondary p-0.5 text-[11px] font-semibold">
            {(["buscar", "nuevo"] as const).map((m) => <button key={m} data-testid={`tab-patient-${m}`} onClick={() => setMode(m)} className={`rounded px-2 py-1 ${mode === m ? "bg-card shadow-sm" : "text-muted-foreground"}`}>{m === "buscar" ? "Existente" : "Nuevo"}</button>)}
          </div>}>
          {mode === "nuevo" ? <PatientForm compact onCreated={(p) => { setPid(p.id); setMode("buscar"); }} /> : (
            <>
              {patient ? (
                <div className="mb-3 rounded-md border border-primary/40 bg-primary/5 p-3">
                  <div className="font-semibold" data-testid="text-selected-patient">{patient.fullName}</div>
                  <div className="font-mono text-[11px] text-muted-foreground">DNI {patient.dni} · {patient.age} a · {patient.sex}</div>
                  <div className="text-xs">{patient.siteName} · {site?.altitudeMeters.toLocaleString("es-PE")} m</div>
                  <button data-testid="button-change-patient" className="mt-1 text-xs font-semibold text-primary" onClick={() => setPid("")}>Cambiar</button>
                </div>
              ) : null}
              <div className="relative mb-2">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <input data-testid="input-search-test-patient" className={`${inputCls} pl-8`} placeholder="Nombre o DNI" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <ul className="max-h-72 space-y-1 overflow-y-auto">
                {matches.map((p) => (
                  <li key={p.id}>
                    <button data-testid={`button-pick-patient-${p.id}`} onClick={() => setPid(p.id)} className={`w-full rounded-md px-2.5 py-2 text-left text-sm transition ${pid === p.id ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}>
                      <div className="font-medium">{p.fullName}</div>
                      <div className="font-mono text-[10px] opacity-70">{p.dni} · {p.siteName}</div>
                    </button>
                  </li>
                ))}
              </ul>
              <button onClick={() => setMode("nuevo")} className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary"><UserPlus className="h-3.5 w-3.5" />Alta rápida de trabajador</button>
            </>
          )}
        </Panel>

        <div className="space-y-2.5">
          <Panel title="2 · Condición / panel" icon={FlaskConical}>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 xl:grid-cols-7">
              {CONDS.map((c) => (
                <button key={c} data-testid={`button-cond-${c}`} onClick={() => { setCond(c); setV({}); }}
                  className={`flex flex-col items-center gap-1.5 rounded-md border p-2.5 text-xs font-semibold transition active:scale-[0.97] ${cond === c ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-foreground/30"}`}>
                  <CondChip c={c} />{CONDITION_LABEL[c]}
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="3 · Resultados" icon={FlaskConical}>
            <div className="grid gap-3 sm:grid-cols-2">
              {cond === "anemia" && <>
                <NumField k="hb" label="Hemoglobina medida" unit="g/dL" v={v} set={set} />
                <NumField k="alt" label="Altitud de toma" unit="m" v={{ ...v, alt: v.alt ?? String(site?.altitudeMeters ?? "") }} set={set} hint={`Corrección aplicada: −${num(altitudeCorrection(alt))} g/dL`} />
              </>}
              {cond === "diabetes" && <>
                <NumField k="glu" label="Glucosa en ayunas" unit="mg/dL" v={v} set={set} hint="Ayuno mínimo de 8 h" />
                <NumField k="hba1c" label="HbA1c" unit="%" v={v} set={set} />
              </>}
              {cond === "dengue" && <>
                <PosNeg k="ns1" label="Antígeno NS1" v={v} set={set} />
                <PosNeg k="igm" label="IgM" v={v} set={set} />
                <PosNeg k="igg" label="IgG" v={v} set={set} />
                <NumField k="temp" label="Temperatura" unit="°C" v={v} set={set} />
                <PosNeg k="warn" label="Signos de alarma" v={v} set={set} pos="Presentes" />
                <div><label className={labelCls}>Síntomas</label><input data-testid="input-symptoms" className={inputCls} placeholder="Cefalea, mialgia, exantema…" value={v.sx ?? ""} onChange={(e) => set("sx", e.target.value)} /></div>
              </>}
              {cond === "malaria" && <>
                <div><label className={labelCls}>Gota gruesa</label>
                  <select data-testid="select-gota" className={`${inputCls} h-11`} value={v.gg ?? ""} onChange={(e) => set("gg", e.target.value)}>
                    <option value="">Seleccionar…</option><option>Negativo</option><option>P. vivax +</option><option>P. falciparum +</option><option>Infección mixta</option>
                  </select></div>
                <PosNeg k="ag" label="Antígeno rápido" v={v} set={set} />
              </>}
              {cond === "hipertension" && <>
                <NumField k="sis" label="Sistólica" unit="mmHg" v={v} set={set} />
                <NumField k="dia" label="Diastólica" unit="mmHg" v={v} set={set} />
              </>}
              {cond === "perfil_lipidico" && <>
                <NumField k="ct" label="Colesterol total" unit="mg/dL" v={v} set={set} />
                <NumField k="ldl" label="LDL" unit="mg/dL" v={v} set={set} />
                <NumField k="hdl" label="HDL" unit="mg/dL" v={v} set={set} />
                <NumField k="tg" label="Triglicéridos" unit="mg/dL" v={v} set={set} />
              </>}
              {cond === "espirometria" && <>
                <NumField k="fev1" label="VEF1" unit="L" v={v} set={set} />
                <NumField k="fvc" label="CVF" unit="L" v={v} set={set} />
                <NumField k="pred" label="VEF1 % predicho" unit="%" v={v} set={set} />
              </>}
            </div>

            <div className={`mt-4 flex flex-wrap items-center gap-3 rounded-md border p-3 transition-colors ${result ? (result.sev === "critico" ? "border-destructive/40 bg-destructive/5" : result.sev === "observacion" ? "border-[hsl(42_88%_48%/0.5)] bg-[hsl(42_88%_48%/0.08)]" : "border-primary/30 bg-primary/5") : "border-dashed"}`}>
              <div className="flex-1">
                <div className={labelCls}>Clasificación automática</div>
                {result ? <div className="flex items-center gap-2"><SeverityBadge s={result.sev} className="text-xs" /><span className="font-mono text-sm font-semibold" data-testid="text-result-summary">{result.summary}</span></div>
                  : <div className="text-sm text-muted-foreground">Complete los valores para calcular el estado clínico.</div>}
              </div>
              <Btn data-testid="button-save-test" disabled={!patient || !result || busy} onClick={save} variant={online ? "primary" : "accent"} className="h-11 px-5">
                {busy ? "Guardando…" : online ? "Guardar y sincronizar" : "Guardar sin conexión"}
              </Btn>
            </div>
            {!patient && <p className="mt-2 text-xs text-muted-foreground">Seleccione un paciente para habilitar el guardado. <Link href="/pacientes" className="text-primary">Ir al directorio</Link></p>}
          </Panel>
        </div>
      </div>
    </div>
  );
}
