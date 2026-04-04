import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TokenBucketRateLimiter } from "./token_bucket_rate_limiter.js";

describe("TokenBucketRateLimiter", () => {
  it("allows requests within capacity", () => {
    const limiter = new TokenBucketRateLimiter({ capacity: 5, refillRate: 1 });
    assert.equal(limiter.tryConsume(3), true);
    assert.equal(limiter.available(), 2);
  });

  it("denies requests exceeding available tokens", () => {
    const limiter = new TokenBucketRateLimiter({ capacity: 3, refillRate: 1 });
    assert.equal(limiter.tryConsume(3), true);
    assert.equal(limiter.tryConsume(1), false);
  });

  it("refills tokens over time", () => {
    const limiter = new TokenBucketRateLimiter({ capacity: 5, refillRate: 2 });
    limiter.tryConsume(5);
    assert.equal(limiter.available(), 0);
    limiter.advanceTime(3000);
    assert.ok(limiter.available() >= 5);
  });

  it("does not exceed capacity on refill", () => {
    const limiter = new TokenBucketRateLimiter({ capacity: 5, refillRate: 10 });
    limiter.advanceTime(5000);
    assert.equal(limiter.available(), 5);
  });

  it("tryConsume defaults to 1 token", () => {
    const limiter = new TokenBucketRateLimiter({ capacity: 3, refillRate: 1 });
    limiter.tryConsume();
    assert.equal(limiter.available(), 2);
  });

  it("reset restores full capacity", () => {
    const limiter = new TokenBucketRateLimiter({ capacity: 4, refillRate: 1 });
    limiter.tryConsume(4);
    limiter.reset();
    assert.equal(limiter.available(), 4);
  });
});
