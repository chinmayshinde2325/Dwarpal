import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ACTION_TEMPLATES, AGENTS, appendEntry, seedLogs, verifyChain,
  type AgentStatus, type LogEntry, type Result, type Role,
} from "./guard-logic";

export type JudgeStep = "login" | "attack" | "masking" | "kill" | "integrity";
export interface AgentState { name: string; job: string; risk: number; status: AgentStatus; lastActivity: number }
type Integrity = "verified" | "broken" | "unchecked";

interface GuardCtx {
  hydrated: boolean;
  role: Role | null;
  login: (r: Role) => void;
  logout: () => void;
  agents: AgentState[];
  setAgentStatus: (name: string, s: AgentStatus) => void;
  killed: boolean;
  setKilled: (k: boolean) => void;
  logs: LogEntry[];
  decide: (id: string, r: Result) => void;
  resolved: Set<string>;
  integrity: Integrity;
  verifyNow: () => boolean;
  tamper: () => void;
  restore: () => void;
  judge: Record<JudgeStep, boolean>;
  markJudge: (s: JudgeStep) => void;
  judgeOpen: boolean;
  setJudgeOpen: (o: boolean) => void;
  dark: boolean;
  toggleDark: () => void;
}

const Ctx = createContext<GuardCtx | null>(null);
const EMPTY_JUDGE: Record<JudgeStep, boolean> = { login: false, attack: false, masking: false, kill: false, integrity: false };
const BASE = 1_765_000_000_000;

