import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SessionPauseResumeController } from "./session_pause_resume_controller.ts";

describe("SessionPauseResumeController", () => {
  it("starts in running state", () => {
    const ctrl = new SessionPauseResumeController();
    assert.equal(ctrl.state, "running");
  });

  it("pause transitions to paused state", () => {
    const ctrl = new SessionPauseResumeController();
    ctrl.pause();
    assert.equal(ctrl.state, "paused");
  });

  it("resume transitions back to running", () => {
    const ctrl = new SessionPauseResumeController();
    ctrl.pause();
    ctrl.resume();
    assert.equal(ctrl.state, "running");
  });

  it("isPaused returns true when paused", () => {
    const ctrl = new SessionPauseResumeController();
    ctrl.pause();
    assert.equal(ctrl.isPaused(), true);
  });

  it("isRunning returns true when running", () => {
    const ctrl = new SessionPauseResumeController();
    assert.equal(ctrl.isRunning(), true);
  });

  it("pause is idempotent", () => {
    const ctrl = new SessionPauseResumeController();
    ctrl.pause();
    ctrl.pause();
    assert.equal(ctrl.state, "paused");
  });

  it("resume is idempotent", () => {
    const ctrl = new SessionPauseResumeController();
    ctrl.resume();
    assert.equal(ctrl.state, "running");
  });

  it("records pause reason", () => {
    const ctrl = new SessionPauseResumeController();
    ctrl.pause("user request");
    assert.equal(ctrl.pauseReason, "user request");
  });

  it("clears pause reason on resume", () => {
    const ctrl = new SessionPauseResumeController();
    ctrl.pause("test");
    ctrl.resume();
    assert.equal(ctrl.pauseReason, null);
  });

  it("pauseCount increments on each pause", () => {
    const ctrl = new SessionPauseResumeController();
    ctrl.pause();
    ctrl.resume();
    ctrl.pause();
    assert.equal(ctrl.pauseCount, 2);
  });

  it("waitWhilePaused resolves immediately when running", async () => {
    const ctrl = new SessionPauseResumeController();
    await assert.doesNotReject(() => ctrl.waitWhilePaused());
  });

  it("waitWhilePaused resolves after resume", async () => {
    const ctrl = new SessionPauseResumeController();
    ctrl.pause();
    const waitPromise = ctrl.waitWhilePaused();
    ctrl.resume();
    await assert.doesNotReject(() => waitPromise);
  });

  it("lastPausedAt is null initially", () => {
    const ctrl = new SessionPauseResumeController();
    assert.equal(ctrl.lastPausedAt, null);
  });

  it("lastPausedAt is set after pause", () => {
    const ctrl = new SessionPauseResumeController();
    ctrl.pause();
    assert.ok(ctrl.lastPausedAt instanceof Date);
  });
});
