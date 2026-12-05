import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardCheck, ShieldCheck, Users } from "lucide-react";
import { Logo } from "@/components/guard/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI Guard — Choose your portal" },
      { name: "description", content: "Sign in to the Admin, Manager or Auditor portal of AI Guard." },
      { property: "og:title", content: "AI Guard — Choose your portal" },
      { property: "og:description", content: "Let AI work. Stay in control." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Portals,
});

const PORTALS = [
  { role: "admin", title: "Admin Portal", desc: "Full control of AI agents", icon: ShieldCheck },
  { role: "manager", title: "Manager Portal", desc: "Review and approve AI actions", icon: Users },
  { role: "auditor", title: "Auditor Portal", desc: "Read-only audit access", icon: ClipboardCheck },
] as const;

function Portals() {
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-hero px-4 pb-32 pt-8 text-primary-foreground">
        <div className="mx-auto max-w-5xl">
          <Logo className="[&>span:first-child]:bg-primary-foreground/15" />
          <p className="mt-14 text-sm font-semibold uppercase tracking-widest opacity-80">AI Agent Access Control</p>
          <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">Let AI work. Stay in control.</h1>
          <p className="mt-4 max-w-xl opacity-85">Choose your role portal to sign in. Each account only works in its own portal.</p>
        </div>
      </div>
      <div className="mx-auto -mt-20 grid max-w-5xl gap-5 px-4 pb-16 md:grid-cols-3">
        {PORTALS.map((p) => (
          <Link key={p.role} to="/login/$role" params={{ role: p.role }} data-role={p.role}
            className="group rounded-3xl border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground"><p.icon className="size-6" /></span>
            <h2 className="mt-5 text-xl font-bold">{p.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              Open {p.title.split(" ")[0]} Login <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
        <p className="text-center text-xs text-muted-foreground md:col-span-3">Demo accounts only: no real data is used</p>
      </div>
    </div>
  );
}
