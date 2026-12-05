import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Activity, Gavel, LayoutDashboard, LogOut, Menu, Moon, Power, ScanEye, Sun, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useGuard } from "@/lib/guard-store";
import { DEMO_ACCOUNTS, type Role } from "@/lib/guard-logic";
import { JudgePanel } from "./judge-panel";
import { Logo } from "./ui";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/attack-test", label: "Live Attack Test", icon: Swords },
  { to: "/activity", label: "Activity Log", icon: Activity },
  { to: "/masking-lab", label: "Masking Lab", icon: ScanEye },
  { to: "/kill-switch", label: "Kill Switch", icon: Power },
] as const;

export const ROLE_LABEL: Record<Role, string> = { admin: "Admin", manager: "Manager", auditor: "Auditor" };

function NavList({ onNav }: { onNav?: () => void }) {
  const { killed } = useGuard();
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((n) => (
        <Link key={n.to} to={n.to} onClick={onNav}
          className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-sidebar-accent hover:text-foreground"
          activeProps={{ className: "bg-primary/10 !text-primary" }}>
          <n.icon className="size-4.5 transition-transform group-hover:scale-110" />
          <span className="flex-1">{n.label}</span>
          {n.to === "/kill-switch" && killed && <span className="size-2 rounded-full bg-destructive" />}
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { hydrated, role, logout, toggleDark, dark, setJudgeOpen, judgeOpen, killed } = useGuard();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !role) void navigate({ to: "/" });
  }, [hydrated, role, navigate]);

  if (!hydrated || !role) {
    return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Checking your session…</div>;
  }

  return (
    <div data-role={role} className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r bg-sidebar p-4 lg:flex">
        <Logo className="mb-8 px-2 pt-1" />
        <NavList />
        <div className="mt-auto rounded-2xl bg-muted/70 p-3 text-xs text-muted-foreground">
          Signed in as<br /><span className="font-semibold text-foreground">{DEMO_ACCOUNTS[role].name}</span>
        </div>
      </aside>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 p-4" data-role={role}>
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Logo className="mb-8 px-2 pt-1" />
          <NavList onNav={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur-md sm:px-6">
          <Button size="icon" variant="ghost" className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="size-5" /></Button>
          <Logo className="lg:hidden [&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
          {killed && <span className="hidden rounded-full bg-destructive/15 px-2.5 py-1 text-xs font-semibold text-destructive sm:inline">All agents stopped</span>}
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-soft">
              <span className="size-1.5 rounded-full bg-primary-foreground" />{ROLE_LABEL[role]}
            </span>
            <Button size="sm" variant={judgeOpen ? "default" : "outline"} onClick={() => setJudgeOpen(!judgeOpen)} className="gap-1.5">
              <Gavel className="size-4" /><span className="hidden sm:inline">Judge Mode</span>
            </Button>
            <Button size="icon" variant="ghost" aria-label="Toggle dark mode" onClick={toggleDark}>{dark ? <Sun className="size-4" /> : <Moon className="size-4" />}</Button>
            <Button size="icon" variant="ghost" aria-label="Sign out" onClick={() => { logout(); void navigate({ to: "/" }); }}><LogOut className="size-4" /></Button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
      <JudgePanel />
    </div>
  );
}
