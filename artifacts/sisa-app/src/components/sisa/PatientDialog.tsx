import { useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { UserPlus } from "lucide-react";
import { useAppState, useSites } from "@/hooks/use-sisa";
import { sisaApi } from "@/services/sisaApi";
import { useToast } from "@/hooks/use-toast";
import { Btn, inputCls, labelCls } from "./bits";
import type { Patient } from "@/types/sisa";

const RISKS = ["Anemia previa", "Diabetes tipo 2", "Hipertensión", "Dislipidemia", "Exposición a sílice", "Viaje reciente a Selva", "Altura > 4000 m"];

export function PatientForm({ onCreated, compact }: { onCreated: (p: Patient) => void; compact?: boolean }) {
  const { online } = useAppState();
  const { data: sites } = useSites();
  const { toast } = useToast();
  const [f, setF] = useState({ dni: "", fullName: "", age: "", sex: "M", bloodType: "O+", siteId: "", contractor: "", jobRole: "", phone: "" });
  const [risks, setRisks] = useState<string[]>([]);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!/^\d{8}$/.test(f.dni)) er.dni = "El DNI debe tener 8 dígitos";
    if (f.fullName.trim().length < 5) er.fullName = "Ingrese nombres y apellidos";
    const age = Number(f.age);
    if (!age || age < 18 || age > 75) er.age = "Edad entre 18 y 75";
    if (!f.siteId) er.siteId = "Seleccione la sede";
    if (!f.contractor.trim()) er.contractor = "Requerido";
    setErr(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    const p = await sisaApi.createPatient({ ...f, age, sex: f.sex as "M" | "F", riskFlags: risks }, online);
    setBusy(false);
    toast({ title: online ? "Trabajador registrado" : "Registrado en cola local", description: `${p.fullName} · DNI ${p.dni}` });
    onCreated(p);
  }

  const field = (k: keyof typeof f, label: string, props: Record<string, unknown> = {}) => (
    <div>
      <label className={labelCls} htmlFor={`pf-${k}`}>{label}</label>
      <input id={`pf-${k}`} data-testid={`input-patient-${k}`} className={inputCls} value={f[k]} onChange={(e) => set(k, e.target.value)} {...props} />
      {err[k] && <p className="mt-1 text-xs text-destructive">{err[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className={compact ? "grid grid-cols-2 gap-3" : "grid grid-cols-1 gap-3 sm:grid-cols-2"}>
        {field("dni", "DNI", { inputMode: "numeric", maxLength: 8, placeholder: "00000000" })}
        {field("fullName", "Nombres y apellidos")}
        {field("age", "Edad", { inputMode: "numeric" })}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={labelCls}>Sexo</label>
            <select data-testid="select-patient-sex" className={inputCls} value={f.sex} onChange={(e) => set("sex", e.target.value)}><option value="M">Masculino</option><option value="F">Femenino</option></select>
          </div>
          <div>
            <label className={labelCls}>Grupo</label>
            <select data-testid="select-patient-blood" className={inputCls} value={f.bloodType} onChange={(e) => set("bloodType", e.target.value)}>
              {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>Sede minera</label>
          <select data-testid="select-patient-site" className={inputCls} value={f.siteId} onChange={(e) => set("siteId", e.target.value)}>
            <option value="">Seleccionar…</option>
            {sites?.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.altitudeMeters} m</option>)}
          </select>
          {err.siteId && <p className="mt-1 text-xs text-destructive">{err.siteId}</p>}
        </div>
        {field("contractor", "Empresa contratista")}
        {field("jobRole", "Puesto de trabajo")}
        {field("phone", "Celular", { inputMode: "tel" })}
      </div>
      <div>
        <div className={labelCls}>Factores de riesgo</div>
        <div className="flex flex-wrap gap-1.5">
          {RISKS.map((r) => {
            const on = risks.includes(r);
            return (
              <button type="button" key={r} data-testid={`toggle-risk-${r}`} onClick={() => setRisks((s) => (on ? s.filter((x) => x !== r) : [...s, r]))}
                className={`rounded-sm border px-2 py-1 text-xs transition ${on ? "border-accent bg-accent/15 font-semibold text-[hsl(22_70%_32%)]" : "border-border text-muted-foreground hover:border-foreground/30"}`}>
                {r}
              </button>
            );
          })}
        </div>
      </div>
      <Btn type="submit" disabled={busy} data-testid="button-save-patient" className="w-full">
        <UserPlus className="h-4 w-4" /> {busy ? "Guardando…" : online ? "Registrar trabajador" : "Guardar en cola local"}
      </Btn>
    </form>
  );
}

export function PatientDialog({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (v: boolean) => void; onCreated?: (p: Patient) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto bg-background sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display">Registrar trabajador</DialogTitle>
          <DialogDescription>Ficha ocupacional básica para tamizaje en campamento.</DialogDescription>
        </DialogHeader>
        <PatientForm onCreated={(p) => { onOpenChange(false); onCreated?.(p); }} />
      </DialogContent>
    </Dialog>
  );
}
