import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { VertexAIRequestAdapter } from "./vertex_ai_request_adapter.ts";

describe("VertexAIRequestAdapter", () => {
  it("stores project and location", () => {
    const a = new VertexAIRequestAdapter({ project: "my-proj", location: "us-east5" });
    assert.equal(a.project, "my-proj");
    assert.equal(a.location, "us-east5");
  });

  it("defaults location to us-east5", () => {
    const a = new VertexAIRequestAdapter({ project: "p" });
    assert.equal(a.location, "us-east5");
  });

  it("maps anthropic model to vertex model id", () => {
    const a = new VertexAIRequestAdapter({ project: "p" });
    assert.equal(a.toVertexModelId("claude-3-5-sonnet-20241022"), "claude-3-5-sonnet-v2@20241022");
    assert.equal(a.toVertexModelId("claude-3-opus-20240229"), "claude-3-opus@20240229");
    assert.equal(a.toVertexModelId("claude-3-haiku-20240307"), "claude-3-haiku@20240307");
  });

  it("returns original id for unknown models with prefix fallback", () => {
    const a = new VertexAIRequestAdapter({ project: "p" });
    assert.equal(a.toVertexModelId("claude-future-model"), "claude-future-model");
  });

  it("builds endpoint url", () => {
    const a = new VertexAIRequestAdapter({ project: "my-proj", location: "us-east5" });
    const url = a.endpointUrl("claude-3-5-sonnet-v2@20241022");
    assert.ok(url.includes("us-east5"));
    assert.ok(url.includes("my-proj"));
    assert.ok(url.includes("claude-3-5-sonnet-v2@20241022"));
  });

  it("wraps request removing model and adding anthropic version", () => {
    const a = new VertexAIRequestAdapter({ project: "p" });
    const wrapped = a.wrapRequest({ model: "claude-3-5-sonnet-20241022", messages: [], max_tokens: 100 });
    assert.ok(!("model" in wrapped));
    assert.equal(wrapped.anthropic_version, "vertex-2023-10-16");
    assert.deepEqual(wrapped.messages, []);
  });

  it("unwraps response extracting content", () => {
    const a = new VertexAIRequestAdapter({ project: "p" });
    const raw = { content: [{ type: "text", text: "hello" }], stop_reason: "end_turn" };
    const unwrapped = a.unwrapResponse(raw);
    assert.deepEqual(unwrapped.content, raw.content);
    assert.equal(unwrapped.stop_reason, "end_turn");
  });

  it("builds auth headers with bearer token", () => {
    const a = new VertexAIRequestAdapter({ project: "p", accessToken: "tok123" });
    const headers = a.buildAuthHeaders();
    assert.equal(headers["Authorization"], "Bearer tok123");
    assert.equal(headers["Content-Type"], "application/json");
  });

  it("reports provider name", () => {
    const a = new VertexAIRequestAdapter({ project: "p" });
    assert.equal(a.providerName, "vertex");
  });

  it("isStreamingSupported returns true", () => {
    const a = new VertexAIRequestAdapter({ project: "p" });
    assert.equal(a.isStreamingSupported(), true);
  });

  it("fromServiceAccount parses project from service account json", () => {
    const sa = { project_id: "sa-project", client_email: "test@sa-project.iam.gserviceaccount.com" };
    const a = VertexAIRequestAdapter.fromServiceAccount(sa);
    assert.equal(a.project, "sa-project");
  });
});
