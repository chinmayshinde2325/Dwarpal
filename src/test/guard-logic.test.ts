import { describe, expect, it } from "vitest";
import { appendEntry, checkLogin, countTotals, maskText, seedLogs, verifyChain } from "@/lib/guard-logic";

describe("guard logic", () => {
  it("total equals allowed+masked+approved+pending+blocked+rejected", () => {
    const t = countTotals(seedLogs(1_700_000_000_000));
    expect(t.total).toBe(t.allowed + t.masked + t.approved + t.pending + t.blocked + t.rejected);
    expect(t.total).toBe(60);
  });
  it("an account only works in its own portal", () => {
    expect(checkLogin("admin", "admin@aiguard.demo", "Admin@123")).toBe(true);
    expect(checkLogin("manager", "admin@aiguard.demo", "Admin@123")).toBe(false);
  });
  it("masks emails and cards", () => {
    const r = maskText("mail a@b.com card 4111 1111 1111 1111");
    expect(r.output).not.toContain("a@b.com");
    expect(r.output).not.toContain("4111");
  });
  it("detects tampering", () => {
    const logs = seedLogs(1_700_000_000_000);
    expect(verifyChain(logs)).toBe(-1);
    const bad = logs.map((l, i) => (i === 5 ? { ...l, risk: 1, reason: "edited" } : l));
    expect(verifyChain(bad)).toBe(5);
    expect(verifyChain(appendEntry(logs, { ...logs[0]!, id: "x" }))).toBe(-1);
  });
});
