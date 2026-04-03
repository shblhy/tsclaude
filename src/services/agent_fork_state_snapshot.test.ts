import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AgentForkStateSnapshot } from "./agent_fork_state_snapshot.ts";

describe("AgentForkStateSnapshot", () => {
  it("captures a snapshot with agent id and messages", () => {
    const snapshot = AgentForkStateSnapshot.capture("agent-1", [
      { role: "user", content: "hello" },
      { role: "assistant", content: "hi" },
    ]);
    assert.equal(snapshot.agentId, "agent-1");
    assert.equal(snapshot.messages.length, 2);
  });

  it("snapshot has timestamp", () => {
    const snapshot = AgentForkStateSnapshot.capture("agent-1", []);
    assert.ok(snapshot.capturedAt instanceof Date);
  });

  it("snapshot messages are a deep copy", () => {
    const original = [{ role: "user", content: "hello" }];
    const snapshot = AgentForkStateSnapshot.capture("agent-1", original);
    original[0].content = "modified";
    assert.equal(snapshot.messages[0].content, "hello");
  });

  it("restores messages from snapshot", () => {
    const messages = [
      { role: "user", content: "original" },
      { role: "assistant", content: "ok" },
    ];
    const snapshot = AgentForkStateSnapshot.capture("agent-1", messages);
    const restored = snapshot.restore();
    assert.equal(restored.length, 2);
    assert.equal(restored[0].content, "original");
  });

  it("restored messages are independent copy", () => {
    const snapshot = AgentForkStateSnapshot.capture("a", [{ role: "user", content: "x" }]);
    const r1 = snapshot.restore();
    r1[0].content = "changed";
    const r2 = snapshot.restore();
    assert.equal(r2[0].content, "x");
  });

  it("messageCount returns snapshot message count", () => {
    const snapshot = AgentForkStateSnapshot.capture("a", [
      { role: "user", content: "1" },
      { role: "assistant", content: "2" },
      { role: "user", content: "3" },
    ]);
    assert.equal(snapshot.messageCount, 3);
  });

  it("forkFrom creates child snapshot with parent reference", () => {
    const parent = AgentForkStateSnapshot.capture("parent", [{ role: "user", content: "start" }]);
    const child = parent.forkFrom("child-agent");
    assert.equal(child.agentId, "child-agent");
    assert.equal(child.parentAgentId, "parent");
    assert.equal(child.messages.length, 1);
  });

  it("isRoot is true when no parentAgentId", () => {
    const snapshot = AgentForkStateSnapshot.capture("root", []);
    assert.equal(snapshot.isRoot, true);
  });

  it("isRoot is false for forked snapshots", () => {
    const parent = AgentForkStateSnapshot.capture("parent", []);
    const child = parent.forkFrom("child");
    assert.equal(child.isRoot, false);
  });

  it("serialize and deserialize roundtrip", () => {
    const snapshot = AgentForkStateSnapshot.capture("agent-x", [
      { role: "user", content: "test" },
    ]);
    const json = snapshot.serialize();
    const restored = AgentForkStateSnapshot.deserialize(json);
    assert.equal(restored.agentId, "agent-x");
    assert.equal(restored.messages[0].content, "test");
  });

  it("diff returns added messages since snapshot", () => {
    const messages = [{ role: "user", content: "initial" }];
    const snapshot = AgentForkStateSnapshot.capture("a", messages);
    const newMessages = [
      { role: "user", content: "initial" },
      { role: "assistant", content: "reply" },
    ];
    const diff = snapshot.diff(newMessages);
    assert.equal(diff.added.length, 1);
    assert.equal(diff.added[0].content, "reply");
  });
});
