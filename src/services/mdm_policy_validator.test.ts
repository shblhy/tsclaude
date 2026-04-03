import { describe, it, expect } from 'vitest';
import { MdmPolicyValidator, type MdmPolicy } from './mdm_policy_validator';

describe('MdmPolicyValidator', () => {
  const basePolicy: MdmPolicy = {
    allowedTools: ['Read', 'Glob', 'Grep'],
    deniedTools: ['Bash'],
    defaultMode: 'default',
    disableBypassPermissions: true,
    allowManagedRulesOnly: true,
  };

  it('validates a policy with all required fields', () => {
    const validator = new MdmPolicyValidator();
    const result = validator.validate(basePolicy);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('detects tool listed in both allowed and denied', () => {
    const policy: MdmPolicy = { ...basePolicy, allowedTools: ['Read', 'Bash'], deniedTools: ['Bash'] };
    const validator = new MdmPolicyValidator();
    const result = validator.validate(policy);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('Bash'))).toBe(true);
  });

  it('accepts valid defaultMode values (except bypass when disabled)', () => {
    const modesAllowed = ['default', 'acceptEdits', 'plan', 'dontAsk', 'auto'] as const;
    const validator = new MdmPolicyValidator();
    for (const mode of modesAllowed) {
      const result = validator.validate({ ...basePolicy, defaultMode: mode });
      expect(result.valid).toBe(true);
    }
    // bypassPermissions is invalid when disableBypassPermissions is true
    const resultBypass = validator.validate({ ...basePolicy, defaultMode: 'bypassPermissions' });
    expect(resultBypass.valid).toBe(false);
  });

  it('rejects invalid defaultMode', () => {
    const policy = { ...basePolicy, defaultMode: 'unknown' as never };
    const validator = new MdmPolicyValidator();
    const result = validator.validate(policy);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.toLowerCase().includes('mode'))).toBe(true);
  });

  it('disableBypassPermissions blocks bypassPermissions mode', () => {
    const policy: MdmPolicy = { ...basePolicy, disableBypassPermissions: true, defaultMode: 'bypassPermissions' };
    const validator = new MdmPolicyValidator();
    const result = validator.validate(policy);
    expect(result.valid).toBe(false);
  });

  it('merges policy over user settings, enforcing denial list', () => {
    const validator = new MdmPolicyValidator();
    const merged = validator.applyPolicy(basePolicy, { allowedTools: ['Bash'], defaultMode: 'bypassPermissions' });
    expect(merged.deniedTools).toContain('Bash');
    expect(merged.defaultMode).toBe('default'); // policy wins
  });

  it('reports which user settings were overridden', () => {
    const validator = new MdmPolicyValidator();
    const report = validator.overrideReport(basePolicy, { defaultMode: 'bypassPermissions' });
    expect(report.overridden).toContain('defaultMode');
  });

  it('handles empty policy fields gracefully', () => {
    const minimal: MdmPolicy = {};
    const validator = new MdmPolicyValidator();
    const result = validator.validate(minimal);
    expect(result.valid).toBe(true);
  });
});
