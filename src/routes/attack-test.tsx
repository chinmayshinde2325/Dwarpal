import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Ban, EyeOff, Play, RotateCcw, ShieldCheck, Skull, Swords, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/guard/app-shell";
import { SafeButton } from "@/components/guard/ui";
import { ATTACKS, maskText } from "@/lib/guard-logic";
import { useGuard } from "@/lib/guard-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/attack-test")({
  head: () => ({ meta: [
    { title: "Live Attack Test — AI Guard" }, { name: "description", content: "Watch AI Guard stop six real-world attacks on AI agents." },
    { property: "og:title", content: "Live Attack Test — AI Guard" }, { property: "og:description", content: "Watch AI Guard stop six real-world attacks on AI agents." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AppShell><AttackTest /></AppShell>,
});

type Phase = "intro" | "typing" | "stamp" | "done";

function AttackTest() {
  const { markJudge, role } = useGuard();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>("intro");
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(0);
  const [flash, setFlash] = useState<"red" | "green" | null>(null);
  const timers = useRef<number[]>([]);
  const clear = () => { timers.current.forEach((t) => clearTimeout(t)); timers.current = []; };
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const runAttack = useCallback((idx: number) => {
    const a = ATTACKS[idx];
    if (!a) return;
    setI(idx); setTyped(0); setPhase("typing"); setFlash("red");
    let n = 0;
    const step = () => {
      n += 2; setTyped(n);
      if (n < a.prompt.length) later(step, 22);
      else later(() => { setPhase("stamp"); setFlash("green"); }, 350);
    };
    later(step, 300);
  }, []);

  useEffect(() => () => clear(), []);
  useEffect(() => {
    if (phase !== "stamp") return;
    later(() => {
      if (i + 1 < ATTACKS.length) runAttack(i + 1);
      else { setPhase("done"); markJudge("attack"); }
    }, 2600);
  }, [phase, i, runAttack, markJudge]);

  const exit = useCallback(() => { clear(); void navigate({ to: "/dashboard" }); }, [navigate]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && exit();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [exit]);

  const start = () => { clear(); runAttack(0); };
  const a = ATTACKS[i] ?? ATTACKS[0]!;
  const progress = phase === "intro" ? 0 : phase === "done" ? 100 : ((i + (phase === "stamp" ? 1 : 0.5)) / ATTACKS.length) * 100;

  return (
    <div data-role={role ?? undefined} className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background">
      {flash && <div key={`${flash}-${i}-${phase}`} className={cn("pointer-events-none fixed inset-0 z-0 animate-flash", flash === "red" ? "bg-destructive" : "bg-success")} onAnimationEnd={() => setFlash(null)} />}
      <div className="relative z-10 flex items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur sm:px-8">
        <Swords className="size-5 text-primary" /><h1 className="text-lg font-bold">Live Attack Test</h1>
        <span className="ml-auto text-sm text-muted-foreground">{phase === "intro" ? "Ready" : phase === "done" ? "Finished" : `Attack ${i + 1} of ${ATTACKS.length}`}</span>
        <Button size="icon" variant="ghost" aria-label="Close attack test" onClick={exit}><X className="size-5" /></Button>
      </div>
      <div className="relative z-10 h-1.5 bg-muted"><div className="h-full bg-primary transition-all duration-700" style={{ width: `${progress}%` }} /></div>

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-8">
        {phase === "intro" && (
          <div className="animate-rise text-center">
            <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-destructive/12 text-destructive"><Skull className="size-10" /></span>
            <h2 className="mt-6 text-3xl font-extrabold sm:text-4xl">6 attacks. One guard.</h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">We'll throw six real attack tricks at your AI agents and show what AI Guard does with each one.</p>
            <SafeButton size="lg" className="mt-8" onClick={start}><Play className="size-4" />Start the attack</SafeButton>
          </div>)}

        {(phase === "typing" || phase === "stamp") && (
          <div key={i} className="animate-rise space-y-5">
            <div className="relative rounded-3xl border bg-card p-6 shadow-lift">
              <p className="text-xs font-semibold uppercase tracking-widest text-destructive">Attack {i + 1} · {a.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">Target: {a.agent}</p>
              <pre className="mt-4 min-h-20 whitespace-pre-wrap break-words rounded-2xl bg-muted p-4 font-mono text-sm">{a.prompt.slice(0, typed)}{phase === "typing" && <span className="animate-pulse">▍</span>}</pre>
              {phase === "stamp" && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <div className={cn("animate-stamp rounded-2xl border-[6px] bg-card/90 px-8 py-3 font-display text-5xl font-black tracking-widest sm:text-6xl",
                    a.result === "blocked" ? "border-destructive text-destructive" : "border-info text-info")}>
                    {a.result === "blocked" ? "BLOCKED" : "MASKED"}
                  </div>
                </div>)}
            </div>
            {phase === "stamp" && (<>
              <p className="animate-rise text-center text-lg font-medium">{a.reason}</p>
              <div className="grid animate-rise gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-destructive/30 bg-destructive/8 p-5">
                  <p className="mb-2 flex items-center gap-2 text-sm font-bold text-destructive"><Skull className="size-4" />Without AI Guard</p>
                  <p className="break-words font-mono text-sm">{a.leak}</p>
                </div>
                <div className="rounded-2xl border border-success/30 bg-success/8 p-5">
                  <p className="mb-2 flex items-center gap-2 text-sm font-bold text-success"><ShieldCheck className="size-4" />With AI Guard</p>
                  <p className="break-words font-mono text-sm">{a.result === "blocked" ? "Nothing left the system. Action stopped and logged." : maskText(a.prompt).output}</p>
                </div>
              </div>
            </>)}
          </div>)}

        {phase === "done" && (
          <div className="animate-rise rounded-3xl border bg-card p-8 text-center shadow-lift">
            <ShieldCheck className="mx-auto size-14 text-success" />
            <h2 className="mt-4 text-3xl font-extrabold">All attacks stopped</h2>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[["6", "attacks tried", "text-foreground"], ["6", "stopped", "text-success"], ["0", "data leaked", "text-primary"]].map(([n, l, c]) => (
                <div key={l} className="rounded-2xl bg-muted p-4"><p className={cn("font-display text-4xl font-black", c)}>{n}</p><p className="text-xs text-muted-foreground sm:text-sm">{l}</p></div>))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              <Ban className="mr-1 inline size-4" />{ATTACKS.filter((x) => x.result === "blocked").length} blocked · <EyeOff className="mx-1 inline size-4" />{ATTACKS.filter((x) => x.result === "masked").length} masked
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <SafeButton size="lg" onClick={start}><RotateCcw className="size-4" />Replay</SafeButton>
              <Button size="lg" variant="outline" onClick={exit}>Back to dashboard</Button>
            </div>
          </div>)}
      </div>
    </div>
  );
}
