import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AnthropicProvider, ProviderCapability } from "./anthropic_provider.ts";

describe("AnthropicProvider", () => {
  it("has correct provider name", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    assert.equal(provider.name, "anthropic");
  });

  it("lists known Claude models", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    const models = provider.models;
    assert.ok(models.length > 0);
    assert.ok(models.some((m) => m.id.includes("claude")));
  });

  it("supportsCapability: tool_use is true for all models", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    assert.equal(provider.supportsCapability("claude-3-5-sonnet-20241022", ProviderCapability.TOOL_USE), true);
  });

  it("supportsCapability: extended_thinking is true for claude-3-7-sonnet", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    assert.equal(
      provider.supportsCapability("claude-3-7-sonnet-20250219", ProviderCapability.EXTENDED_THINKING),
      true
    );
  });

  it("supportsCapability: extended_thinking is false for haiku", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    assert.equal(
      provider.supportsCapability("claude-3-5-haiku-20241022", ProviderCapability.EXTENDED_THINKING),
      false
    );
  });

  it("supportsCapability: prompt_cache is true for Anthropic provider", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    assert.equal(
      provider.supportsCapability("claude-3-5-sonnet-20241022", ProviderCapability.PROMPT_CACHE),
      true
    );
  });

  it("isKnownModel returns true for known model", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    assert.equal(provider.isKnownModel("claude-3-5-sonnet-20241022"), true);
  });

  it("isKnownModel returns false for unknown model", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    assert.equal(provider.isKnownModel("gpt-4o"), false);
  });

  it("buildRequestHeaders includes x-api-key", () => {
    const provider = new AnthropicProvider({ apiKey: "sk-ant-test-123" });
    const headers = provider.buildRequestHeaders();
    assert.equal(headers["x-api-key"], "sk-ant-test-123");
  });

  it("buildRequestHeaders includes anthropic-version", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    const headers = provider.buildRequestHeaders();
    assert.ok(headers["anthropic-version"]);
  });

  it("getContextLimit returns model context window size", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    const limit = provider.getContextLimit("claude-3-5-sonnet-20241022");
    assert.ok(limit >= 100000);
  });

  it("getContextLimit returns default for unknown model", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    const limit = provider.getContextLimit("unknown-model");
    assert.ok(limit > 0);
  });

  it("resolveModelAlias resolves sonnet alias", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    const resolved = provider.resolveModelAlias("claude-sonnet-4-5");
    assert.ok(resolved.includes("claude"));
  });

  it("resolveModelAlias returns same string for full model id", () => {
    const provider = new AnthropicProvider({ apiKey: "test-key" });
    const fullId = "claude-3-5-sonnet-20241022";
    assert.equal(provider.resolveModelAlias(fullId), fullId);
  });
});
