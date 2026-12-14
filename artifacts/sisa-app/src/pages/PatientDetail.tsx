import { useMemo, useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, FileText, FlaskConical, HeartPulse, LineChart as LineIcon, MapPin, Phone, UserX } from "lucide-react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { usePatients, useSites, useTests } from "@/hooks/use-sisa";
import { CONDITION_LABEL, FOLLOWUP_LABEL, fmtDate, fmtDateTime } from "@/lib/clinical";
import { CondChip, EmptyState, Panel, ReviewBadge, SeverityBadge, Sk, SyncDot } from "@/components/sisa/bits";

const SERIES = [
  { key: "hbc", label: "Hb corregida (g/dL)", cond: "anemia", ref: 12.5 },
  { key: "glu", label: "Glucosa (mg/dL)", cond: "diabetes", ref: 100 },
  { key: "sis", label: "PA sistólica (mmHg)", cond: "hipertension", ref: 130 },
  { key: "ratio", label: "VEF1/CVF (%)", cond: "espirometria", ref: 70 },
];

export default function PatientDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: patients, isLoading } = usePatients();
  const { data: tests } = useTests();
  const { data: sites } = useSites();
  const p = patients?.find((x) => x.id === id);
  const site = sites?.find((s) => s.id === p?.siteId);
  const history = useMemo(() => (tests ?? []).filter((t) => t.patientId === id), [tests, id]);

  const available = SERIES.filter((s) => history.some((t) => t.metrics.some((m) => m.key === s.key)));
  const [seriesKey, setSeriesKey] = useState<string | null>(null);
  const active = available.find((s) => s.key === seriesKey) ?? available[0];
  const chartData = useMemo(() => {
    if (!active) return [];
    return history.filter((t) => t.metrics.some((m) => m.key === active.key)).slice().reverse()
      .map((t) => ({ fecha: fmtDate(t.recordedAt), v: Number(t.metrics.find((m) => m.key === active.key)!.value) }));
  }, [history, active]);

  if (isLoading) return <div className="mx-auto max-w-[1400px] space-y-2.5"><Sk className="h-28" /><Sk className="h-72" /></div>;
  if (!p) return (
    <div className="mx-auto max-w-lg pt-10">
      <EmptyState icon={UserX} title="Ficha no encontrada" text="El trabajador no existe en este dispositivo o aún no se ha sincronizado.">
        <Link href="/pacientes" className="text-sm font-semibold text-primary">Volver al directorio</Link>
      </EmptyState>
    </div>
  );

  const notes = history.filter((t) => t.doctorNotes);

  return (
    <div className="mx-auto max-w-[1400px]">
      <Link href="/pacientes" data-testid="link-back" className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" />Directorio</Link>

      <div className="rise topo mb-2.5 overflow-hidden rounded-md border border-sidebar-border bg-sidebar text-sidebar-foreground">
        <div className="flex flex-wrap items-start gap-4 p-4 md:p-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-md bg-sidebar-primary font-display text-xl font-bold text-sidebar-primary-foreground">
            {p.fullName.split(" ").slice(0, 2).map((s) => s[0]).join("")}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2"><h1 className="font-display text-2xl font-bold" data-testid="text-patient-name">{p.fullName}</h1><SyncDot pending={p.syncStatus === "pending"} /></div>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs opacity-80">
              <span className="font-mono" data-testid="text-patient-dni">DNI {p.dni}</span>
              <span>{p.age} años · {p.sex === "M" ? "Masculino" : "Femenino"}</span>
              <span>Grupo {p.bloodType}</span>
              <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{p.phone}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">{p.riskFlags.map((r) => <span key={r} className="rounded-sm border border-accent/50 bg-accent/20 px-1.5 py-0.5 text-[11px] text-accent">{r}</span>)}</div>
          </div>
          <Link href={`/nueva-prueba?paciente=${p.id}`} data-testid="link-new-test-for-patient" className="inline-flex h-9 items-center gap-2 rounded-md bg-sidebar-primary px-3.5 text-sm font-semibold text-sidebar-primary-foreground active:scale-[0.97]">
            <FlaskConical className="h-4 w-4" />Nueva prueba
          </Link>
        </div>
        <div className="grid grid-cols-2 border-t border-sidebar-border text-xs md:grid-cols-4">
          {[["Sede", p.siteName], ["Altitud", site ? `${site.altitudeMeters.toLocaleString("es-PE")} m s.n.m.` : "—"], ["Contratista", p.contractor], ["Puesto", p.jobRole]].map(([k, v]) => (
            <div key={k} className="border-r border-sidebar-border px-4 py-2.5 last:border-0">
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] opacity-50">{k}</div>
              <div className="mt-0.5 flex items-center gap-1 font-medium">{k === "Sede" && <MapPin className="h-3 w-3 text-sidebar-primary" />}{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-2.5 lg:grid-cols-[1.5fr_1fr]">
        <Panel title="Tendencia longitudinal" icon={LineIcon}
          action={available.length > 1 && (
            <div className="flex gap-1">{available.map((s) => (
              <button key={s.key} data-testid={`button-series-${s.key}`} onClick={() => setSeriesKey(s.key)}
                className={`rounded-sm px-2 py-0.5 text-[11px] font-semibold ${active?.key === s.key ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{s.label.split(" (")[0]}</button>
            ))}</div>
          )}>
          {!active ? <EmptyState icon={LineIcon} title="Sin serie numérica" text="Registre pruebas de hemoglobina, glucosa, presión o espirometría para ver la evolución." />
            : (
              <div className="h-64">
                <div className="mb-1 text-xs text-muted-foreground">{active.label}</div>
                <ResponsiveContainer width="100%" height="90%">
                  <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
                    <XAxis dataKey="fecha" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} domain={["auto", "auto"]} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }} formatter={(v: number) => [v, active.label]} />
                    <ReferenceLine y={active.ref} stroke="hsl(var(--accent))" strokeDasharray="4 4" label={{ value: "Umbral", fontSize: 10, fill: "hsl(var(--accent))", position: "insideTopRight" }} />
                    <Line type="monotone" dataKey="v" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4, fill: "hsl(var(--primary))" }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
        </Panel>

        <Panel title="Notas médicas" icon={FileText}>
          {notes.length === 0 ? <p className="text-sm text-muted-foreground">Aún no hay notas del médico revisor.</p> : (
            <ul className="space-y-3">
              {notes.map((t) => (
                <li key={t.id} className="border-l-2 border-primary pl-3">
                  <div className="text-[11px] text-muted-foreground">{t.reviewedBy} · {t.reviewedAt ? fmtDate(t.reviewedAt) : ""} · {CONDITION_LABEL[t.condition]}</div>
                  <p className="text-sm">{t.doctorNotes}</p>
                  {t.followUpAction && <div className="mt-1 text-[11px] font-semibold text-primary">{FOLLOWUP_LABEL[t.followUpAction]}</div>}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title={`Historial de pruebas (${history.length})`} icon={HeartPulse} className="mt-2.5" bodyClass="p-0">
        {history.length === 0 ? <div className="p-3.5"><EmptyState icon={FlaskConical} title="Sin pruebas registradas" text="Inicie el primer tamizaje de este trabajador." /></div> : (
          <ul className="divide-y divide-border/70">
            {history.map((t) => (
              <li key={t.id} data-testid={`row-history-${t.id}`} className="grid gap-2 px-3.5 py-3 md:grid-cols-[150px_1fr_auto]">
                <div className="flex items-center gap-2"><CondChip c={t.condition} /><div><div className="text-sm font-semibold">{CONDITION_LABEL[t.condition]}</div><div className="font-mono text-[10px] text-muted-foreground">{fmtDateTime(t.recordedAt)}</div></div></div>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {t.metrics.filter((m) => m.key !== "sx").map((m) => (
                    <div key={m.key} className="text-xs"><span className="text-muted-foreground">{m.label}: </span><span className="font-mono font-semibold">{typeof m.value === "number" ? m.value.toLocaleString("es-PE") : m.value} {m.unit}</span></div>
                  ))}
                </div>
                <div className="flex items-center gap-2"><SyncDot pending={t.syncStatus === "pending"} /><ReviewBadge s={t.reviewStatus} /><SeverityBadge s={t.severity} /></div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
