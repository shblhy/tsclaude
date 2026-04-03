import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MdmEnterpriseEnforcer } from "./mdm_enterprise_enforcer.ts";

describe("MdmEnterpriseEnforcer", () => {
  it("allows everything when no policy loaded", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    assert.equal(enforcer.isToolAllowed("Bash"), true);
    assert.equal(enforcer.isToolAllowed("Edit"), true);
  });

  it("allows all tools by default when policy has no tool restrictions", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    enforcer.loadPolicy({ permissions: {} });
    assert.equal(enforcer.isToolAllowed("Bash"), true);
  });

  it("blocks tool when in deny list", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    enforcer.loadPolicy({
      permissions: { deny: ["Bash"] },
    });
    assert.equal(enforcer.isToolAllowed("Bash"), false);
    assert.equal(enforcer.isToolAllowed("Read"), true);
  });

  it("allows only tools in allowlist when specified", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    enforcer.loadPolicy({
      permissions: { allow: ["Read", "Glob"] },
    });
    assert.equal(enforcer.isToolAllowed("Read"), true);
    assert.equal(enforcer.isToolAllowed("Glob"), true);
    assert.equal(enforcer.isToolAllowed("Bash"), false);
  });

  it("deny overrides allow", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    enforcer.loadPolicy({
      permissions: { allow: ["Bash", "Read"], deny: ["Bash"] },
    });
    assert.equal(enforcer.isToolAllowed("Bash"), false);
    assert.equal(enforcer.isToolAllowed("Read"), true);
  });

  it("disableBypassPermissionsMode prevents bypass mode", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    enforcer.loadPolicy({ disableBypassPermissionsMode: true });
    assert.equal(enforcer.isModeAllowed("bypassPermissions"), false);
    assert.equal(enforcer.isModeAllowed("default"), true);
  });

  it("isModeAllowed allows all modes when no policy restriction", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    assert.equal(enforcer.isModeAllowed("bypassPermissions"), true);
    assert.equal(enforcer.isModeAllowed("plan"), true);
  });

  it("allowManagedPermissionRulesOnly enforced", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    enforcer.loadPolicy({ allowManagedPermissionRulesOnly: true });
    assert.equal(enforcer.allowManagedPermissionRulesOnly, true);
  });

  it("allowManagedPermissionRulesOnly defaults false", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    assert.equal(enforcer.allowManagedPermissionRulesOnly, false);
  });

  it("hasPolicy returns false before loading", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    assert.equal(enforcer.hasPolicy, false);
  });

  it("hasPolicy returns true after loading", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    enforcer.loadPolicy({});
    assert.equal(enforcer.hasPolicy, true);
  });

  it("defaultMode returns policy default mode", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    enforcer.loadPolicy({ permissions: { defaultMode: "plan" } });
    assert.equal(enforcer.defaultMode, "plan");
  });

  it("defaultMode returns null when not set", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    assert.equal(enforcer.defaultMode, null);
  });

  it("validateConfig returns violations for blocked tools", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    enforcer.loadPolicy({ permissions: { deny: ["Bash"] } });
    const violations = enforcer.validateConfig({ allowedTools: ["Bash", "Read"] });
    assert.equal(violations.length, 1);
    assert.ok(violations[0].includes("Bash"));
  });

  it("validateConfig returns empty when no violations", () => {
    const enforcer = new MdmEnterpriseEnforcer();
    enforcer.loadPolicy({ permissions: { deny: ["Bash"] } });
    const violations = enforcer.validateConfig({ allowedTools: ["Read", "Glob"] });
    assert.equal(violations.length, 0);
  });
});
