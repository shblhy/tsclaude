import { describe, it, expect, beforeEach } from 'vitest';
import { PlanModeGatekeeper } from './plan_mode_gatekeeper';

describe('PlanModeGatekeeper', () => {
  let gate: PlanModeGatekeeper;

  beforeEach(() => {
    gate = new PlanModeGatekeeper();
  });

  it('starts with plan mode disabled', () => {
    expect(gate.isPlanMode()).toBe(false);
  });

  it('enable sets plan mode active', () => {
    gate.enable();
    expect(gate.isPlanMode()).toBe(true);
  });

  it('disable turns plan mode off', () => {
    gate.enable();
    gate.disable();
    expect(gate.isPlanMode()).toBe(false);
  });

  it('allows read-only tools in plan mode', () => {
    gate.enable();
    expect(gate.allow('Read')).toBe(true);
    expect(gate.allow('Glob')).toBe(true);
    expect(gate.allow('Grep')).toBe(true);
    expect(gate.allow('ListFiles')).toBe(true);
  });

  it('blocks write tools in plan mode', () => {
    gate.enable();
    expect(gate.allow('Write')).toBe(false);
    expect(gate.allow('Edit')).toBe(false);
    expect(gate.allow('Bash')).toBe(false);
  });

  it('allows all tools when plan mode disabled', () => {
    expect(gate.allow('Write')).toBe(true);
    expect(gate.allow('Bash')).toBe(true);
    expect(gate.allow('Edit')).toBe(true);
  });

  it('checkAndThrow does not throw for read tools in plan mode', () => {
    gate.enable();
    expect(() => gate.checkAndThrow('Read')).not.toThrow();
  });

  it('checkAndThrow throws for write tools in plan mode', () => {
    gate.enable();
    expect(() => gate.checkAndThrow('Write')).toThrow(/plan mode/i);
  });

  it('blockedReason returns null when tool is allowed', () => {
    gate.enable();
    expect(gate.blockedReason('Grep')).toBeNull();
  });

  it('blockedReason returns string when tool is blocked', () => {
    gate.enable();
    const reason = gate.blockedReason('Edit');
    expect(reason).toContain('plan mode');
  });

  it('custom readonly tool list can be provided', () => {
    const custom = new PlanModeGatekeeper({ readOnlyTools: ['Read', 'MyCustomViewer'] });
    custom.enable();
    expect(custom.allow('MyCustomViewer')).toBe(true);
    expect(custom.allow('Write')).toBe(false);
  });

  it('stats tracks blocked attempts', () => {
    gate.enable();
    gate.allow('Write');
    gate.allow('Edit');
    gate.allow('Read');
    expect(gate.stats().blocked).toBe(2);
    expect(gate.stats().allowed).toBe(1);
  });
});
