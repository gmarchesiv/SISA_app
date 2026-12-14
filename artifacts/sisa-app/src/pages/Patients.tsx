import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, UserPlus, Users, X } from "lucide-react";
import { usePatients, useSites, useTests } from "@/hooks/use-sisa";
import { Btn, EmptyState, PageHeader, SeverityBadge, Sk, SyncDot, inputCls } from "@/components/sisa/bits";
import { PatientDialog } from "@/components/sisa/PatientDialog";
import type { TestSeverity } from "@/types/sisa";

const rank: Record<TestSeverity, number> = { normal: 0, observacion: 1, critico: 2 };

export default function Patients() {
  const { data: patients, isLoading } = usePatients();
  const { data: sites } = useSites();
  const { data: tests } = useTests();
  const [, nav] = useLocation();
  const [q, setQ] = useState("");
  const [site, setSite] = useState("");
  const [contractor, setContractor] = useState("");
  const [risk, setRisk] = useState("");
  const [open, setOpen] = useState(false);

  const riskOf = useMemo(() => {
    const map = new Map<string, TestSeverity>();
    (tests ?? []).forEach((t) => {
      const cur = map.get(t.patientId);
      if (!cur || rank[t.severity] > rank[cur]) map.set(t.patientId, t.severity);
    });
    return map;
  }, [tests]);

  const contractors = useMemo(() => Array.from(new Set((patients ?? []).map((p) => p.contractor))).sort(), [patients]);

  const rows = useMemo(() => (patients ?? []).filter((p) => {
    const s = q.toLowerCase();
    if (s && !p.fullName.toLowerCase().includes(s) && !p.dni.includes(s)) return false;
    if (site && p.siteId !== site) return false;
    if (contractor && p.contractor !== contractor) return false;
    if (risk && (riskOf.get(p.id) ?? "normal") !== risk) return false;
    return true;
  }), [patients, q, site, contractor, risk, riskOf]);

  const filtered = q || site || contractor || risk;

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader eyebrow="Directorio ocupacional" title="Trabajadores y pacientes">
        <Btn onClick={() => setOpen(true)} data-testid="button-new-patient"><UserPlus className="h-4 w-4" />Nuevo trabajador</Btn>
      </PageHeader>

      <div className="mb-2.5 grid gap-2 rounded-md border border-card-border bg-card p-2.5 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input data-testid="input-search-patients" className={`${inputCls} pl-8`} placeholder="Buscar por nombre o DNI" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select data-testid="select-filter-site" className={inputCls} value={site} onChange={(e) => setSite(e.target.value)}>
          <option value="">Todas las sedes</option>
          {sites?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select data-testid="select-filter-contractor" className={inputCls} value={contractor} onChange={(e) => setContractor(e.target.value)}>
          <option value="">Todas las contratistas</option>
          {contractors.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select data-testid="select-filter-risk" className={inputCls} value={risk} onChange={(e) => setRisk(e.target.value)}>
          <option value="">Todo nivel de riesgo</option>
          <option value="critico">Crítico</option><option value="observacion">Observación</option><option value="normal">Normal</option>
        </select>
        {filtered ? <Btn variant="ghost" onClick={() => { setQ(""); setSite(""); setContractor(""); setRisk(""); }} data-testid="button-clear-filters"><X className="h-4 w-4" />Limpiar</Btn> : <span className="hidden lg:block" />}
      </div>

      <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{rows.length} de {patients?.length ?? 0} registros</div>

      {isLoading ? <div className="space-y-1.5">{[...Array(6)].map((_, i) => <Sk key={i} className="h-12" />)}</div>
        : rows.length === 0 ? (
          <EmptyState icon={Users} title="Ningún trabajador coincide" text="Ajuste los filtros o registre un nuevo trabajador para esta sede.">
            <Btn onClick={() => setOpen(true)}><UserPlus className="h-4 w-4" />Registrar</Btn>
          </EmptyState>
        ) : (
          <div className="overflow-hidden rounded-md border border-card-border bg-card">
            <table className="w-full text-sm">
              <thead className="hidden bg-secondary/60 text-left text-[10px] uppercase tracking-wider text-muted-foreground md:table-header-group">
                <tr><th className="px-3.5 py-2">Trabajador</th><th className="px-2">DNI</th><th className="px-2">Sede</th><th className="px-2">Contratista · Puesto</th><th className="px-2">Factores</th><th className="px-3.5 text-right">Riesgo</th></tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {rows.map((p, i) => (
                  <tr key={p.id} data-testid={`row-patient-${p.id}`} onClick={() => nav(`/pacientes/${p.id}`)} style={{ animationDelay: `${i * 18}ms` }}
                    className="rise cursor-pointer transition-colors hover:bg-primary/5">
                    <td className="px-3.5 py-2.5">
                      <Link href={`/pacientes/${p.id}`} className="font-semibold hover:text-primary">{p.fullName}</Link>
                      <div className="text-[11px] text-muted-foreground">{p.age} años · {p.sex === "M" ? "Masculino" : "Femenino"} · {p.bloodType} <span className="md:hidden">· {p.dni} · {p.siteName}</span></div>
                    </td>
                    <td className="hidden px-2 font-mono text-xs md:table-cell">{p.dni}</td>
                    <td className="hidden px-2 text-xs md:table-cell">{p.siteName}</td>
                    <td className="hidden px-2 text-xs md:table-cell">{p.contractor}<div className="text-muted-foreground">{p.jobRole}</div></td>
                    <td className="hidden px-2 lg:table-cell">
                      <div className="flex flex-wrap gap-1">{p.riskFlags.slice(0, 2).map((r) => <span key={r} className="rounded-sm bg-secondary px-1.5 py-0.5 text-[10px]">{r}</span>)}{p.riskFlags.length > 2 && <span className="text-[10px] text-muted-foreground">+{p.riskFlags.length - 2}</span>}</div>
                    </td>
                    <td className="px-3.5 text-right"><div className="flex items-center justify-end gap-2"><SyncDot pending={p.syncStatus === "pending"} />{riskOf.get(p.id) ? <SeverityBadge s={riskOf.get(p.id)!} /> : <span className="text-[11px] text-muted-foreground">Sin pruebas</span>}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      <PatientDialog open={open} onOpenChange={setOpen} onCreated={(p) => nav(`/pacientes/${p.id}`)} />
    </div>
  );
}
