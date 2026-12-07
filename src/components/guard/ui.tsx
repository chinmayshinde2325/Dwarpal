import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Ban, CheckCircle2, Clock, EyeOff, ShieldCheck, ThumbsUp, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOnce } from "@/lib/guard-store";
import type { Result } from "@/lib/guard-logic";
import { cn } from "@/lib/utils";

/** Button that ignores rapid repeat clicks. */
export function SafeButton({ onClick, ...p }: ComponentProps<typeof Button>) {
  const fn = useOnce((e: React.MouseEvent<HTMLButtonElement>) => onClick?.(e));
  return <Button {...p} onClick={(e) => void fn(e)} />;
}

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
        <ShieldCheck className="size-5" />
      </span>
      <span className="font-display text-lg font-bold tracking-tight">
        <span lang="hi">द्वार</span>
        <span lang="en">pal</span>
      </span>
    </div>
  );
}

export const RESULT_META: Record<Result, { label: string; icon: typeof Ban; cls: string }> = {
  allowed: { label: "Allowed", icon: CheckCircle2, cls: "bg-success/12 text-success ring-success/25" },
  masked: { label: "Masked", icon: EyeOff, cls: "bg-info/12 text-info ring-info/25" },
  approved: { label: "Approved", icon: ThumbsUp, cls: "bg-role/12 text-role ring-role/25" },
  pending: { label: "Pending", icon: Clock, cls: "bg-warning/15 text-warning ring-warning/30" },
  blocked: { label: "Blocked", icon: Ban, cls: "bg-destructive/12 text-destructive ring-destructive/25" },
  rejected: { label: "Rejected", icon: XCircle, cls: "bg-destructive/8 text-destructive/80 ring-destructive/20" },
};

export function ResultChip({ result }: { result: Result }) {
  const m = RESULT_META[result];
  const I = m.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset whitespace-nowrap", m.cls)}>
      <I className="size-3.5" /> {m.label}
    </span>
  );
}

export const riskColor = (r: number) => (r >= 70 ? "var(--destructive)" : r >= 40 ? "var(--warning)" : "var(--success)");

export function Ring({ value, size = 56, stroke = 6, color, children }: { value: number; size?: number; stroke?: number; color?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color ?? riskColor(value)} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 900);
      const v = Math.round(a + (value - a) * (1 - Math.pow(1 - p, 3)));
      setN(v);
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{n.toLocaleString()}</>;
}

export function LiveDot({ label = "Live" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-success/15 px-3 py-1 text-xs font-semibold text-success">
      <span className="size-2 rounded-full bg-success animate-live" /> {label}
    </span>
  );
}

export function timeAgo(t: number) {
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

export function PageTitle({ icon: I, title, sub, children }: { icon: typeof Ban; title: string; sub: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/12 text-primary"><I className="size-5" /></span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground">{sub}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
