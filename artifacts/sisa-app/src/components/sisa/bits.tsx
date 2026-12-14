import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { CONDITION_CODE, REVIEW_LABEL, SEVERITY_LABEL, SEV_CLASS, SEV_DOT } from "@/lib/clinical";
import type { ReviewStatus, TestCondition, TestSeverity } from "@/types/sisa";

export function SeverityBadge({ s, className }: { s: TestSeverity; className?: string }) {
  return (
    <span data-testid={`status-severity-${s}`} className={cn("inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide", SEV_CLASS[s], className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", SEV_DOT[s], s === "critico" && "pulse-dot")} />
      {SEVERITY_LABEL[s]}
    </span>
  );
}

export function ReviewBadge({ s }: { s: ReviewStatus }) {
  const c = s === "validado" ? "text-primary border-primary/30" : s === "en_revision" ? "text-accent border-accent/40" : "text-muted-foreground border-border";
  return <span className={cn("inline-flex rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider", c)}>{REVIEW_LABEL[s]}</span>;
}

export function CondChip({ c }: { c: TestCondition }) {
  return <span className="inline-flex h-6 w-9 items-center justify-center rounded-sm bg-sidebar font-mono text-[10px] font-semibold text-sidebar-primary">{CONDITION_CODE[c]}</span>;
}

export function SyncDot({ pending }: { pending: boolean }) {
  return pending ? (
    <span title="Pendiente de sincronizar" className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-accent"><span className="h-1.5 w-1.5 rounded-full bg-accent pulse-dot" />cola</span>
  ) : null;
}

export function Panel({ title, icon: Icon, action, children, className, bodyClass }: { title: string; icon?: LucideIcon; action?: ReactNode; children: ReactNode; className?: string; bodyClass?: string }) {
  return (
    <section className={cn("rise rounded-md border border-card-border bg-card shadow-[0_1px_0_hsl(var(--border))]", className)}>
      <header className="flex items-center justify-between gap-2 border-b border-border/70 px-3.5 py-2.5">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-wide text-foreground/80">
          {Icon && <Icon className="h-3.5 w-3.5 text-primary" />}
          {title}
        </h2>
        {action}
      </header>
      <div className={cn("p-3.5", bodyClass)}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, sub, tone = "default", icon: Icon, testId }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "default" | "crit" | "warn" | "ok"; icon?: LucideIcon; testId?: string }) {
  const bar = { default: "bg-sidebar", crit: "bg-destructive", warn: "bg-[hsl(42_88%_48%)]", ok: "bg-primary" }[tone];
  return (
    <div data-testid={testId} className="rise relative overflow-hidden rounded-md border border-card-border bg-card px-3.5 py-3">
      <span className={cn("absolute left-0 top-0 h-full w-[3px]", bar)} />
      <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
        {Icon && <Icon className="h-3.5 w-3.5" />}
      </div>
      <div className="mt-1 font-display text-[28px] font-bold leading-none tnum">{value}</div>
      {sub && <div className="mt-1.5 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">{eyebrow}</div>
        <h1 className="font-display text-2xl font-bold md:text-[28px]">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="topo flex flex-col items-center justify-center rounded-md border border-dashed border-border px-6 py-10 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-md bg-sidebar text-sidebar-primary"><Icon className="h-5 w-5" /></div>
      <div className="font-display font-semibold">{title}</div>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">{text}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function Sk({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-sm bg-muted", className)} />;
}

export function Btn({ children, variant = "primary", className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" | "danger" | "accent" }) {
  const v = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    accent: "bg-accent text-accent-foreground hover:bg-accent/90",
    danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    outline: "border border-input bg-card hover:bg-secondary",
    ghost: "hover:bg-secondary",
  }[variant];
  return (
    <button {...rest} className={cn("inline-flex h-9 items-center justify-center gap-2 rounded-md px-3.5 text-sm font-semibold transition-[transform,background-color] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50", v, className)}>
      {children}
    </button>
  );
}

export const inputCls = "h-9 w-full rounded-md border border-input bg-card px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/20";
export const labelCls = "mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground";
