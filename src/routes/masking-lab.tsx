import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Eraser, ScanEye, Sparkles } from "lucide-react";
import { AppShell } from "@/components/guard/app-shell";
import { PageTitle, SafeButton } from "@/components/guard/ui";
import { Textarea } from "@/components/ui/textarea";
import { maskText } from "@/lib/guard-logic";
import { useGuard } from "@/lib/guard-store";

export const Route = createFileRoute("/masking-lab")({
  head: () => ({ meta: [
    { title: "Masking Lab — AI Guard" }, { name: "description", content: "Paste any text and see personal data hidden before an AI agent can share it." },
    { property: "og:title", content: "Masking Lab — AI Guard" }, { property: "og:description", content: "See personal data hidden in real time." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AppShell><MaskingLab /></AppShell>,
});

const SAMPLE = "Hi, I'm Priya. Reach me at priya.k@gmail.com or +91 98201 44556. Card 4111 1111 1111 1111, password: hunter2, key sk_live_9f8a7b6c5d4e.";

function MaskingLab() {
  const { markJudge } = useGuard();
  const [text, setText] = useState("");
  const [res, setRes] = useState<ReturnType<typeof maskText> | null>(null);
  const run = () => { const r = maskText(text); setRes(r); if (text.trim()) markJudge("masking"); };

  return (
    <>
      <PageTitle icon={ScanEye} title="Masking Lab" sub="Type or paste your own text. AI Guard hides personal details before an agent can share them." />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 shadow-soft">
          <label htmlFor="mask-in" className="text-sm font-semibold">Your text</label>
          <Textarea id="mask-in" rows={9} className="mt-2 font-mono text-sm" placeholder="Paste text with emails, phone numbers, card numbers…" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-2">
            <SafeButton onClick={run} disabled={!text.trim()}><Sparkles className="size-4" />Mask it</SafeButton>
            <SafeButton variant="outline" onClick={() => setText(SAMPLE)}>Use example</SafeButton>
            <SafeButton variant="ghost" onClick={() => { setText(""); setRes(null); }}><Eraser className="size-4" />Clear</SafeButton>
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-soft">
          <p className="text-sm font-semibold">What the agent is allowed to send</p>
          <pre className="mt-2 min-h-[210px] whitespace-pre-wrap break-words rounded-xl bg-muted p-4 font-mono text-sm">{res ? res.output : "Masked text appears here."}</pre>
          {res && (
            <div className="mt-3 flex flex-wrap gap-2">
              {res.found.length ? res.found.map((f) => (
                <span key={f.label} className="rounded-full bg-info/12 px-2.5 py-1 text-xs font-semibold text-info">{f.count} × {f.label}</span>
              )) : <span className="text-sm text-muted-foreground">Nothing sensitive found.</span>}
            </div>)}
        </div>
      </div>
    </>
  );
}
