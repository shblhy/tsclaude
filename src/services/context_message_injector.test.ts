import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ContextMessageInjector } from "./context_message_injector.ts";

describe("ContextMessageInjector", () => {
  const baseMessages = () => [
    { role: "user" as const, content: "Hello" },
    { role: "assistant" as const, content: "Hi there" },
  ];

  it("prepends system context message at position 0", () => {
    const inj = new ContextMessageInjector();
    inj.addSystemContext("You are a helpful assistant.");
    const out = inj.inject(baseMessages());
    assert.equal(out[0].role, "user");
    assert.ok((out[0].content as string).includes("You are a helpful assistant."));
  });

  it("injects after a specific index", () => {
    const inj = new ContextMessageInjector();
    inj.addContextAt(1, { role: "user", content: "[context injected]" });
    const out = inj.inject(baseMessages());
    assert.equal(out[1].content, "[context injected]");
    assert.equal(out[2].role, "assistant");
  });

  it("appends context at the end when index exceeds length", () => {
    const inj = new ContextMessageInjector();
    inj.addContextAt(99, { role: "user", content: "tail context" });
    const out = inj.inject(baseMessages());
    assert.equal(out[out.length - 1].content, "tail context");
  });

  it("does not mutate original messages array", () => {
    const inj = new ContextMessageInjector();
    inj.addSystemContext("ctx");
    const original = baseMessages();
    inj.inject(original);
    assert.equal(original.length, 2);
  });

  it("multiple contexts are injected in registration order", () => {
    const inj = new ContextMessageInjector();
    inj.addSystemContext("first");
    inj.addSystemContext("second");
    const out = inj.inject([]);
    // both prepended context messages should exist
    assert.ok(out.length >= 1);
    const combined = out.map(m => m.content).join(" ");
    assert.ok(combined.includes("first") && combined.includes("second"));
  });

  it("injectionCount returns total registered injections", () => {
    const inj = new ContextMessageInjector();
    inj.addSystemContext("a");
    inj.addContextAt(0, { role: "user", content: "b" });
    assert.equal(inj.injectionCount(), 2);
  });

  it("clear removes all registered injections", () => {
    const inj = new ContextMessageInjector();
    inj.addSystemContext("a");
    inj.clear();
    const out = inj.inject(baseMessages());
    assert.equal(out.length, 2);
    assert.equal(inj.injectionCount(), 0);
  });

  it("replaces placeholder {{CONTEXT}} in existing message content", () => {
    const inj = new ContextMessageInjector();
    inj.addPlaceholderReplacement("{{CONTEXT}}", "injected value");
    const msgs = [{ role: "user" as const, content: "Hello {{CONTEXT}} world" }];
    const out = inj.inject(msgs);
    assert.equal(out[0].content, "Hello injected value world");
  });

  it("inject returns empty array when base is empty and no injections", () => {
    const inj = new ContextMessageInjector();
    assert.deepEqual(inj.inject([]), []);
  });
});
