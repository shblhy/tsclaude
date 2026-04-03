import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RetryPolicy } from "./retry_policy.ts";

describe("RetryPolicy", () => {
  it("succeeds on first attempt without retrying", async () => {
    const policy = new RetryPolicy({ maxRetries: 3, delay: 0 });
    const result = await policy.execute(async () => 42);
    assert.equal(result, 42);
  });

  it("retries and eventually succeeds", async () => {
    const policy = new RetryPolicy({ maxRetries: 3, delay: 0 });
    let attempts = 0;
    const result = await policy.execute(async () => {
      attempts++;
      if (attempts < 3) throw new Error("fail");
      return "ok";
    });
    assert.equal(result, "ok");
    assert.equal(attempts, 3);
  });

  it("throws after exceeding maxRetries", async () => {
    const policy = new RetryPolicy({ maxRetries: 2, delay: 0 });
    let attempts = 0;
    await assert.rejects(
      () => policy.execute(async () => { attempts++; throw new Error("always"); }),
      /always/
    );
    assert.equal(attempts, 3); // 1 initial + 2 retries
  });

  it("calls onRetry hook", async () => {
    const retries: number[] = [];
    const policy = new RetryPolicy({
      maxRetries: 2,
      delay: 0,
      onRetry: (_, attempt) => retries.push(attempt),
    });
    await assert.rejects(() =>
      policy.execute(async () => { throw new Error("x"); })
    );
    assert.deepEqual(retries, [1, 2]);
  });

  it("stops retrying when shouldRetry returns false", async () => {
    let attempts = 0;
    const policy = new RetryPolicy({
      maxRetries: 5,
      delay: 0,
      shouldRetry: (_err, attempt) => attempt < 2,
    });
    await assert.rejects(() =>
      policy.execute(async () => { attempts++; throw new Error("x"); })
    );
    assert.equal(attempts, 2); // stops after shouldRetry returns false
  });

  it("calcDelay returns fixed delay", () => {
    const policy = new RetryPolicy({ maxRetries: 3, delay: 100, strategy: "fixed" });
    assert.equal(policy.calcDelay(0), 100);
    assert.equal(policy.calcDelay(2), 100);
  });

  it("calcDelay returns exponential delay", () => {
    const policy = new RetryPolicy({ maxRetries: 3, delay: 100, strategy: "exponential", backoffBase: 2 });
    assert.equal(policy.calcDelay(0), 100);
    assert.equal(policy.calcDelay(1), 200);
    assert.equal(policy.calcDelay(2), 400);
  });

  it("calcDelay returns linear delay", () => {
    const policy = new RetryPolicy({ maxRetries: 3, delay: 100, strategy: "linear" });
    assert.equal(policy.calcDelay(0), 100);
    assert.equal(policy.calcDelay(1), 200);
    assert.equal(policy.calcDelay(2), 300);
  });
});
