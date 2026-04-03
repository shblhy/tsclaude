import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AgentHeartbeatMonitor } from "./agent_heartbeat_monitor.ts";

describe("AgentHeartbeatMonitor", () => {
  it("starts with no registered agents", () => {
    const m = new AgentHeartbeatMonitor();
    assert.equal(m.agentCount(), 0);
  });

  it("registers an agent", () => {
    const m = new AgentHeartbeatMonitor();
    m.register("agent-1");
    assert.equal(m.agentCount(), 1);
  });

  it("isAlive returns true after registration", () => {
    const m = new AgentHeartbeatMonitor();
    m.register("agent-1");
    assert.equal(m.isAlive("agent-1"), true);
  });

  it("recordHeartbeat updates last-seen timestamp", () => {
    const m = new AgentHeartbeatMonitor();
    m.register("agent-1");
    const before = Date.now();
    m.recordHeartbeat("agent-1");
    const after = Date.now();
    const ts = m.lastHeartbeatAt("agent-1");
    assert.ok(ts !== null && ts >= before && ts <= after);
  });

  it("isStale returns false when heartbeat is recent", () => {
    const m = new AgentHeartbeatMonitor({ staleThresholdMs: 5000 });
    m.register("agent-1");
    m.recordHeartbeat("agent-1");
    assert.equal(m.isStale("agent-1"), false);
  });

  it("isStale returns true when no heartbeat within threshold", () => {
    const m = new AgentHeartbeatMonitor({ staleThresholdMs: 0 });
    m.register("agent-1");
    // Force last heartbeat to old time
    m.recordHeartbeat("agent-1");
    // With 0ms threshold, immediately stale
    assert.equal(m.isStale("agent-1"), true);
  });

  it("staleAgents returns list of stale agent ids", () => {
    const m = new AgentHeartbeatMonitor({ staleThresholdMs: 0 });
    m.register("a1");
    m.register("a2");
    m.recordHeartbeat("a1");
    m.recordHeartbeat("a2");
    const stale = m.staleAgents();
    assert.ok(stale.includes("a1") && stale.includes("a2"));
  });

  it("deregister removes agent", () => {
    const m = new AgentHeartbeatMonitor();
    m.register("agent-1");
    m.deregister("agent-1");
    assert.equal(m.agentCount(), 0);
    assert.equal(m.isAlive("agent-1"), false);
  });

  it("isAlive returns false for unknown agent", () => {
    const m = new AgentHeartbeatMonitor();
    assert.equal(m.isAlive("nobody"), false);
  });

  it("lastHeartbeatAt returns null for unknown agent", () => {
    const m = new AgentHeartbeatMonitor();
    assert.equal(m.lastHeartbeatAt("nobody"), null);
  });

  it("aliveAgents returns all non-stale agent ids", () => {
    const m = new AgentHeartbeatMonitor({ staleThresholdMs: 5000 });
    m.register("a1");
    m.register("a2");
    m.recordHeartbeat("a1");
    m.recordHeartbeat("a2");
    const alive = m.aliveAgents();
    assert.equal(alive.length, 2);
  });

  it("clear removes all agents", () => {
    const m = new AgentHeartbeatMonitor();
    m.register("a1");
    m.register("a2");
    m.clear();
    assert.equal(m.agentCount(), 0);
  });
});
