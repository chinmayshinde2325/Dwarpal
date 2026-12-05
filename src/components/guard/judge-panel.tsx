import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, Gavel, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGuard, type JudgeStep } from "@/lib/guard-store";
import { cn } from "@/lib/utils";

const STEPS: { key: JudgeStep; label: string; to: string }[] = [
  { key: "login", label: "Log in as Admin", to: "/login/$role" },
  { key: "attack", label: "Run the Attack Test", to: "/attack-test" },
  { key: "masking", label: "Try the Masking Lab with your own text", to: "/masking-lab" },
  { key: "kill", label: "Press the Kill Switch", to: "/kill-switch" },
  { key: "integrity", label: "Check Log integrity", to: "/activity" },
];

export function JudgePanel() {
  const { judgeOpen, setJudgeOpen, judge, role, logout } = useGuard();
  const navigate = useNavigate();
  useEffect(() => {
    if (!judgeOpen) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && setJudgeOpen(false);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [judgeOpen, setJudgeOpen]);
  if (!judgeOpen) return null;
  const done = STEPS.filter((s) => judge[s.key]).length;
  return (
    <div role="dialog" aria-label="Judge Mode checklist" className="fixed bottom-4 right-4 left-4 z-[60] animate-rise rounded-2xl border bg-popover p-5 shadow-lift sm:left-auto sm:w-[380px]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2"><Gavel className="size-5 text-primary" /><h2 className="font-semibold">Judge Mode</h2></div>
        <Button size="icon" variant="ghost" aria-label="Close" onClick={() => setJudgeOpen(false)}><X className="size-4" /></Button>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary transition-all" style={{ width: `${(done / STEPS.length) * 100}%` }} />
      </div>
      <ol className="space-y-2">
        {STEPS.map((s, i) => (
          <li key={s.key} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-muted/60 p-2.5">
            <span className={cn("grid size-7 place-items-center rounded-full text-xs font-bold", judge[s.key] ? "bg-success text-primary-foreground" : "bg-background text-muted-foreground ring-1 ring-border")}>
              {judge[s.key] ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={cn("text-sm", judge[s.key] && "text-muted-foreground line-through")}>{s.label}</span>
            <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => {
              setJudgeOpen(false);
              if (s.key === "login") {
                if (role === "admin") void navigate({ to: "/dashboard" });
                else { logout(); void navigate({ to: "/login/$role", params: { role: "admin" } }); }
              } else void navigate({ to: s.to as "/dashboard" });
            }}>Take me there</Button>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-muted-foreground">{done} of {STEPS.length} done</p>
    </div>
  );
}
