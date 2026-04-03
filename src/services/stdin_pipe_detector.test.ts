import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { StdinPipeDetector } from "./stdin_pipe_detector.ts";

describe("StdinPipeDetector", () => {
  it("reports isInteractive based on injected flag", () => {
    const det = new StdinPipeDetector({ isTTY: true });
    assert.equal(det.isInteractive(), true);
  });

  it("reports non-interactive when isTTY is false", () => {
    const det = new StdinPipeDetector({ isTTY: false });
    assert.equal(det.isInteractive(), false);
  });

  it("isPiped returns true when not a TTY", () => {
    const det = new StdinPipeDetector({ isTTY: false });
    assert.equal(det.isPiped(), true);
  });

  it("isPiped returns false when TTY", () => {
    const det = new StdinPipeDetector({ isTTY: true });
    assert.equal(det.isPiped(), false);
  });

  it("mode is 'pipe' when not TTY", () => {
    const det = new StdinPipeDetector({ isTTY: false });
    assert.equal(det.mode, "pipe");
  });

  it("mode is 'interactive' when TTY", () => {
    const det = new StdinPipeDetector({ isTTY: true });
    assert.equal(det.mode, "interactive");
  });

  it("hasStdinData reports true when stdin data flag set", () => {
    const det = new StdinPipeDetector({ isTTY: false, hasData: true });
    assert.equal(det.hasStdinData(), true);
  });

  it("hasStdinData reports false by default", () => {
    const det = new StdinPipeDetector({ isTTY: false });
    assert.equal(det.hasStdinData(), false);
  });

  it("shouldReadStdin when piped and has data", () => {
    const det = new StdinPipeDetector({ isTTY: false, hasData: true });
    assert.equal(det.shouldReadStdin(), true);
  });

  it("shouldReadStdin false when interactive", () => {
    const det = new StdinPipeDetector({ isTTY: true, hasData: true });
    assert.equal(det.shouldReadStdin(), false);
  });

  it("shouldReadStdin false when piped but no data", () => {
    const det = new StdinPipeDetector({ isTTY: false, hasData: false });
    assert.equal(det.shouldReadStdin(), false);
  });

  it("summary describes the detection result", () => {
    const det = new StdinPipeDetector({ isTTY: false, hasData: true });
    const s = det.summary();
    assert.ok(s.length > 0);
    assert.ok(s.includes("pipe") || s.includes("stdin"));
  });
});
