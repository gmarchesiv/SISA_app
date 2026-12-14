import { useMemo } from "react";
import { Link } from "wouter";
import { AlertTriangle, ArrowRight, ClipboardCheck, CloudUpload, FlaskConical, Gauge, Mountain, Stethoscope, Users } from "lucide-react";
import { useAppState, usePatients, useQueue, useSites, useTests } from "@/hooks/use-sisa";
import { CONDITION_LABEL, ROLE_LABEL, ROLE_PERSON, fmtAgo, fmtDateTime } from "@/lib/clinical";
import { CondChip, Panel, PageHeader, ReviewBadge, SeverityBadge, Sk, Stat, SyncDot, EmptyState } from "@/components/sisa/bits";
import type { TestCondition } from "@/types/sisa";

export default function Dashboard() {
  const { role, online } = useAppState();
  const { data: tests, isLoading } = useTests();
  const { data: patients } = usePatients();
  const { data: sites } = useSites();
  const { data: queue } = useQueue();

  const stats = useMemo(() => {
    const t = tests ?? [];
    const crit = t.filter((x) => x.severity === "critico" && x.reviewStatus !== "validado");
    const obs = t.filter((x) => x.severity === "observacion");
    const pend = t.filter((x) => x.reviewStatus !== "validado");
    const byCond = (Object.keys(CONDITION_LABEL) as TestCondition[]).map((c) => {
      const all = t.filter((x) => x.condition === c);
      return { c, total: all.length, crit: all.filter((x) => x.severity === "critico").length, obs: all.filter((x) => x.severity === "observacion").length };
    });
    return { crit, obs, pend, byCond };
  }, [tests]);

  const screened = sites?.reduce((a, s) => a + s.screenedWorkers, 0) ?? 0;
  const total = sites?.reduce((a, s) => a + s.totalWorkers, 0) ?? 1;
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Buenos días" : hour < 19 ? "Buenas tardes" : "Buenas noches";

  const cta = role === "field_staff"
    ? { href: "/nueva-prueba", label: "Registrar prueba", icon: FlaskConical }
    : role === "doctor" ? { href: "/revision-medica", label: "Abrir cola de revisión", icon: Stethoscope }
    : { href: "/sedes", label: "Ver tablero de sedes", icon: Mountain };

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader eyebrow={`${ROLE_LABEL[role]} · ${new Date().toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" })}`} title={`${greet}, ${ROLE_PERSON[role].split(" ").slice(0, 2).join(" ")}`}>
        <Link href={cta.href} data-testid="link-primary-cta" className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition active:scale-[0.97]">
          <cta.icon className="h-4 w-4" />{cta.label}
        </Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {isLoading ? [0, 1, 2, 3].map((i) => <Sk key={i} className="h-[92px]" />) : (
          <>
            <Stat testId="stat-critical" label="Críticos abiertos" value={stats.crit.length} tone="crit" icon={AlertTriangle} sub="Requieren decisión médica" />
            <Stat testId="stat-pending" label="Por validar" value={stats.pend.length} tone="warn" icon={ClipboardCheck} sub={`${stats.obs.length} en observación`} />
            <Stat testId="stat-coverage" label="Cobertura tamizaje" value={`${((screened / total) * 100).toFixed(1)}%`} tone="ok" icon={Gauge} sub={`${screened} de ${total} trabajadores`} />
            <Stat testId="stat-patients" label="Fichas activas" value={patients?.length ?? 0} icon={Users} sub={`${tests?.length ?? 0} pruebas registradas`} />
          </>
        )}
      </div>

      <div className="mt-2.5 grid gap-2.5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Hallazgos que requieren atención" icon={AlertTriangle} bodyClass="p-0"
          action={<Link href="/revision-medica" className="flex items-center gap-1 text-xs font-semibold text-primary">Revisar <ArrowRight className="h-3 w-3" /></Link>}>
          {isLoading ? <div className="space-y-2 p-3.5">{[0, 1, 2].map((i) => <Sk key={i} className="h-10" />)}</div>
            : stats.crit.length === 0 ? <div className="p-3.5"><EmptyState icon={ClipboardCheck} title="Sin críticos abiertos" text="Todos los hallazgos críticos tienen decisión médica registrada." /></div>
            : (
              <ul className="divide-y divide-border/70">
                {stats.crit.map((t) => (
                  <li key={t.id}>
                    <Link href={`/pacientes/${t.patientId}`} data-testid={`row-alert-${t.id}`} className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-destructive/5">
                      <CondChip c={t.condition} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{t.patientName}</div>
                        <div className="truncate text-xs text-muted-foreground">{t.siteName} · {fmtAgo(t.recordedAt)}</div>
                      </div>
                      <div className="hidden text-right font-mono text-xs font-semibold text-destructive sm:block">{t.summaryValue}</div>
                      <ReviewBadge s={t.reviewStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
        </Panel>

        <Panel title="Avance por condición" icon={Gauge}>
          <div className="space-y-2.5">
            {stats.byCond.map(({ c, total: tt, crit, obs }) => {
              const max = Math.max(...stats.byCond.map((x) => x.total), 1);
              return (
                <div key={c} className="grid grid-cols-[110px_1fr_28px] items-center gap-2 text-xs">
                  <span className="font-medium">{CONDITION_LABEL[c]}</span>
                  <div className="flex h-2.5 overflow-hidden rounded-sm bg-muted">
                    <div className="bg-primary" style={{ width: `${((tt - crit - obs) / max) * 100}%` }} />
                    <div className="bg-[hsl(42_88%_48%)]" style={{ width: `${(obs / max) * 100}%` }} />
                    <div className="bg-destructive" style={{ width: `${(crit / max) * 100}%` }} />
                  </div>
                  <span className="text-right font-mono tnum">{tt}</span>
                </div>
              );
            })}
            <div className="flex gap-3 pt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
              <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-primary" />Normal</span>
              <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-[hsl(42_88%_48%)]" />Observación</span>
              <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-destructive" />Crítico</span>
            </div>
          </div>
        </Panel>
      </div>

      <div className="mt-2.5 grid gap-2.5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Actividad reciente en campo" icon={FlaskConical} bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-border/70">
                {(tests ?? []).slice(0, 8).map((t) => (
                  <tr key={t.id} className="hover:bg-secondary/50" data-testid={`row-activity-${t.id}`}>
                    <td className="py-2 pl-3.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap">{fmtDateTime(t.recordedAt)}</td>
                    <td className="px-2"><CondChip c={t.condition} /></td>
                    <td className="px-2"><Link href={`/pacientes/${t.patientId}`} className="font-medium hover:text-primary">{t.patientName}</Link><div className="text-[11px] text-muted-foreground">{t.recordedBy}</div></td>
                    <td className="hidden px-2 font-mono text-xs md:table-cell">{t.summaryValue}</td>
                    <td className="pr-3.5 text-right"><div className="flex items-center justify-end gap-2"><SyncDot pending={t.syncStatus === "pending"} /><SeverityBadge s={t.severity} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-2.5">
          <Panel title="Estado de sincronización" icon={CloudUpload}>
            <div className="flex items-center gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-md font-display text-xl font-bold ${queue?.length ? "bg-accent text-accent-foreground" : "bg-primary/10 text-primary"}`}>{queue?.length ?? 0}</div>
              <div className="flex-1 text-sm">
                <div className="font-semibold">{queue?.length ? "Registros en cola local" : "Todo sincronizado"}</div>
                <div className="text-xs text-muted-foreground">{online ? "Enlace activo — listo para enviar" : "Sin enlace — guardando en el dispositivo"}</div>
              </div>
              <Link href="/sincronizacion" data-testid="link-sync" className="text-xs font-semibold text-primary">Gestionar</Link>
            </div>
          </Panel>
          <Panel title="Sedes" icon={Mountain} bodyClass="p-0">
            <ul className="divide-y divide-border/70">
              {sites?.map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-3.5 py-2 text-sm">
                  <div className="flex-1">
                    <div className="font-medium">{s.name}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">{s.altitudeMeters.toLocaleString("es-PE")} m s.n.m.</div>
                  </div>
                  <div className="w-24">
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${(s.screenedWorkers / s.totalWorkers) * 100}%` }} /></div>
                    <div className="mt-0.5 text-right font-mono text-[10px] tnum">{((s.screenedWorkers / s.totalWorkers) * 100).toFixed(1)}%</div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
