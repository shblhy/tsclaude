import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PermissionDecisionExplainer } from "./permission_decision_explainer.js";

describe("PermissionDecisionExplainer", () => {
  it("explains ALLOW with allow rule match", () => {
    const e = new PermissionDecisionExplainer();
    const text = e.explain({ decision: "ALLOW", tool: "Read", rule: "Read", mode: "default" });
    assert.ok(text.toLowerCase().includes("allow"));
  });

  it("explains DENY with deny rule match", () => {
    const e = new PermissionDecisionExplainer();
    const text = e.explain({ decision: "DENY", tool: "Bash", rule: "Bash(rm:*)", mode: "default" });
    assert.ok(text.toLowerCase().includes("deny") || text.toLowerCase().includes("denied"));
  });

  it("explains DENY in plan mode", () => {
    const e = new PermissionDecisionExplainer();
    const text = e.explain({ decision: "DENY", tool: "Bash", mode: "plan" });
    assert.ok(text.toLowerCase().includes("plan"));
  });

  it("explains ALLOW in bypassPermissions mode", () => {
    const e = new PermissionDecisionExplainer();
    const text = e.explain({ decision: "ALLOW", tool: "Bash", mode: "bypassPermissions" });
    assert.ok(text.toLowerCase().includes("bypass") || text.toLowerCase().includes("all"));
  });

  it("includes tool name in explanation", () => {
    const e = new PermissionDecisionExplainer();
    const text = e.explain({ decision: "ALLOW", tool: "WebFetch", mode: "default", rule: "WebFetch" });
    assert.ok(text.includes("WebFetch"));
  });

  it("includes rule in explanation when provided", () => {
    const e = new PermissionDecisionExplainer();
    const text = e.explain({ decision: "DENY", tool: "Bash", rule: "Bash(rm:*)", mode: "default" });
    assert.ok(text.includes("Bash(rm:*)"));
  });

  it("shortExplain returns one-line summary", () => {
    const e = new PermissionDecisionExplainer();
    const text = e.shortExplain({ decision: "ALLOW", tool: "Read", mode: "default" });
    assert.ok(!text.includes("\n"));
  });

  it("explains user-approved decision", () => {
    const e = new PermissionDecisionExplainer();
    const text = e.explain({ decision: "ALLOW", tool: "Bash", mode: "default", source: "user" });
    assert.ok(text.toLowerCase().includes("user") || text.toLowerCase().includes("approv"));
  });

  it("explains auto mode decision", () => {
    const e = new PermissionDecisionExplainer();
    const text = e.explain({ decision: "ALLOW", tool: "Bash", mode: "auto" });
    assert.ok(text.toLowerCase().includes("auto") || text.toLowerCase().includes("classif"));
  });

  it("toMarkdown wraps explanation in a block", () => {
    const e = new PermissionDecisionExplainer();
    const md = e.toMarkdown({ decision: "DENY", tool: "Bash", mode: "plan" });
    assert.ok(md.startsWith("**") || md.startsWith("-") || md.includes("DENY") || md.includes("deny"));
  });
});
