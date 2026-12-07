import { useState } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo, SafeButton } from "@/components/guard/ui";
import { ROLE_LABEL } from "@/components/guard/app-shell";
import { checkLogin, DEMO_ACCOUNTS, type Role } from "@/lib/guard-logic";
import { useGuard } from "@/lib/guard-store";

export const Route = createFileRoute("/login/$role")({
  loader: ({ params }) => {
    if (!["admin", "manager", "auditor"].includes(params.role)) throw notFound();
    return { role: params.role as Role };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${ROLE_LABEL[loaderData.role]} login — Dwarpal` : "Login — Dwarpal";
    return { meta: [
      { title: t }, { name: "description", content: "Sign in to Dwarpal." },
      { property: "og:title", content: t }, { property: "og:description", content: "Sign in to Dwarpal." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ] };
  },
  component: LoginPage,
});

function LoginPage() {
  const { role } = Route.useLoaderData();
  const { login } = useGuard();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const acc = DEMO_ACCOUNTS[role];

  const submit = () => {
    if (!checkLogin(role, email, password)) {
      setError(`That email and password don't match the ${ROLE_LABEL[role]} portal.`);
      return;
    }
    login(role);
    void navigate({ to: "/dashboard" });
  };

  return (
    <div data-role={role} className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All portals</Link>
        <form className="rounded-3xl border bg-card p-7 shadow-lift" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <Logo />
          <h1 className="mt-6 text-2xl font-bold">{ROLE_LABEL[role]} login</h1>
          <p className="text-sm text-muted-foreground">Use the demo account for this portal.</p>
          <div className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative"><Mail className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                <Input id="email" type="email" autoComplete="username" className="pl-9" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative"><Lock className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                <Input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" className="pl-9 pr-10" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}
                  className="absolute right-2.5 top-2.5 text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setShowPassword((v) => !v)}>
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button></div>
            </div>
            {error && <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
            <SafeButton type="submit" className="w-full" size="lg">Sign in</SafeButton>
            <button type="button" className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed p-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted"
              onClick={() => { setEmail(acc.email); setPassword(acc.password); setError(""); }}>
              <KeyRound className="size-3.5" /> Fill demo account: {acc.email}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
