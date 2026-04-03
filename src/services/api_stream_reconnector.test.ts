import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ApiStreamReconnector } from "./api_stream_reconnector.js";

describe("ApiStreamReconnector", () => {
  it("starts with zero attempts", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 3, baseDelayMs: 100 });
    assert.equal(r.attemptCount, 0);
  });

  it("shouldReconnect returns true when attempts < maxAttempts", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 3, baseDelayMs: 100 });
    assert.equal(r.shouldReconnect(), true);
  });

  it("shouldReconnect returns false after maxAttempts exhausted", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 2, baseDelayMs: 100 });
    r.recordAttempt();
    r.recordAttempt();
    assert.equal(r.shouldReconnect(), false);
  });

  it("recordAttempt increments attemptCount", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 5, baseDelayMs: 50 });
    r.recordAttempt();
    r.recordAttempt();
    assert.equal(r.attemptCount, 2);
  });

  it("nextDelayMs doubles with each attempt (exponential backoff)", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 5, baseDelayMs: 100 });
    const d0 = r.nextDelayMs();
    r.recordAttempt();
    const d1 = r.nextDelayMs();
    r.recordAttempt();
    const d2 = r.nextDelayMs();
    assert.equal(d1, d0 * 2);
    assert.equal(d2, d0 * 4);
  });

  it("nextDelayMs respects maxDelayMs cap", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 10, baseDelayMs: 100, maxDelayMs: 300 });
    for (let i = 0; i < 5; i++) r.recordAttempt();
    assert.ok(r.nextDelayMs() <= 300);
  });

  it("reset clears attemptCount", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 3, baseDelayMs: 100 });
    r.recordAttempt();
    r.recordAttempt();
    r.reset();
    assert.equal(r.attemptCount, 0);
    assert.equal(r.shouldReconnect(), true);
  });

  it("lastError is undefined initially", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 3, baseDelayMs: 100 });
    assert.equal(r.lastError, undefined);
  });

  it("recordAttempt stores the last error", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 3, baseDelayMs: 100 });
    const err = new Error("stream closed");
    r.recordAttempt(err);
    assert.equal(r.lastError, err);
  });

  it("isExhausted is false initially", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 2, baseDelayMs: 50 });
    assert.equal(r.isExhausted, false);
  });

  it("isExhausted becomes true after maxAttempts", () => {
    const r = new ApiStreamReconnector({ maxAttempts: 2, baseDelayMs: 50 });
    r.recordAttempt();
    r.recordAttempt();
    assert.equal(r.isExhausted, true);
  });
});
