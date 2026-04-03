import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FeatureFlagManager } from "./feature_flag_manager.ts";

describe("FeatureFlagManager", () => {
  it("returns false for undefined flag", () => {
    const mgr = new FeatureFlagManager();
    assert.equal(mgr.isEnabled("unknown"), false);
  });

  it("returns default boolean value", () => {
    const mgr = new FeatureFlagManager();
    mgr.define({ key: "darkMode", defaultValue: true });
    assert.equal(mgr.isEnabled("darkMode"), true);
  });

  it("returns false for disabled flag", () => {
    const mgr = new FeatureFlagManager();
    mgr.define({ key: "beta", defaultValue: false });
    assert.equal(mgr.isEnabled("beta"), false);
  });

  it("user list rule allows matching user", () => {
    const mgr = new FeatureFlagManager();
    mgr.define({
      key: "alpha",
      defaultValue: false,
      rule: { type: "userList", userIds: ["user1", "user2"] },
    });
    assert.equal(mgr.isEnabled("alpha", "user1"), true);
    assert.equal(mgr.isEnabled("alpha", "user3"), false);
  });

  it("percentage 100 enables for all users", () => {
    const mgr = new FeatureFlagManager();
    mgr.define({
      key: "rollout",
      defaultValue: false,
      rule: { type: "percentage", percentage: 100 },
    });
    assert.equal(mgr.isEnabled("rollout", "anyUser"), true);
  });

  it("percentage 0 disables for all users", () => {
    const mgr = new FeatureFlagManager();
    mgr.define({
      key: "rollout",
      defaultValue: false,
      rule: { type: "percentage", percentage: 0 },
    });
    assert.equal(mgr.isEnabled("rollout", "anyUser"), false);
  });

  it("getValue returns default value", () => {
    const mgr = new FeatureFlagManager();
    mgr.define({ key: "theme", defaultValue: "dark" });
    assert.equal(mgr.getValue("theme"), "dark");
  });

  it("override changes flag value", () => {
    const mgr = new FeatureFlagManager();
    mgr.define({ key: "feature", defaultValue: false });
    mgr.override("feature", true);
    assert.equal(mgr.isEnabled("feature"), true);
  });

  it("remove deletes a flag", () => {
    const mgr = new FeatureFlagManager();
    mgr.define({ key: "f1", defaultValue: true });
    mgr.remove("f1");
    assert.equal(mgr.isEnabled("f1"), false);
  });

  it("listFlags returns all registered keys", () => {
    const mgr = new FeatureFlagManager();
    mgr.defineAll([
      { key: "a", defaultValue: true },
      { key: "b", defaultValue: false },
    ]);
    const flags = mgr.listFlags();
    assert.ok(flags.includes("a"));
    assert.ok(flags.includes("b"));
  });
});
