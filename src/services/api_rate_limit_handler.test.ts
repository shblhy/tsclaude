import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ApiRateLimitHandler } from "./api_rate_limit_handler.ts";

describe("ApiRateLimitHandler", () => {
  it("starts with no rate limit state", () => {
    const h = new ApiRateLimitHandler();
    assert.equal(h.isRateLimited(), false);
  });

  it("detects 429 status as rate limited", () => {
    const h = new ApiRateLimitHandler();
    h.handleResponse(429, {});
    assert.equal(h.isRateLimited(), true);
  });

  it("non-429 status does not set rate limited", () => {
    const h = new ApiRateLimitHandler();
    h.handleResponse(200, {});
    assert.equal(h.isRateLimited(), false);
  });

  it("extracts retry-after seconds from headers", () => {
    const h = new ApiRateLimitHandler();
    h.handleResponse(429, { "retry-after": "30" });
    assert.equal(h.retryAfterSeconds(), 30);
  });

  it("extracts x-ratelimit-reset-requests header", () => {
    const h = new ApiRateLimitHandler();
    h.handleResponse(429, { "x-ratelimit-reset-requests": "60s" });
    assert.equal(h.retryAfterSeconds(), 60);
  });

  it("returns null retry-after when no header present", () => {
    const h = new ApiRateLimitHandler();
    h.handleResponse(429, {});
    assert.equal(h.retryAfterSeconds(), null);
  });

  it("clears rate limit state on successful response", () => {
    const h = new ApiRateLimitHandler();
    h.handleResponse(429, { "retry-after": "10" });
    h.handleResponse(200, {});
    assert.equal(h.isRateLimited(), false);
    assert.equal(h.retryAfterSeconds(), null);
  });

  it("incrementAttempts tracks retry count", () => {
    const h = new ApiRateLimitHandler();
    h.handleResponse(429, {});
    assert.equal(h.attemptCount(), 1);
    h.handleResponse(429, {});
    assert.equal(h.attemptCount(), 2);
  });

  it("attemptCount resets on success", () => {
    const h = new ApiRateLimitHandler();
    h.handleResponse(429, {});
    h.handleResponse(429, {});
    h.handleResponse(200, {});
    assert.equal(h.attemptCount(), 0);
  });

  it("backoffMs returns exponential delay based on attempt count", () => {
    const h = new ApiRateLimitHandler({ baseDelayMs: 100 });
    h.handleResponse(429, {});
    const d1 = h.backoffMs();
    h.handleResponse(429, {});
    const d2 = h.backoffMs();
    assert.ok(d2 > d1);
    assert.ok(d1 >= 100);
  });

  it("backoffMs capped at maxDelayMs", () => {
    const h = new ApiRateLimitHandler({ baseDelayMs: 1000, maxDelayMs: 5000 });
    for (let i = 0; i < 10; i++) h.handleResponse(429, {});
    assert.ok(h.backoffMs() <= 5000);
  });

  it("shouldRetry returns false when max attempts exceeded", () => {
    const h = new ApiRateLimitHandler({ maxAttempts: 3 });
    h.handleResponse(429, {});
    h.handleResponse(429, {});
    h.handleResponse(429, {});
    assert.equal(h.shouldRetry(), false);
  });

  it("shouldRetry returns true when under max attempts", () => {
    const h = new ApiRateLimitHandler({ maxAttempts: 5 });
    h.handleResponse(429, {});
    assert.equal(h.shouldRetry(), true);
  });

  it("reset clears all state", () => {
    const h = new ApiRateLimitHandler();
    h.handleResponse(429, { "retry-after": "5" });
    h.reset();
    assert.equal(h.isRateLimited(), false);
    assert.equal(h.attemptCount(), 0);
    assert.equal(h.retryAfterSeconds(), null);
  });
});