export function GuardProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [agents, setAgents] = useState<AgentState[]>(() =>
    AGENTS.map((a, i) => ({ ...a, status: (a.name === "RogueBot" ? "paused" : "active") as AgentStatus, lastActivity: BASE - i * 90_000 })),
  );
  const [killed, setKilledState] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>(() => seedLogs(BASE));
  const backup = useRef<LogEntry[] | null>(null);
  const [integrity, setIntegrity] = useState<Integrity>("verified");
  const [judge, setJudge] = useState(EMPTY_JUDGE);
  const [judgeOpen, setJudgeOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const counter = useRef(2000);
  const [resolved, setResolved] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const r = sessionStorage.getItem("aig-role") as Role | null;
    if (r === "admin" || r === "manager" || r === "auditor") setRole(r);
    try { setJudge({ ...EMPTY_JUDGE, ...JSON.parse(localStorage.getItem("aig-judge") ?? "{}") }); } catch { /* ignore */ }
    const d = localStorage.getItem("aig-dark") === "1";
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
    const now = Date.now();
    setLogs(seedLogs(now));
    setAgents((as) => as.map((a, i) => ({ ...a, lastActivity: now - (i + 1) * 70_000 })));
    setHydrated(true);
  }, []);

  useEffect(() => { if (hydrated) localStorage.setItem("aig-judge", JSON.stringify(judge)); }, [judge, hydrated]);

  const markJudge = useCallback((s: JudgeStep) => setJudge((j) => (j[s] ? j : { ...j, [s]: true })), []);

  const login = useCallback((r: Role) => {
    sessionStorage.setItem("aig-role", r);
    setRole(r);
    if (r === "admin") markJudge("login");
  }, [markJudge]);
  const logout = useCallback(() => { sessionStorage.removeItem("aig-role"); setRole(null); }, []);

  const pushLog = useCallback((e: Omit<LogEntry, "hash" | "id" | "time">) => {
    counter.current += 1;
    const id = `EVT-${counter.current}`;
    setLogs((l) => appendEntry(l, { ...e, id, time: Date.now() }));
  }, []);

  // Live feed: active agents keep working
  useEffect(() => {
    if (!hydrated || killed) return;
    const t = setInterval(() => {
      setAgents((as) => {
        const active = as.filter((a) => a.status === "active");
        const pickA = active[Math.floor(Math.random() * active.length)];
        if (!pickA) return as;
        const opts = ACTION_TEMPLATES.filter((x) => x.agent === pickA.name);
        const tpl = opts[Math.floor(Math.random() * opts.length)];
        if (tpl) pushLog(tpl);
        return as.map((a) => (a.name === pickA.name ? { ...a, lastActivity: Date.now() } : a));
      });
    }, 5000);
    return () => clearInterval(t);
  }, [hydrated, killed, pushLog]);

  const setAgentStatus = useCallback((name: string, s: AgentStatus) => {
    setAgents((as) => as.map((a) => (a.name === name ? { ...a, status: s, lastActivity: Date.now() } : a)));
    pushLog({ agent: name, action: s === "active" ? "Resumed by human" : s === "paused" ? "Paused by human" : "Stopped by human", target: "agent control", result: "allowed", risk: 5, reason: "A signed-in person with permission changed this agent's status." });
  }, [pushLog]);

  const setKilled = useCallback((k: boolean) => {
    setKilledState(k);
    setAgents((as) => as.map((a) => ({ ...a, status: k ? "stopped" : a.name === "RogueBot" ? "paused" : "active" })));
    pushLog({ agent: "System", action: k ? "KILL SWITCH ON" : "Kill switch released", target: "all agents", result: k ? "blocked" : "allowed", risk: k ? 0 : 5, reason: k ? "An admin stopped every AI agent at once." : "An admin let the agents run again." });
    if (k) markJudge("kill");
  }, [pushLog, markJudge]);

  const decide = useCallback((id: string, r: Result) => {
    setResolved((s) => new Set(s).add(id));
    // A decision is recorded as a new log line so the chain stays intact.
    setLogs((l) => {
      const e = l.find((x) => x.id === id);
      if (!e) return l;
      counter.current += 1;
      return appendEntry(l, { ...e, id: `EVT-${counter.current}`, time: Date.now(), result: r, reason: `Human ${r} pending action ${id}: ${e.action}.` });
    });
  }, []);

  const verifyNow = useCallback(() => {
    const ok = verifyChain(logs) === -1;
    setIntegrity(ok ? "verified" : "broken");
    if (ok) markJudge("integrity");
    return ok;
  }, [logs, markJudge]);

  const tamper = useCallback(() => {
    setLogs((l) => {
      backup.current = l;
      const i = Math.max(0, l.length - 8);
      return l.map((e, idx) => (idx === i ? { ...e, result: "allowed" as const, risk: 1, reason: "(edited by an intruder)" } : e));
    });
    setIntegrity("unchecked");
  }, []);
  const restore = useCallback(() => {
    if (backup.current) setLogs(backup.current);
    backup.current = null;
    setIntegrity("unchecked");
  }, []);

  const toggleDark = useCallback(() => {
    setDark((d) => {
      const n = !d;
      document.documentElement.classList.toggle("dark", n);
      localStorage.setItem("aig-dark", n ? "1" : "0");
      return n;
    });
  }, []);

  const value = useMemo<GuardCtx>(() => ({
    hydrated, role, login, logout, agents, setAgentStatus, killed, setKilled, logs, decide, resolved,
    integrity, verifyNow, tamper, restore, judge, markJudge, judgeOpen, setJudgeOpen, dark, toggleDark,
  }), [hydrated, role, login, logout, agents, setAgentStatus, killed, setKilled, logs, decide, resolved, integrity, verifyNow, tamper, restore, judge, markJudge, judgeOpen, dark, toggleDark]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGuard() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useGuard outside GuardProvider");
  return c;
}

/** Wraps a handler so rapid double clicks run it once. */
export function useOnce<A extends unknown[]>(fn: (...a: A) => unknown, ms = 800) {
  const busy = useRef(false);
  return useCallback(async (...a: A) => {
    if (busy.current) return;
    busy.current = true;
    try { await fn(...a); } finally { setTimeout(() => { busy.current = false; }, ms); }
  }, [fn, ms]);
}
