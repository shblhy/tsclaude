/**
 * MDMPolicyLoader 单元测试
 * TDD: 先写测试
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  MDMPolicyLoader,
  type MDMPolicy,
  type MDMPermissions,
} from './mdm_policy_loader.js';

describe('MDMPolicyLoader', () => {
  let loader: MDMPolicyLoader;

  beforeEach(() => {
    loader = new MDMPolicyLoader();
  });

  describe('loadPolicy', () => {
    it('returns null when no policy is set', () => {
      const policy = loader.loadPolicy();
      expect(policy).toBeNull();
    });

    it('loads policy from direct object', () => {
      const policy: MDMPolicy = {
        permissions: {
          allow: ['Read', 'Glob'],
          deny: ['Bash(rm:*)'],
          defaultMode: 'default',
        },
      };
      loader.setPolicy(policy);
      expect(loader.loadPolicy()).toEqual(policy);
    });

    it('returns cached policy on repeated calls', () => {
      const policy: MDMPolicy = {
        permissions: { allow: ['Read'], deny: [], defaultMode: 'default' },
      };
      loader.setPolicy(policy);
      const first = loader.loadPolicy();
      const second = loader.loadPolicy();
      expect(first).toBe(second);
    });
  });

  describe('isEnforced', () => {
    it('returns false when no policy loaded', () => {
      expect(loader.isEnforced()).toBe(false);
    });

    it('returns true when policy is loaded', () => {
      loader.setPolicy({
        permissions: { allow: [], deny: [], defaultMode: 'default' },
      });
      expect(loader.isEnforced()).toBe(true);
    });
  });

  describe('getPermissions', () => {
    it('returns null when no policy', () => {
      expect(loader.getPermissions()).toBeNull();
    });

    it('returns policy permissions', () => {
      const perms: MDMPermissions = {
        allow: ['Read', 'Glob', 'Grep'],
        deny: ['Bash(rm:*)', 'Bash(curl:*)'],
        defaultMode: 'plan',
      };
      loader.setPolicy({ permissions: perms });
      expect(loader.getPermissions()).toEqual(perms);
    });
  });

  describe('enterprise flags', () => {
    it('disableBypassPermissionsMode defaults to false', () => {
      loader.setPolicy({
        permissions: { allow: [], deny: [], defaultMode: 'default' },
      });
      expect(loader.disableBypassPermissionsMode()).toBe(false);
    });

    it('reads disableBypassPermissionsMode flag', () => {
      loader.setPolicy({
        permissions: { allow: [], deny: [], defaultMode: 'default' },
        disableBypassPermissionsMode: true,
      });
      expect(loader.disableBypassPermissionsMode()).toBe(true);
    });

    it('allowManagedPermissionRulesOnly defaults to false', () => {
      loader.setPolicy({
        permissions: { allow: [], deny: [], defaultMode: 'default' },
      });
      expect(loader.allowManagedPermissionRulesOnly()).toBe(false);
    });

    it('reads allowManagedPermissionRulesOnly flag', () => {
      loader.setPolicy({
        permissions: { allow: [], deny: [], defaultMode: 'default' },
        allowManagedPermissionRulesOnly: true,
      });
      expect(loader.allowManagedPermissionRulesOnly()).toBe(true);
    });

    it('disableAllNetworkAccess defaults to false', () => {
      loader.setPolicy({
        permissions: { allow: [], deny: [], defaultMode: 'default' },
      });
      expect(loader.disableAllNetworkAccess()).toBe(false);
    });

    it('reads disableAllNetworkAccess flag', () => {
      loader.setPolicy({
        permissions: { allow: [], deny: [], defaultMode: 'default' },
        disableAllNetworkAccess: true,
      });
      expect(loader.disableAllNetworkAccess()).toBe(true);
    });
  });

  describe('clearPolicy', () => {
    it('clears loaded policy', () => {
      loader.setPolicy({
        permissions: { allow: [], deny: [], defaultMode: 'default' },
      });
      loader.clearPolicy();
      expect(loader.loadPolicy()).toBeNull();
      expect(loader.isEnforced()).toBe(false);
    });
  });

  describe('mergeWithSettings', () => {
    it('returns settings unchanged when no MDM policy', () => {
      const settings = { model: 'claude-3-5-sonnet', defaultMode: 'default' };
      expect(loader.mergeWithSettings(settings)).toEqual(settings);
    });

    it('overrides defaultMode with MDM policy', () => {
      loader.setPolicy({
        permissions: { allow: [], deny: [], defaultMode: 'plan' },
      });
      const settings = { defaultMode: 'default' };
      const merged = loader.mergeWithSettings(settings);
      expect(merged.defaultMode).toBe('plan');
    });

    it('adds MDM deny rules on top of settings', () => {
      loader.setPolicy({
        permissions: {
          allow: ['Read'],
          deny: ['Bash(rm:*)'],
          defaultMode: 'default',
        },
      });
      const settings = { deny: ['Bash(curl:*)'] };
      const merged = loader.mergeWithSettings(settings) as { deny: string[] };
      expect(merged.deny).toContain('Bash(rm:*)');
      expect(merged.deny).toContain('Bash(curl:*)');
    });
  });
});
