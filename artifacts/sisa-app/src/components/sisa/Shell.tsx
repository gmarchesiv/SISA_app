import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Activity, CloudOff, FlaskConical, LayoutGrid, Mountain, RefreshCw, Stethoscope, Users, Wifi, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppState, useQueue } from "@/hooks/use-sisa";
import { ROLE_LABEL, ROLE_PERSON } from "@/lib/clinical";
import type { Role } from "@/types/sisa";

const NAV = [
  { href: "/", label: "Panel", icon: LayoutGrid },
  { href: "/pacientes", label: "Pacientes", icon: Users },
  { href: "/nueva-prueba", label: "Nueva prueba", icon: FlaskConical },
  { href: "/revision-medica", label: "Revisión médica", icon: Stethoscope },
  { href: "/sedes", label: "Sedes", icon: Mountain },
  { href: "/sincronizacion", label: "Sincronización", icon: RefreshCw },
];

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
        <Activity className="h-4.5 w-4.5" strokeWidth={2.5} />
      </div>
      <div className="leading-none">
        <div className="font-display text-[17px] font-extrabold tracking-tight">SISA<span className="text-accent">_</span>app</div>
        <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.2em] opacity-60">Clínica en campo</div>
      </div>
    </div>
  );
}

export function ConnectivityControl({ compact }: { compact?: boolean }) {
  const { online, networkOnline, simulateOffline, setSimulateOffline } = useAppState();
  const { data: q } = useQueue();
  const pending = q?.length ?? 0;
  return (
    <button
      data-testid="toggle-offline"
      role="switch"
      aria-checked={simulateOffline}
      onClick={() => setSimulateOffline(!simulateOffline)}
      title="Modo sin conexión"
      className={cn(
        "group inline-flex h-9 items-center gap-2 rounded-md border px-2.5 text-xs font-semibold transition-colors",
        online ? "border-primary/30 bg-primary/10 text-primary" : "border-accent/50 bg-accent/15 text-accent",
      )}
    >
      {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
      {!compact && <span>{online ? "En línea" : networkOnline ? "Modo sin conexión" : "Sin red"}</span>}
      <span className={cn("relative h-4 w-7 rounded-full transition-colors", simulateOffline ? "bg-accent" : "bg-primary/30")}>
        <span className={cn("absolute top-0.5 h-3 w-3 rounded-full bg-card transition-transform", simulateOffline ? "translate-x-3.5" : "translate-x-0.5")} />
      </span>
      {pending > 0 && <span className="rounded-sm bg-accent px-1 font-mono text-[10px] text-accent-foreground">{pending}</span>}
    </button>
  );
}

function RoleSwitcher() {
  const { role, setRole } = useAppState();
  return (
    <label className="relative flex items-center">
      <span className="sr-only">Rol activo</span>
      <select
        data-testid="select-role"
        value={role}
        onChange={(e) => setRole(e.target.value as Role)}
        className="h-9 appearance-none rounded-md border border-input bg-card pl-2.5 pr-7 text-xs font-semibold outline-none focus:ring-2 focus:ring-ring/30"
      >
        {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
      </select>
      <span className="pointer-events-none absolute right-2.5 text-[9px] text-muted-foreground">▼</span>
    </label>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const { role, online } = useAppState();
  const { data: q } = useQueue();
  const isActive = (h: string) => (h === "/" ? loc === "/" : loc.startsWith(h));

  return (
    <div className="min-h-[100dvh] md:pl-60">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <div className="border-b border-sidebar-border px-4 py-4"><Logo /></div>
        <nav className="flex-1 space-y-0.5 p-2.5">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} data-testid={`link-nav-${n.href.slice(1) || "panel"}`}
              className={cn("group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive(n.href) ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground")}>
              <n.icon className={cn("h-4 w-4", isActive(n.href) && "text-sidebar-primary")} />
              <span className="flex-1">{n.label}</span>
              {n.href === "/sincronizacion" && (q?.length ?? 0) > 0 && <span className="rounded-sm bg-accent px-1.5 font-mono text-[10px] text-accent-foreground">{q?.length}</span>}
              {isActive(n.href) && <span className="h-4 w-[3px] rounded-full bg-sidebar-primary" />}
            </Link>
          ))}
        </nav>
        <div className="m-2.5 rounded-md border border-sidebar-border p-3">
          <div className="font-mono text-[9px] uppercase tracking-[0.2em] opacity-50">Sesión activa</div>
          <div className="mt-1 text-sm font-semibold" data-testid="text-active-user">{ROLE_PERSON[role]}</div>
          <div className="text-xs text-sidebar-primary">{ROLE_LABEL[role]}</div>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="flex h-14 items-center gap-2 px-3 md:px-6">
          <div className="md:hidden text-foreground"><Logo /></div>
          <div className="hidden md:block font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            Brigada móvil · Sierra centro-sur
          </div>
          <div className="ml-auto flex items-center gap-2">
            <RoleSwitcher />
            <ConnectivityControl compact />
          </div>
        </div>
        {!online && (
          <div data-testid="banner-offline" className="flex items-center gap-2 border-t border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-medium text-[hsl(22_70%_32%)] md:px-6">
            <CloudOff className="h-3.5 w-3.5" />
            Trabajando sin conexión. Los registros se guardan en este dispositivo y se enviarán al recuperar el enlace.
            <Link href="/sincronizacion" className="ml-auto font-semibold underline underline-offset-2">Ver cola ({q?.length ?? 0})</Link>
          </div>
        )}
      </header>

      <main className="px-3 pb-24 pt-4 md:px-6 md:pb-10">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-sidebar-border bg-sidebar pb-[env(safe-area-inset-bottom)] text-sidebar-foreground md:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} data-testid={`link-mnav-${n.href.slice(1) || "panel"}`}
            className={cn("flex flex-col items-center gap-0.5 py-2 text-[9.5px] font-medium", isActive(n.href) ? "text-sidebar-primary" : "opacity-60")}>
            <n.icon className="h-5 w-5" />
            <span className="truncate px-0.5">{n.label.split(" ")[0]}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
