/**
 * TDD 测试：MdmPolicyEnforcer
 *
 * 对应 Claude Code 的 policySettings 企业 MDM 机制：
 * 读取企业强制策略，不可被用户配置覆盖，
 * 支持 7 个企业强制开关的验证与执行。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MdmPolicyEnforcer, type MdmPolicy } from './mdm_policy_enforcer.js';

const makePolicy = (overrides: Partial<MdmPolicy> = {}): MdmPolicy => ({
  allowedTools: undefined,
  deniedTools: undefined,
  defaultPermissionMode: undefined,
  disableBypassPermissionsMode: false,
  allowManagedPermissionRulesOnly: false,
  disableNonEssentialTraffic: false,
  forceApprovalForAllBashCommands: false,
  ...overrides,
});

describe('MdmPolicyEnforcer', () => {
  // ── load & isActive ──────────────────────────────────────────────────────────

  it('isActive returns false with empty policy', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy());
    assert.equal(enforcer.isActive(), false);
  });

  it('isActive returns true when any restriction is set', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy({ disableBypassPermissionsMode: true }));
    assert.equal(enforcer.isActive(), true);
  });

  it('isActive returns true when allowedTools list is set', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy({ allowedTools: ['Read', 'Glob'] }));
    assert.equal(enforcer.isActive(), true);
  });

  // ── isToolAllowed ─────────────────────────────────────────────────────────────

  it('allows any tool when no allowedTools or deniedTools', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy());
    assert.equal(enforcer.isToolAllowed('Bash'), true);
    assert.equal(enforcer.isToolAllowed('Read'), true);
  });

  it('allows only whitelisted tools when allowedTools is set', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy({ allowedTools: ['Read', 'Glob'] }));
    assert.equal(enforcer.isToolAllowed('Read'), true);
    assert.equal(enforcer.isToolAllowed('Bash'), false);
  });

  it('denies blocked tools when deniedTools is set', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy({ deniedTools: ['Bash', 'Write'] }));
    assert.equal(enforcer.isToolAllowed('Bash'), false);
    assert.equal(enforcer.isToolAllowed('Read'), true);
  });

  it('deny list takes precedence over allow list', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy({
      allowedTools: ['Read', 'Bash'],
      deniedTools: ['Bash'],
    }));
    assert.equal(enforcer.isToolAllowed('Bash'), false);
    assert.equal(enforcer.isToolAllowed('Read'), true);
  });

  // ── isBypassPermissionsAllowed ────────────────────────────────────────────────

  it('bypass permissions allowed when flag is false', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy({ disableBypassPermissionsMode: false }));
    assert.equal(enforcer.isBypassPermissionsAllowed(), true);
  });

  it('bypass permissions disallowed when flag is true', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy({ disableBypassPermissionsMode: true }));
    assert.equal(enforcer.isBypassPermissionsAllowed(), false);
  });

  // ── effectivePermissionMode ───────────────────────────────────────────────────

  it('returns defaultPermissionMode when set', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy({ defaultPermissionMode: 'plan' }));
    assert.equal(enforcer.effectivePermissionMode(), 'plan');
  });

  it('returns null when defaultPermissionMode not set', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy());
    assert.equal(enforcer.effectivePermissionMode(), null);
  });

  // ── requiresBashApproval ──────────────────────────────────────────────────────

  it('requiresBashApproval reflects forceApprovalForAllBashCommands', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy({ forceApprovalForAllBashCommands: true }));
    assert.equal(enforcer.requiresBashApproval(), true);
  });

  it('requiresBashApproval is false by default', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy());
    assert.equal(enforcer.requiresBashApproval(), false);
  });

  // ── summary ───────────────────────────────────────────────────────────────────

  it('summary lists active restrictions', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy({
      disableBypassPermissionsMode: true,
      forceApprovalForAllBashCommands: true,
    }));
    const summary = enforcer.summary();
    assert.ok(Array.isArray(summary));
    assert.ok(summary.length >= 2);
  });

  it('summary is empty when no restrictions active', () => {
    const enforcer = new MdmPolicyEnforcer(makePolicy());
    assert.deepEqual(enforcer.summary(), []);
  });
});
