import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PermissionModeNegotiator, PermissionMode } from "./permission_mode_negotiator.ts";

describe("PermissionModeNegotiator", () => {
  it("defaults to default mode", () => {
    const n = new PermissionModeNegotiator();
    assert.equal(n.currentMode(), "default");
  });

  it("negotiates to bypassPermissions when flag is set", () => {
    const n = new PermissionModeNegotiator();
    n.applyFlagSetting("bypassPermissions");
    assert.equal(n.currentMode(), "bypassPermissions");
  });

  it("policy setting overrides flag setting", () => {
    const n = new PermissionModeNegotiator();
    n.applyFlagSetting("bypassPermissions");
    n.applyPolicySetting("default");
    assert.equal(n.currentMode(), "default");
  });

  it("flag setting overrides user setting", () => {
    const n = new PermissionModeNegotiator();
    n.applyUserSetting("acceptEdits");
    n.applyFlagSetting("plan");
    assert.equal(n.currentMode(), "plan");
  });

  it("user setting overrides project setting", () => {
    const n = new PermissionModeNegotiator();
    n.applyProjectSetting("bypassPermissions");
    n.applyUserSetting("dontAsk");
    assert.equal(n.currentMode(), "dontAsk");
  });

  it("project setting used when no higher priority", () => {
    const n = new PermissionModeNegotiator();
    n.applyProjectSetting("acceptEdits");
    assert.equal(n.currentMode(), "acceptEdits");
  });

  it("disableBypassPermissions blocks bypassPermissions mode", () => {
    const n = new PermissionModeNegotiator({ disableBypassPermissions: true });
    n.applyFlagSetting("bypassPermissions");
    assert.equal(n.currentMode(), "default");
  });

  it("disableBypassPermissions does not block other modes", () => {
    const n = new PermissionModeNegotiator({ disableBypassPermissions: true });
    n.applyFlagSetting("acceptEdits");
    assert.equal(n.currentMode(), "acceptEdits");
  });

  it("all valid modes are accepted", () => {
    const modes: PermissionMode[] = ["default", "acceptEdits", "plan", "bypassPermissions", "dontAsk", "auto"];
    for (const mode of modes) {
      const n = new PermissionModeNegotiator();
      n.applyFlagSetting(mode);
      if (mode !== "bypassPermissions") {
        assert.equal(n.currentMode(), mode);
      }
    }
  });

  it("effectiveSource returns the winning priority level", () => {
    const n = new PermissionModeNegotiator();
    n.applyProjectSetting("acceptEdits");
    assert.equal(n.effectiveSource(), "project");
    n.applyUserSetting("plan");
    assert.equal(n.effectiveSource(), "user");
    n.applyFlagSetting("auto");
    assert.equal(n.effectiveSource(), "flag");
    n.applyPolicySetting("default");
    assert.equal(n.effectiveSource(), "policy");
  });

  it("reset clears all settings back to default", () => {
    const n = new PermissionModeNegotiator();
    n.applyFlagSetting("auto");
    n.reset();
    assert.equal(n.currentMode(), "default");
    assert.equal(n.effectiveSource(), "default");
  });

  it("isPermissive returns true for auto and bypassPermissions", () => {
    const n = new PermissionModeNegotiator();
    n.applyFlagSetting("auto");
    assert.equal(n.isPermissive(), true);

    const n2 = new PermissionModeNegotiator();
    n2.applyFlagSetting("acceptEdits");
    assert.equal(n2.isPermissive(), false);
  });

  it("isReadOnly returns true for plan mode", () => {
    const n = new PermissionModeNegotiator();
    n.applyFlagSetting("plan");
    assert.equal(n.isReadOnly(), true);

    const n2 = new PermissionModeNegotiator();
    n2.applyFlagSetting("default");
    assert.equal(n2.isReadOnly(), false);
  });
});
