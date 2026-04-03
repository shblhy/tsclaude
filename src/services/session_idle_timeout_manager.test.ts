import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SessionIdleTimeoutManager } from "./session_idle_timeout_manager.js";

describe("SessionIdleTimeoutManager", () => {
  it("starts in active state", () => {
    const m = new SessionIdleTimeoutManager(60_000);
    assert.equal(m.isIdle, false);
  });

  it("timeoutMs returns configured value", () => {
    const m = new SessionIdleTimeoutManager(30_000);
    assert.equal(m.timeoutMs, 30_000);
  });

  it("touch resets the idle timer", () => {
    const m = new SessionIdleTimeoutManager(60_000);
    m.touch();
    assert.equal(m.isIdle, false);
  });

  it("idleSinceMs is 0 just after touch", () => {
    const m = new SessionIdleTimeoutManager(60_000);
    m.touch();
    assert.ok(m.idleSinceMs < 50);
  });

  it("forceIdle marks session as idle", () => {
    const m = new SessionIdleTimeoutManager(60_000);
    m.forceIdle();
    assert.equal(m.isIdle, true);
  });

  it("touch after forceIdle returns to active", () => {
    const m = new SessionIdleTimeoutManager(60_000);
    m.forceIdle();
    m.touch();
    assert.equal(m.isIdle, false);
  });

  it("onIdle callback fires when forceIdle called", () => {
    const m = new SessionIdleTimeoutManager(60_000);
    let fired = false;
    m.onIdle(() => { fired = true; });
    m.forceIdle();
    assert.equal(fired, true);
  });

  it("onIdle callback does not fire before idle", () => {
    const m = new SessionIdleTimeoutManager(60_000);
    let fired = false;
    m.onIdle(() => { fired = true; });
    m.touch();
    assert.equal(fired, false);
  });

  it("onResume callback fires when touch reactivates", () => {
    const m = new SessionIdleTimeoutManager(60_000);
    let resumed = false;
    m.onResume(() => { resumed = true; });
    m.forceIdle();
    m.touch();
    assert.equal(resumed, true);
  });

  it("setTimeoutMs updates the timeout", () => {
    const m = new SessionIdleTimeoutManager(60_000);
    m.setTimeoutMs(120_000);
    assert.equal(m.timeoutMs, 120_000);
  });

  it("idleCount increments on each forceIdle", () => {
    const m = new SessionIdleTimeoutManager(60_000);
    m.forceIdle(); m.touch(); m.forceIdle();
    assert.equal(m.idleCount, 2);
  });
});
