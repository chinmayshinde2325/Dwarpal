import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, Bot, Pause, Play, Radio, Square, Swords } from "lucide-react";
import { AppShell } from "@/components/guard/app-shell";
import { CountUp, LiveDot, Logo, RESULT_META, ResultChip, Ring, SafeButton, timeAgo } from "@/components/guard/ui";
import { can, countTotals, RESULTS } from "@/lib/guard-logic";
import { useGuard } from "@/lib/guard-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Dashboard — AI Guard" }, { name: "description", content: "Live security health of your AI agents." },
    { property: "og:title", content: "Dashboard — AI Guard" }, { property: "og:description", content: "Live security health of your AI agents." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AppShell><Dashboard /></AppShell>,
});

function Dashboard() {
  const { agents, logs, role, setAgentStatus, killed, integrity } = useGuard();
  const totals = countTotals(logs);
  const stopped = totals.blocked + totals.masked + totals.rejected;
  const highRiskOpen = logs.filter((l) => l.result === "pending" && l.risk > 60).length;
  const health = Math.max(0, Math.min(100, Math.round(70 + (stopped / Math.max(1, totals.total)) * 40 - highRiskOpen * 2 - (integrity === "broken" ? 30 : 0))));

  const hourly = useMemo(() => {
    const buckets = new Map<number, number>();
    const latest = logs[logs.length - 1]?.time ?? 0;
    for (let h = 23; h >= 0; h--) buckets.set(h, 0);
    for (const l of logs) {
      const h = Math.floor((latest - l.time) / 3_600_000);
      if (h >= 0 && h < 24) buckets.set(h, (buckets.get(h) ?? 0) + 1);
    }
    return [...buckets.entries()].map(([h, n]) => ({ label: h === 0 ? "now" : `-${h}h`, actions: n }));
  }, [logs]);

  const alerts = logs.filter((l) => l.result === "blocked" || l.result === "rejected" || (l.result === "pending" && l.risk > 60)).slice(-5).reverse();
  const feed = logs.slice(-5).reverse();

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-hero p-6 text-primary-foreground shadow-lift sm:p-8">
        <div className="absolute -right-20 -top-20 size-72 rounded-full bg-primary-foreground/5" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3"><Logo className="[&>span:first-child]:bg-primary-foreground/15" /><LiveDot /></div>
            <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">Let AI work. Stay in control.</h1>
            <p className="mt-2 max-w-lg opacity-85">{killed ? "The kill switch is on. Every agent is stopped." : `${agents.filter((a) => a.status === "active").length} agents working under watch right now.`}</p>
            <Link to="/attack-test" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary-foreground px-4 py-2.5 text-sm font-semibold text-foreground shadow-soft transition-transform hover:-translate-y-0.5">
              <Swords className="size-4" /> Run Live Attack Test
            </Link>
          </div>
          <div className="flex flex-col items-center">
            <Ring value={health} size={150} stroke={12} color="var(--success)">
              <div className="text-center"><div className="font-display text-4xl font-extrabold"><CountUp value={health} /></div><div className="text-xs opacity-80">out of 100</div></div>
            </Ring>
            <p className="mt-2 text-sm font-semibold">Security Health</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><Bot className="size-5 text-primary" /> AI agents</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {agents.map((a) => (
            <div key={a.name} className="flex flex-col rounded-2xl border bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate font-semibold">{a.name}</h3>
                  <p className="text-xs text-muted-foreground">{a.job}</p>
                </div>
                <Ring value={a.risk} size={46} stroke={5}><span className="text-[11px] font-bold">{a.risk}</span></Ring>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-semibold",
                  a.status === "active" ? "bg-success/12 text-success" : a.status === "paused" ? "bg-warning/15 text-warning" : "bg-destructive/12 text-destructive")}>
                  <span className={cn("size-1.5 rounded-full bg-current", a.status === "active" && "animate-live")} />{a.status[0]?.toUpperCase()}{a.status.slice(1)}
                </span>
                <span className="text-muted-foreground">{timeAgo(a.lastActivity)}</span>
              </div>
              {(can(role, "pauseAgent") || can(role, "stopAgent")) && !killed && (
                <div className="mt-4 grid grid-cols-2 gap-1.5 [&>button]:px-2">
                  {can(role, "pauseAgent") && (a.status === "active"
                    ? <SafeButton size="sm" variant="outline" className="w-full" onClick={() => setAgentStatus(a.name, "paused")}><Pause className="size-3.5" />Pause</SafeButton>
                    : <SafeButton size="sm" variant="outline" className="w-full" onClick={() => setAgentStatus(a.name, "active")}><Play className="size-3.5" />Resume</SafeButton>)}
                  {can(role, "stopAgent") && a.status !== "stopped" && (
                    <SafeButton size="sm" variant="destructive" className="w-full" onClick={() => setAgentStatus(a.name, "stopped")}><Square className="size-3.5" />Stop</SafeButton>)}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        <div className="col-span-2 rounded-2xl bg-primary p-4 text-primary-foreground shadow-soft sm:col-span-4 lg:col-span-1">
          <p className="text-xs font-medium opacity-85">Total actions</p>
          <p className="font-display text-3xl font-extrabold"><CountUp value={totals.total} /></p>
          <p className="text-[11px] opacity-75">= sum of the six results</p>
        </div>
        {RESULTS.map((r) => { const M = RESULT_META[r]; return (
          <Link key={r} to="/activity" search={{ result: r }} className="rounded-2xl border bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift">
            <span className={cn("inline-grid size-8 place-items-center rounded-lg ring-1 ring-inset", M.cls)}><M.icon className="size-4" /></span>
            <p className="mt-2 text-xs text-muted-foreground">{M.label}</p>
            <p className="font-display text-2xl font-bold"><CountUp value={totals[r]} /></p>
          </Link>); })}
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-soft">
        <h2 className="mb-4 font-bold">Actions per hour</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hourly} margin={{ left: -20, right: 8 }}>
              <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--role)" stopOpacity={0.35} /><stop offset="1" stopColor="var(--role)" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} interval={3} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
              <Area type="monotone" dataKey="actions" stroke="var(--role)" strokeWidth={2.5} fill="url(#g)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 shadow-soft">
          <h2 className="mb-4 flex items-center gap-2 font-bold"><AlertTriangle className="size-4 text-destructive" /> Recent alerts</h2>
          <ul className="space-y-2">
            {alerts.map((l) => (
              <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-muted/50 p-3">
                <div className="min-w-0"><p className="truncate text-sm font-medium">{l.agent} · {l.action}</p><p className="truncate text-xs text-muted-foreground">{l.reason}</p></div>
                <ResultChip result={l.result} />
              </li>))}
          </ul>
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-soft">
          <h2 className="mb-4 flex items-center gap-2 font-bold"><Radio className="size-4 text-success" /> Live feed <span className="text-xs font-normal text-muted-foreground">last 5 actions</span></h2>
          <ul className="space-y-2">
            {feed.map((l) => (
              <li key={l.id} className="grid animate-rise grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3">
                <div className="min-w-0"><p className="truncate text-sm font-medium">{l.agent} — {l.action} <span className="text-muted-foreground">→ {l.target}</span></p><p className="text-xs text-muted-foreground">{timeAgo(l.time)} · {l.id}</p></div>
                <ResultChip result={l.result} />
              </li>))}
          </ul>
        </div>
      </section>
    </div>
  );
}
