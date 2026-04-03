import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AuditLogger } from "./audit_logger.ts";

describe("AuditLogger", () => {
  it("logs an entry with default success=true", () => {
    const logger = new AuditLogger();
    const entry = logger.log("user1", "login");
    assert.equal(entry.userId, "user1");
    assert.equal(entry.action, "login");
    assert.equal(entry.success, true);
    assert.ok(entry.id.startsWith("audit-"));
  });

  it("logs a failed entry", () => {
    const logger = new AuditLogger();
    logger.log("user1", "delete", { success: false });
    const failed = logger.query({ onlyFailed: true });
    assert.equal(failed.length, 1);
  });

  it("queries by userId", () => {
    const logger = new AuditLogger();
    logger.log("alice", "read");
    logger.log("bob", "write");
    const aliceEntries = logger.query({ userId: "alice" });
    assert.equal(aliceEntries.length, 1);
    assert.equal(aliceEntries[0].userId, "alice");
  });

  it("queries by action", () => {
    const logger = new AuditLogger();
    logger.log("u1", "read");
    logger.log("u2", "write");
    logger.log("u3", "read");
    assert.equal(logger.query({ action: "read" }).length, 2);
  });

  it("queries by resource", () => {
    const logger = new AuditLogger();
    logger.log("u1", "read", { resource: "/api/users" });
    logger.log("u2", "read", { resource: "/api/posts" });
    assert.equal(logger.query({ resource: "/api/users" }).length, 1);
  });

  it("queries by time range", () => {
    const logger = new AuditLogger();
    const before = Date.now() - 100;
    logger.log("u1", "action");
    const after = Date.now() + 100;
    assert.equal(logger.query({ fromTime: before, toTime: after }).length, 1);
    assert.equal(logger.query({ fromTime: after }).length, 0);
  });

  it("recent returns last n entries", () => {
    const logger = new AuditLogger();
    for (let i = 0; i < 5; i++) logger.log(`u${i}`, "act");
    const last2 = logger.recent(2);
    assert.equal(last2.length, 2);
    assert.equal(last2[1].userId, "u4");
  });

  it("count tracks total entries", () => {
    const logger = new AuditLogger();
    logger.log("u1", "a");
    logger.log("u2", "b");
    assert.equal(logger.count, 2);
  });

  it("clear resets all entries", () => {
    const logger = new AuditLogger();
    logger.log("u1", "a");
    logger.clear();
    assert.equal(logger.count, 0);
  });

  it("export returns a copy of all entries", () => {
    const logger = new AuditLogger();
    logger.log("u1", "a");
    const exported = logger.export();
    assert.equal(exported.length, 1);
    exported.pop(); // modifying copy shouldn't affect original
    assert.equal(logger.count, 1);
  });
});
