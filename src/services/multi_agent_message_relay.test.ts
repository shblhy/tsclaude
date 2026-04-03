import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MultiAgentMessageRelay } from "./multi_agent_message_relay.ts";

describe("MultiAgentMessageRelay", () => {
  it("registers agents", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("agent-1");
    relay.registerAgent("agent-2");
    assert.deepEqual(relay.agentIds.sort(), ["agent-1", "agent-2"]);
  });

  it("sends message from one agent to another", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("parent");
    relay.registerAgent("child");
    relay.send("parent", "child", { type: "task", data: "do work" });
    const messages = relay.receive("child");
    assert.equal(messages.length, 1);
    assert.equal(messages[0].from, "parent");
    assert.deepEqual(messages[0].payload, { type: "task", data: "do work" });
  });

  it("receive clears the queue", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("a");
    relay.registerAgent("b");
    relay.send("a", "b", { x: 1 });
    relay.receive("b");
    const again = relay.receive("b");
    assert.equal(again.length, 0);
  });

  it("queues multiple messages for same recipient", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("sender");
    relay.registerAgent("receiver");
    relay.send("sender", "receiver", { n: 1 });
    relay.send("sender", "receiver", { n: 2 });
    relay.send("sender", "receiver", { n: 3 });
    const msgs = relay.receive("receiver");
    assert.equal(msgs.length, 3);
    assert.equal(msgs[0].payload.n, 1);
    assert.equal(msgs[2].payload.n, 3);
  });

  it("broadcast sends to all agents except sender", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("coordinator");
    relay.registerAgent("worker-1");
    relay.registerAgent("worker-2");
    relay.broadcast("coordinator", { type: "start" });
    assert.equal(relay.receive("worker-1").length, 1);
    assert.equal(relay.receive("worker-2").length, 1);
    // sender should not receive its own broadcast
    assert.equal(relay.receive("coordinator").length, 0);
  });

  it("throws when sending from unregistered agent", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("b");
    assert.throws(() => relay.send("unknown", "b", {}), /not registered/);
  });

  it("throws when sending to unregistered agent", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("a");
    assert.throws(() => relay.send("a", "unknown", {}), /not registered/);
  });

  it("pendingCount returns number of queued messages", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("s");
    relay.registerAgent("r");
    relay.send("s", "r", { a: 1 });
    relay.send("s", "r", { a: 2 });
    assert.equal(relay.pendingCount("r"), 2);
  });

  it("unregisterAgent removes agent and discards queued messages", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("a");
    relay.registerAgent("b");
    relay.send("a", "b", { x: 1 });
    relay.unregisterAgent("b");
    assert.ok(!relay.agentIds.includes("b"));
  });

  it("totalMessagesSent tracks sent count", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("a");
    relay.registerAgent("b");
    relay.send("a", "b", {});
    relay.send("a", "b", {});
    assert.equal(relay.totalMessagesSent, 2);
  });

  it("messages have timestamps", () => {
    const relay = new MultiAgentMessageRelay();
    relay.registerAgent("a");
    relay.registerAgent("b");
    relay.send("a", "b", { hello: true });
    const msgs = relay.receive("b");
    assert.ok(msgs[0].timestamp instanceof Date);
  });
});
