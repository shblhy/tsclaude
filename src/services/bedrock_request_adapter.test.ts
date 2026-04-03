import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BedrockRequestAdapter } from "./bedrock_request_adapter.ts";

describe("BedrockRequestAdapter", () => {
  it("converts Anthropic model ID to Bedrock ARN format", () => {
    const adapter = new BedrockRequestAdapter({ region: "us-east-1" });
    const modelId = adapter.toBedrockModelId("claude-3-5-sonnet-20241022");
    assert.ok(modelId.includes("anthropic.claude"));
  });

  it("builds Bedrock endpoint URL from region", () => {
    const adapter = new BedrockRequestAdapter({ region: "us-west-2" });
    const url = adapter.endpointUrl();
    assert.ok(url.includes("us-west-2"));
    assert.ok(url.includes("bedrock"));
  });

  it("wraps request body for Bedrock invoke format", () => {
    const adapter = new BedrockRequestAdapter({ region: "us-east-1" });
    const anthropicBody = {
      model: "claude-3-5-sonnet-20241022",
      messages: [{ role: "user", content: "Hello" }],
      max_tokens: 100,
    };
    const bedrockBody = adapter.wrapRequest(anthropicBody);
    assert.ok("anthropic_version" in bedrockBody);
    assert.ok("messages" in bedrockBody);
    assert.ok(!("model" in bedrockBody)); // model removed from body in Bedrock
  });

  it("sets anthropic_version header value", () => {
    const adapter = new BedrockRequestAdapter({ region: "us-east-1" });
    const body = { model: "claude-3-5-sonnet-20241022", messages: [], max_tokens: 10 };
    const wrapped = adapter.wrapRequest(body);
    assert.equal(wrapped.anthropic_version, "bedrock-2023-05-31");
  });

  it("builds required AWS auth headers", () => {
    const adapter = new BedrockRequestAdapter({
      region: "us-east-1",
      accessKeyId: "AKID",
      secretAccessKey: "SECRET",
    });
    const headers = adapter.buildAuthHeaders("body-content");
    assert.ok("x-amz-date" in headers || "Authorization" in headers);
  });

  it("extracts region from ARN when provided", () => {
    const adapter = BedrockRequestAdapter.fromArn(
      "arn:aws:bedrock:eu-west-1::foundation-model/anthropic.claude-v2",
    );
    assert.equal(adapter.region, "eu-west-1");
  });

  it("reports provider name", () => {
    const adapter = new BedrockRequestAdapter({ region: "us-east-1" });
    assert.equal(adapter.providerName, "bedrock");
  });

  it("cross-region inference prefix not added for same-region model", () => {
    const adapter = new BedrockRequestAdapter({ region: "us-east-1" });
    const id = adapter.toBedrockModelId("claude-3-haiku-20240307");
    // Simple mapping – must at least start with provider prefix
    assert.ok(id.startsWith("anthropic."));
  });

  it("unwraps Bedrock response to Anthropic format", () => {
    const adapter = new BedrockRequestAdapter({ region: "us-east-1" });
    const bedrockResp = {
      content: [{ type: "text", text: "Hi" }],
      stop_reason: "end_turn",
      usage: { input_tokens: 5, output_tokens: 2 },
    };
    const unwrapped = adapter.unwrapResponse(bedrockResp);
    assert.deepEqual(unwrapped.content, bedrockResp.content);
    assert.equal(unwrapped.stop_reason, "end_turn");
  });

  it("isStreamingSupported returns boolean", () => {
    const adapter = new BedrockRequestAdapter({ region: "us-east-1" });
    assert.equal(typeof adapter.isStreamingSupported(), "boolean");
  });
});
