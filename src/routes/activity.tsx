import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Activity, Bug, Check, HelpCircle, RotateCcw, Search, ShieldAlert, ShieldCheck, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/guard/app-shell";
import { PageTitle, ResultChip, riskColor, SafeButton, RESULT_META } from "@/components/guard/ui";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { AGENTS, can, RESULTS, type LogEntry } from "@/lib/guard-logic";
import { useGuard } from "@/lib/guard-store";
import { cn } from "@/lib/utils";

type S = { result?: string; agent?: string; q?: string };

export const Route = createFileRoute("/activity")({
  validateSearch: (s: Record<string, unknown>): S => ({
    ...(typeof s["result"] === "string" ? { result: s["result"] } : {}),
    ...(typeof s["agent"] === "string" ? { agent: s["agent"] } : {}),
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
  }),
  head: () => ({ meta: [
    { title: "Activity Log — AI Guard" }, { name: "description", content: "Every AI agent action, with tamper-proof logging." },
    { property: "og:title", content: "Activity Log — AI Guard" }, { property: "og:description", content: "Every AI agent action, with tamper-proof logging." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AppShell><ActivityLog /></AppShell>,
});

function ActivityLog() {
  const { logs, integrity, verifyNow, tamper, restore, role, decide, resolved } = useGuard();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [sel, setSel] = useState<LogEntry | null>(null);
  const [tampered, setTampered] = useState(false);
  const q = (search.q ?? "").toLowerCase();

  const rows = useMemo(() => logs.filter((l) =>
    (!search.result || l.result === search.result) && (!search.agent || l.agent === search.agent) &&
    (!q || `${l.id} ${l.action} ${l.target} ${l.agent}`.toLowerCase().includes(q))).slice().reverse(), [logs, search.result, search.agent, q]);

  const set = (k: keyof S, v: string) => void navigate({ to: ".", search: (p) => { const n = { ...p }; if (v && v !== "all") n[k] = v; else delete n[k]; return n; }, replace: true });

  return (
    <>
      <PageTitle icon={Activity} title="Activity Log" sub="Every action your AI agents tried, and what AI Guard decided.">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset",
            integrity === "verified" ? "bg-success/12 text-success ring-success/25" : integrity === "broken" ? "bg-destructive/12 text-destructive ring-destructive/25" : "bg-muted text-muted-foreground ring-border")}>
            {integrity === "broken" ? <ShieldAlert className="size-4" /> : <ShieldCheck className="size-4" />}
            Log integrity: {integrity === "verified" ? "Verified" : integrity === "broken" ? "Tampering detected" : "Not checked"}
          </span>
          <SafeButton size="sm" onClick={() => { const ok = verifyNow(); if (ok) toast.success("Every log line matches its fingerprint."); else toast.error("A log line was changed after it was written."); }}>
            <Check className="size-4" />Verify now</SafeButton>
          {can(role, "tamperDemo") && (tampered
            ? <SafeButton size="sm" variant="outline" onClick={() => { restore(); setTampered(false); toast("Original log restored. Press Verify now."); }}><RotateCcw className="size-4" />Restore log</SafeButton>
            : <SafeButton size="sm" variant="outline" onClick={() => { tamper(); setTampered(true); toast.warning("An old line was secretly edited. Press Verify now."); }}><Bug className="size-4" />Simulate tampering</SafeButton>)}
        </div>
      </PageTitle>

      <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_180px_180px]">
        <div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input aria-label="Search log" placeholder="Search by ID, action or target" className="pl-9" defaultValue={search.q ?? ""} onChange={(e) => set("q", e.target.value)} /></div>
        <Select value={search.result ?? "all"} onValueChange={(v) => set("result", v)}>
          <SelectTrigger aria-label="Filter by result"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All results</SelectItem>{RESULTS.map((r) => <SelectItem key={r} value={r}>{RESULT_META[r].label}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={search.agent ?? "all"} onValueChange={(v) => set("agent", v)}>
          <SelectTrigger aria-label="Filter by agent"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All agents</SelectItem>{[...AGENTS.map((a) => a.name), "System"].map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <div className="max-h-[640px] overflow-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="sticky top-0 bg-muted/90 text-left text-xs uppercase tracking-wide text-muted-foreground backdrop-blur">
              <tr><th className="p-3">Time</th><th className="p-3">Agent</th><th className="p-3">Action</th><th className="p-3">Result</th><th className="p-3">Risk</th><th className="p-3">ID</th></tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.id} tabIndex={0} onClick={() => setSel(l)} onKeyDown={(e) => e.key === "Enter" && setSel(l)}
                  className="cursor-pointer border-t font-mono text-xs transition-colors hover:bg-accent/60 focus:bg-accent/60 focus:outline-hidden">
                  <td className="p-3 whitespace-nowrap text-muted-foreground">{new Date(l.time).toLocaleTimeString()}</td>
                  <td className="p-3 font-sans font-semibold">{l.agent}</td>
                  <td className="p-3 font-sans">{l.action} <span className="text-muted-foreground">→ {l.target}</span></td>
                  <td className="p-3"><ResultChip result={l.result} /></td>
                  <td className="p-3"><div className="flex items-center gap-2"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${l.risk}%`, background: riskColor(l.risk) }} /></div>{l.risk}</div></td>
                  <td className="p-3 text-muted-foreground">{l.id}</td>
                </tr>))}
              {!rows.length && <tr><td colSpan={6} className="p-10 text-center font-sans text-muted-foreground">No actions match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <Sheet open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md" data-role={role ?? undefined}>
          {sel && (<>
            <SheetHeader><SheetTitle>{sel.action}</SheetTitle><SheetDescription>{sel.agent} → {sel.target}</SheetDescription></SheetHeader>
            <div className="space-y-5 px-4 pb-6">
              <div className="flex items-center gap-3"><ResultChip result={sel.result} />{resolved.has(sel.id) && <span className="text-xs text-muted-foreground">decided</span>}<span className="text-sm text-muted-foreground">Risk {sel.risk}/100</span></div>
              <div className="rounded-2xl bg-primary/8 p-4">
                <h3 className="mb-1.5 flex items-center gap-2 text-sm font-semibold"><HelpCircle className="size-4 text-primary" />Why was this decision made?</h3>
                <p className="text-sm">{sel.reason}</p>
              </div>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Event ID</dt><dd className="font-mono">{sel.id}</dd>
                <dt className="text-muted-foreground">Time</dt><dd>{new Date(sel.time).toLocaleString()}</dd>
                <dt className="text-muted-foreground">Fingerprint</dt><dd className="break-all font-mono text-xs">{sel.hash}</dd>
              </dl>
              {sel.result === "pending" && can(role, "approve") && !resolved.has(sel.id) && (
                <div className="flex gap-2">
                  <SafeButton className="flex-1" onClick={() => { decide(sel.id, "approved"); toast.success("Approved"); setSel(null); }}><ThumbsUp className="size-4" />Approve</SafeButton>
                  <SafeButton variant="destructive" className="flex-1" onClick={() => { decide(sel.id, "rejected"); toast("Rejected"); setSel(null); }}><ThumbsDown className="size-4" />Reject</SafeButton>
                </div>)}
            </div>
          </>)}
        </SheetContent>
      </Sheet>
    </>
  );
}
