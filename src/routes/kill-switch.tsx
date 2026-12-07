import { createFileRoute } from "@tanstack/react-router";
import { Lock, Power, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/guard/app-shell";
import { PageTitle, SafeButton } from "@/components/guard/ui";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { can } from "@/lib/guard-logic";
import { useGuard } from "@/lib/guard-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/kill-switch")({
  head: () => ({ meta: [
    { title: "Kill Switch — AI Guard" }, { name: "description", content: "Stop every AI agent at once." },
    { property: "og:title", content: "Kill Switch — AI Guard" }, { property: "og:description", content: "Stop every AI agent at once." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AppShell><KillSwitch /></AppShell>,
});

function KillSwitch() {
  const { killed, setKilled, role, agents } = useGuard();
  const allowed = can(role, "killSwitch");
  return (
    <>
      <PageTitle icon={Power} title="Kill Switch" sub="One press stops every AI agent instantly." />
      <div className="mx-auto max-w-xl rounded-3xl border bg-card p-8 text-center shadow-lift">
        <div className={cn("mx-auto grid size-44 place-items-center rounded-full transition-all", killed ? "bg-destructive/15" : "bg-muted")}>
          {allowed && !killed ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button aria-label="Press the kill switch" className="grid size-32 place-items-center rounded-full bg-destructive text-destructive-foreground shadow-lift transition-transform hover:scale-105 active:scale-95">
                  <Power className="size-14" />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader><AlertDialogTitle>Stop every AI agent?</AlertDialogTitle>
                  <AlertDialogDescription>All {agents.length} agents stop right away. You can turn them back on afterwards.</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { setKilled(true); toast.error("Kill switch on. All agents stopped."); }}>Stop all agents</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            <span className={cn("grid size-32 place-items-center rounded-full", killed ? "bg-destructive text-destructive-foreground" : "bg-secondary text-muted-foreground")}>
              {allowed || killed ? <Power className="size-14" /> : <Lock className="size-12" />}
            </span>)}
        </div>
        <h2 className="mt-6 text-2xl font-bold">{killed ? "All agents are stopped" : "Agents are running"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{allowed ? (killed ? "Nothing can act until you release the switch." : "Press the red button to stop everything.") : "Only an Admin can use the kill switch."}</p>
        {allowed && killed && <SafeButton className="mt-6" variant="outline" onClick={() => { setKilled(false); toast.success("Agents are running again."); }}><RotateCcw className="size-4" />Release and restart agents</SafeButton>}
      </div>
    </>
  );
}
