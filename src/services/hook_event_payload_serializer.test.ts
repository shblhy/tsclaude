import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HookEventPayloadSerializer } from "./hook_event_payload_serializer.ts";

describe("HookEventPayloadSerializer", () => {
  it("serializes PreToolUse event", () => {
    const s = new HookEventPayloadSerializer();
    const payload = s.serialize({
      hook: "PreToolUse",
      toolName: "bash",
      toolInput: { command: "ls -la" },
      sessionId: "sess-abc",
    });
    const obj = JSON.parse(payload);
    assert.equal(obj.hook, "PreToolUse");
    assert.equal(obj.toolName, "bash");
    assert.deepEqual(obj.toolInput, { command: "ls -la" });
    assert.equal(obj.sessionId, "sess-abc");
    assert.ok(typeof obj.timestamp === "number");
  });

  it("serializes PostToolUse event with result", () => {
    const s = new HookEventPayloadSerializer();
    const payload = s.serialize({
      hook: "PostToolUse",
      toolName: "read",
      toolInput: { file_path: "/tmp/x" },
      toolResult: "file contents",
      sessionId: "sess-1",
    });
    const obj = JSON.parse(payload);
    assert.equal(obj.hook, "PostToolUse");
    assert.equal(obj.toolResult, "file contents");
  });

  it("serializes Notification event", () => {
    const s = new HookEventPayloadSerializer();
    const payload = s.serialize({
      hook: "Notification",
      message: "Task complete",
      sessionId: "sess-2",
    });
    const obj = JSON.parse(payload);
    assert.equal(obj.hook, "Notification");
    assert.equal(obj.message, "Task complete");
  });

  it("serializes Stop event", () => {
    const s = new HookEventPayloadSerializer();
    const payload = s.serialize({
      hook: "Stop",
      stopReason: "end_turn",
      sessionId: "sess-3",
    });
    const obj = JSON.parse(payload);
    assert.equal(obj.hook, "Stop");
    assert.equal(obj.stopReason, "end_turn");
  });

  it("deserializes back to original payload", () => {
    const s = new HookEventPayloadSerializer();
    const original = {
      hook: "PreToolUse" as const,
      toolName: "bash",
      toolInput: { command: "pwd" },
      sessionId: "sess-x",
    };
    const payload = s.serialize(original);
    const restored = s.deserialize(payload);
    assert.equal(restored.hook, "PreToolUse");
    assert.equal(restored.toolName, "bash");
  });

  it("validates hook name in payload", () => {
    const s = new HookEventPayloadSerializer();
    assert.equal(s.isValidHookName("PreToolUse"), true);
    assert.equal(s.isValidHookName("PostToolUse"), true);
    assert.equal(s.isValidHookName("Notification"), true);
    assert.equal(s.isValidHookName("Stop"), true);
    assert.equal(s.isValidHookName("SessionEnd"), true);
    assert.equal(s.isValidHookName("InvalidHook"), false);
  });

  it("adds version field to serialized payload", () => {
    const s = new HookEventPayloadSerializer({ version: "2" });
    const payload = s.serialize({ hook: "Stop", stopReason: "end_turn", sessionId: "s" });
    const obj = JSON.parse(payload);
    assert.equal(obj.version, "2");
  });
});
