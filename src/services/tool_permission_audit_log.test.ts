import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ToolPermissionAuditLog } from "./tool_permission_audit_log.js";

describe("ToolPermissionAuditLog", () => {
  it("starts with no entries", () => {
    const log = new ToolPermissionAuditLog();
    assert.equal(log.entryCount, 0);
  });

  it("records an allow decision", () => {
    const log = new ToolPermissionAuditLog();
    log.record({ tool: "Bash", decision: "allow", reason: "user-approved", timestamp: 1000 });
    assert.equal(log.entryCount, 1);
  });

  it("records a deny decision", () => {
    const log = new ToolPermissionAuditLog();
    log.record({ tool: "Write", decision: "deny", reason: "not-in-allow-list", timestamp: 2000 });
    assert.equal(log.entryCount, 1);
  });

  it("allowCount returns number of allow decisions", () => {
    const log = new ToolPermissionAuditLog();
    log.record({ tool: "Read", decision: "allow", reason: "auto", timestamp: 1 });
    log.record({ tool: "Write", decision: "deny", reason: "blocked", timestamp: 2 });
    log.record({ tool: "Bash", decision: "allow", reason: "user", timestamp: 3 });
    assert.equal(log.allowCount, 2);
  });

  it("denyCount returns number of deny decisions", () => {
    const log = new ToolPermissionAuditLog();
    log.record({ tool: "X", decision: "deny", reason: "r1", timestamp: 1 });
    log.record({ tool: "Y", decision: "deny", reason: "r2", timestamp: 2 });
    assert.equal(log.denyCount, 2);
  });

  it("forTool returns entries filtered by tool name", () => {
    const log = new ToolPermissionAuditLog();
    log.record({ tool: "Bash", decision: "allow", reason: "ok", timestamp: 1 });
    log.record({ tool: "Read", decision: "allow", reason: "ok", timestamp: 2 });
    log.record({ tool: "Bash", decision: "deny", reason: "no", timestamp: 3 });
    const bashEntries = log.forTool("Bash");
    assert.equal(bashEntries.length, 2);
  });

  it("mostDeniedTool returns tool with most denials", () => {
    const log = new ToolPermissionAuditLog();
    log.record({ tool: "Bash", decision: "deny", reason: "d", timestamp: 1 });
    log.record({ tool: "Bash", decision: "deny", reason: "d", timestamp: 2 });
    log.record({ tool: "Write", decision: "deny", reason: "d", timestamp: 3 });
    assert.equal(log.mostDeniedTool, "Bash");
  });

  it("mostDeniedTool returns undefined with no denials", () => {
    const log = new ToolPermissionAuditLog();
    log.record({ tool: "Read", decision: "allow", reason: "ok", timestamp: 1 });
    assert.equal(log.mostDeniedTool, undefined);
  });

  it("since returns entries after given timestamp", () => {
    const log = new ToolPermissionAuditLog();
    log.record({ tool: "A", decision: "allow", reason: "", timestamp: 100 });
    log.record({ tool: "B", decision: "deny", reason: "", timestamp: 200 });
    log.record({ tool: "C", decision: "allow", reason: "", timestamp: 300 });
    const recent = log.since(150);
    assert.equal(recent.length, 2);
  });

  it("clear removes all entries", () => {
    const log = new ToolPermissionAuditLog();
    log.record({ tool: "X", decision: "allow", reason: "", timestamp: 1 });
    log.clear();
    assert.equal(log.entryCount, 0);
  });

  it("denyRate returns ratio of denials to total", () => {
    const log = new ToolPermissionAuditLog();
    log.record({ tool: "A", decision: "allow", reason: "", timestamp: 1 });
    log.record({ tool: "B", decision: "deny", reason: "", timestamp: 2 });
    assert.equal(log.denyRate, 0.5);
  });
});
