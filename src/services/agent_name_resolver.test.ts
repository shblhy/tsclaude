import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AgentNameResolver } from "./agent_name_resolver.js";

describe("AgentNameResolver", () => {
  it("resolves built-in agent names", () => {
    const resolver = new AgentNameResolver();
    assert.equal(resolver.resolve("general-purpose"), "general-purpose");
  });

  it("registers a custom agent name", () => {
    const resolver = new AgentNameResolver();
    resolver.register("my-agent", { displayName: "My Agent", description: "custom" });
    assert.equal(resolver.isKnown("my-agent"), true);
  });

  it("unknown name returns false for isKnown", () => {
    const resolver = new AgentNameResolver();
    assert.equal(resolver.isKnown("nonexistent"), false);
  });

  it("getDisplayName returns registered display name", () => {
    const resolver = new AgentNameResolver();
    resolver.register("test-agent", { displayName: "Test Agent", description: "test" });
    assert.equal(resolver.getDisplayName("test-agent"), "Test Agent");
  });

  it("getDisplayName falls back to name itself if unregistered", () => {
    const resolver = new AgentNameResolver();
    assert.equal(resolver.getDisplayName("raw-name"), "raw-name");
  });

  it("normalize converts spaces to hyphens and lowercases", () => {
    const resolver = new AgentNameResolver();
    assert.equal(resolver.normalize("My Cool Agent"), "my-cool-agent");
  });

  it("normalize trims whitespace", () => {
    const resolver = new AgentNameResolver();
    assert.equal(resolver.normalize("  agent-x  "), "agent-x");
  });

  it("allKnownNames includes built-ins and registered", () => {
    const resolver = new AgentNameResolver();
    resolver.register("custom", { displayName: "C", description: "" });
    const names = resolver.allKnownNames;
    assert.ok(names.includes("general-purpose"));
    assert.ok(names.includes("custom"));
  });

  it("unregister removes a custom agent", () => {
    const resolver = new AgentNameResolver();
    resolver.register("temp", { displayName: "Temp", description: "" });
    resolver.unregister("temp");
    assert.equal(resolver.isKnown("temp"), false);
  });

  it("getDescription returns registered description", () => {
    const resolver = new AgentNameResolver();
    resolver.register("agent-z", { displayName: "Z", description: "does z things" });
    assert.equal(resolver.getDescription("agent-z"), "does z things");
  });

  it("getDescription returns undefined for unknown agent", () => {
    const resolver = new AgentNameResolver();
    assert.equal(resolver.getDescription("ghost"), undefined);
  });
});
