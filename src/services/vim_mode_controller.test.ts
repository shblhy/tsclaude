import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { VimModeController } from "./vim_mode_controller.ts";

describe("VimModeController", () => {
  it("starts in INSERT mode by default", () => {
    const ctrl = new VimModeController();
    assert.equal(ctrl.mode, "INSERT");
  });

  it("pressing Escape from INSERT switches to NORMAL", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape");
    assert.equal(ctrl.mode, "NORMAL");
  });

  it("pressing i from NORMAL switches to INSERT", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape"); // NORMAL
    ctrl.handleKey("i");
    assert.equal(ctrl.mode, "INSERT");
  });

  it("pressing a from NORMAL switches to INSERT (append)", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape");
    ctrl.handleKey("a");
    assert.equal(ctrl.mode, "INSERT");
  });

  it("pressing v from NORMAL switches to VISUAL", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape");
    ctrl.handleKey("v");
    assert.equal(ctrl.mode, "VISUAL");
  });

  it("pressing Escape from VISUAL returns to NORMAL", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape"); // NORMAL
    ctrl.handleKey("v"); // VISUAL
    ctrl.handleKey("Escape"); // NORMAL
    assert.equal(ctrl.mode, "NORMAL");
  });

  it("pressing : from NORMAL enters COMMAND mode", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape");
    ctrl.handleKey(":");
    assert.equal(ctrl.mode, "COMMAND");
  });

  it("pressing Escape from COMMAND returns to NORMAL", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape"); // NORMAL
    ctrl.handleKey(":"); // COMMAND
    ctrl.handleKey("Escape"); // NORMAL
    assert.equal(ctrl.mode, "NORMAL");
  });

  it("tracks mode change history", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape");
    ctrl.handleKey("v");
    assert.deepEqual(ctrl.history, ["INSERT", "NORMAL", "VISUAL"]);
  });

  it("modeChangeCount increments on each transition", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape");
    ctrl.handleKey("i");
    assert.equal(ctrl.modeChangeCount, 2);
  });

  it("isNormalMode returns true when in NORMAL", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape");
    assert.equal(ctrl.isNormalMode(), true);
    assert.equal(ctrl.isInsertMode(), false);
  });

  it("isInsertMode returns true when in INSERT", () => {
    const ctrl = new VimModeController();
    assert.equal(ctrl.isInsertMode(), true);
  });

  it("reset returns to INSERT mode and clears history", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape");
    ctrl.reset();
    assert.equal(ctrl.mode, "INSERT");
    assert.deepEqual(ctrl.history, ["INSERT"]);
    assert.equal(ctrl.modeChangeCount, 0);
  });

  it("ignores unknown keys in NORMAL mode without throwing", () => {
    const ctrl = new VimModeController();
    ctrl.handleKey("Escape");
    assert.doesNotThrow(() => ctrl.handleKey("z"));
    assert.equal(ctrl.mode, "NORMAL");
  });
});
