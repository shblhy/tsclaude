import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ApiHeaderBuilder } from "./api_header_builder.js";

describe("ApiHeaderBuilder", () => {
  describe("build", () => {
    it("includes anthropic-version header", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key123" });
      const headers = b.build();
      assert.ok("anthropic-version" in headers);
    });

    it("includes x-api-key header with the key", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key123" });
      const headers = b.build();
      assert.equal(headers["x-api-key"], "key123");
    });

    it("includes content-type application/json", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key123" });
      const headers = b.build();
      assert.equal(headers["content-type"], "application/json");
    });

    it("includes user-agent header", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key123" });
      const headers = b.build();
      assert.ok("user-agent" in headers);
    });
  });

  describe("withBeta", () => {
    it("adds anthropic-beta header for single feature", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key" });
      const headers = b.withBeta("extended-thinking-2025-01-01").build();
      assert.equal(headers["anthropic-beta"], "extended-thinking-2025-01-01");
    });

    it("combines multiple beta features with comma", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key" });
      const headers = b.withBeta("feature-a").withBeta("feature-b").build();
      const beta = headers["anthropic-beta"];
      assert.ok(beta.includes("feature-a"));
      assert.ok(beta.includes("feature-b"));
    });

    it("does not duplicate same beta feature", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key" });
      const headers = b.withBeta("feature-a").withBeta("feature-a").build();
      const beta = headers["anthropic-beta"];
      const parts = beta.split(",").map(s => s.trim());
      assert.equal(parts.filter(p => p === "feature-a").length, 1);
    });
  });

  describe("withRequestId", () => {
    it("adds x-request-id header", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key" });
      const headers = b.withRequestId("req-abc-123").build();
      assert.equal(headers["x-request-id"], "req-abc-123");
    });
  });

  describe("withStreaming", () => {
    it("adds accept text/event-stream header", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key" });
      const headers = b.withStreaming().build();
      assert.equal(headers["accept"], "text/event-stream");
    });
  });

  describe("withCustom", () => {
    it("adds arbitrary custom headers", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key" });
      const headers = b.withCustom("x-my-header", "value123").build();
      assert.equal(headers["x-my-header"], "value123");
    });

    it("overwrites existing header with same name", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key" });
      const headers = b.withCustom("content-type", "text/plain").build();
      assert.equal(headers["content-type"], "text/plain");
    });
  });

  describe("immutability", () => {
    it("withBeta returns new builder instance", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key" });
      const b2 = b.withBeta("feature");
      assert.notEqual(b, b2);
    });

    it("original builder unaffected by derived builder", () => {
      const b = new ApiHeaderBuilder({ apiKey: "key" });
      b.withBeta("feature");
      const headers = b.build();
      assert.equal(headers["anthropic-beta"], undefined);
    });
  });
});
