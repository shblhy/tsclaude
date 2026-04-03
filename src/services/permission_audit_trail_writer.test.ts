import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  PermissionAuditTrailWriter,
  AuditDecision,
} from "./permission_audit_trail_writer.ts";

describe("PermissionAuditTrailWriter", () => {
  it("starts with empty trail", () => {
    const writer = new PermissionAuditTrailWriter();
    assert.equal(writer.entries.length, 0);
  });

  it("records an ALLOW decision", () => {
    const writer = new PermissionAuditTrailWriter();
    writer.record({ tool: "Bash", input: { command: "ls" }, decision: AuditDecision.ALLOW, mode: "default" });
    assert.equal(writer.entries.length, 1);
    assert.equal(writer.entries[0].decision, AuditDecision.ALLOW);
    assert.equal(writer.entries[0].tool, "Bash");
  });

  it("records a DENY decision", () => {
    const writer = new PermissionAuditTrailWriter();
    writer.record({ tool: "Bash", input: { command: "rm -rf /" }, decision: AuditDecision.DENY, mode: "default", reason: "dangerous pattern" });
    assert.equal(writer.entries[0].decision, AuditDecision.DENY);
    assert.equal(writer.entries[0].reason, "dangerous pattern");
  });

  it("entries have timestamps", () => {
    const writer = new PermissionAuditTrailWriter();
    writer.record({ tool: "Read", input: {}, decision: AuditDecision.ALLOW, mode: "default" });
    assert.ok(writer.entries[0].timestamp instanceof Date);
  });

  it("filterByDecision returns only matching entries", () => {
    const writer = new PermissionAuditTrailWriter();
    writer.record({ tool: "Bash", input: {}, decision: AuditDecision.ALLOW, mode: "default" });
    writer.record({ tool: "Edit", input: {}, decision: AuditDecision.DENY, mode: "default" });
    writer.record({ tool: "Read", input: {}, decision: AuditDecision.ALLOW, mode: "default" });
    const allows = writer.filterByDecision(AuditDecision.ALLOW);
    assert.equal(allows.length, 2);
    const denies = writer.filterByDecision(AuditDecision.DENY);
    assert.equal(denies.length, 1);
  });

  it("filterByTool returns entries for specific tool", () => {
    const writer = new PermissionAuditTrailWriter();
    writer.record({ tool: "Bash", input: {}, decision: AuditDecision.ALLOW, mode: "default" });
    writer.record({ tool: "Edit", input: {}, decision: AuditDecision.ALLOW, mode: "default" });
    writer.record({ tool: "Bash", input: {}, decision: AuditDecision.DENY, mode: "default" });
    assert.equal(writer.filterByTool("Bash").length, 2);
    assert.equal(writer.filterByTool("Edit").length, 1);
  });

  it("denyCount returns number of denied decisions", () => {
    const writer = new PermissionAuditTrailWriter();
    writer.record({ tool: "A", input: {}, decision: AuditDecision.DENY, mode: "default" });
    writer.record({ tool: "B", input: {}, decision: AuditDecision.DENY, mode: "default" });
    writer.record({ tool: "C", input: {}, decision: AuditDecision.ALLOW, mode: "default" });
    assert.equal(writer.denyCount, 2);
  });

  it("allowCount returns number of allowed decisions", () => {
    const writer = new PermissionAuditTrailWriter();
    writer.record({ tool: "A", input: {}, decision: AuditDecision.ALLOW, mode: "default" });
    writer.record({ tool: "B", input: {}, decision: AuditDecision.DENY, mode: "default" });
    assert.equal(writer.allowCount, 1);
  });

  it("clear removes all entries", () => {
    const writer = new PermissionAuditTrailWriter();
    writer.record({ tool: "X", input: {}, decision: AuditDecision.ALLOW, mode: "default" });
    writer.clear();
    assert.equal(writer.entries.length, 0);
  });

  it("mostDeniedTool returns the tool with most denials", () => {
    const writer = new PermissionAuditTrailWriter();
    writer.record({ tool: "Bash", input: {}, decision: AuditDecision.DENY, mode: "default" });
    writer.record({ tool: "Bash", input: {}, decision: AuditDecision.DENY, mode: "default" });
    writer.record({ tool: "Edit", input: {}, decision: AuditDecision.DENY, mode: "default" });
    assert.equal(writer.mostDeniedTool, "Bash");
  });

  it("mostDeniedTool returns null when no denials", () => {
    const writer = new PermissionAuditTrailWriter();
    assert.equal(writer.mostDeniedTool, null);
  });

  it("export returns all entries as JSON-serializable array", () => {
    const writer = new PermissionAuditTrailWriter();
    writer.record({ tool: "Read", input: { path: "/x" }, decision: AuditDecision.ALLOW, mode: "acceptEdits" });
    const exported = writer.export();
    assert.equal(exported.length, 1);
    assert.equal(exported[0].tool, "Read");
    assert.equal(exported[0].mode, "acceptEdits");
  });
});
