import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CircuitBreaker } from "./circuit_breaker.ts";

describe("CircuitBreaker", () => {
  it("starts in CLOSED state", () => {
    const cb = new CircuitBreaker({ failureThreshold: 3, recoveryTimeout: 1000 });
    assert.equal(cb.getState(), "CLOSED");
  });

  it("allows successful calls in CLOSED state", async () => {
    const cb = new CircuitBreaker({ failureThreshold: 3, recoveryTimeout: 1000 });
    const result = await cb.execute(async () => 42);
    assert.equal(result, 42);
    assert.equal(cb.getState(), "CLOSED");
  });

  it("opens after reaching failure threshold", async () => {
    const cb = new CircuitBreaker({ failureThreshold: 2, recoveryTimeout: 1000 });
    const fail = async () => { throw new Error("fail"); };
    await assert.rejects(() => cb.execute(fail));
    await assert.rejects(() => cb.execute(fail));
    assert.equal(cb.getState(), "OPEN");
  });

  it("rejects immediately when OPEN", async () => {
    const cb = new CircuitBreaker({ failureThreshold: 1, recoveryTimeout: 60000 });
    const fail = async () => { throw new Error("fail"); };
    await assert.rejects(() => cb.execute(fail));
    assert.equal(cb.getState(), "OPEN");
    await assert.rejects(
      () => cb.execute(async () => 1),
      /CircuitBreaker is OPEN/
    );
  });

  it("transitions to HALF_OPEN after recovery timeout", async () => {
    const cb = new CircuitBreaker({ failureThreshold: 1, recoveryTimeout: 10 });
    await assert.rejects(() => cb.execute(async () => { throw new Error(); }));
    assert.equal(cb.getState(), "OPEN");
    await new Promise(r => setTimeout(r, 20));
    assert.equal(cb.getState(), "HALF_OPEN");
  });

  it("closes after successful probe in HALF_OPEN", async () => {
    const cb = new CircuitBreaker({ failureThreshold: 1, recoveryTimeout: 10, halfOpenMaxRequests: 1 });
    await assert.rejects(() => cb.execute(async () => { throw new Error(); }));
    await new Promise(r => setTimeout(r, 20));
    assert.equal(cb.getState(), "HALF_OPEN");
    await cb.execute(async () => "ok");
    assert.equal(cb.getState(), "CLOSED");
  });

  it("resets failure count", () => {
    const cb = new CircuitBreaker({ failureThreshold: 2, recoveryTimeout: 1000 });
    cb.reset();
    assert.equal(cb.getState(), "CLOSED");
    assert.equal(cb.getFailureCount(), 0);
  });

  it("tracks failure count", async () => {
    const cb = new CircuitBreaker({ failureThreshold: 5, recoveryTimeout: 1000 });
    const fail = async () => { throw new Error("fail"); };
    await assert.rejects(() => cb.execute(fail));
    await assert.rejects(() => cb.execute(fail));
    assert.equal(cb.getFailureCount(), 2);
  });
});
