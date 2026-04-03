import { describe, it, expect } from 'vitest';
import { AgentModeDetector, AgentMode } from './agent_mode_detector.js';

describe('AgentModeDetector', () => {
  it('should detect default mode', () => {
    const detector = new AgentModeDetector();
    expect(detector.detect({})).toBe(AgentMode.Default);
  });

  it('should detect acceptEdits mode', () => {
    const detector = new AgentModeDetector();
    expect(detector.detect({ mode: 'acceptEdits' })).toBe(AgentMode.AcceptEdits);
  });

  it('should detect plan mode', () => {
    const detector = new AgentModeDetector();
    expect(detector.detect({ mode: 'plan' })).toBe(AgentMode.Plan);
  });

  it('should detect bypassPermissions mode', () => {
    const detector = new AgentModeDetector();
    expect(detector.detect({ mode: 'bypassPermissions' })).toBe(AgentMode.BypassPermissions);
  });

  it('should detect auto mode', () => {
    const detector = new AgentModeDetector();
    expect(detector.detect({ mode: 'auto' })).toBe(AgentMode.Auto);
  });

  it('should return default for unknown mode string', () => {
    const detector = new AgentModeDetector();
    expect(detector.detect({ mode: 'unknown_mode' as any })).toBe(AgentMode.Default);
  });

  it('should check if mode allows file writes', () => {
    const detector = new AgentModeDetector();
    expect(detector.allowsFileWrites(AgentMode.AcceptEdits)).toBe(true);
    expect(detector.allowsFileWrites(AgentMode.BypassPermissions)).toBe(true);
    expect(detector.allowsFileWrites(AgentMode.Plan)).toBe(false);
  });

  it('should check if mode requires user confirmation for bash', () => {
    const detector = new AgentModeDetector();
    expect(detector.requiresBashConfirmation(AgentMode.Default)).toBe(true);
    expect(detector.requiresBashConfirmation(AgentMode.AcceptEdits)).toBe(true);
    expect(detector.requiresBashConfirmation(AgentMode.BypassPermissions)).toBe(false);
    expect(detector.requiresBashConfirmation(AgentMode.Auto)).toBe(false);
  });

  it('should check if plan mode is read-only', () => {
    const detector = new AgentModeDetector();
    expect(detector.isReadOnly(AgentMode.Plan)).toBe(true);
    expect(detector.isReadOnly(AgentMode.Default)).toBe(false);
    expect(detector.isReadOnly(AgentMode.BypassPermissions)).toBe(false);
  });

  it('should list all available modes', () => {
    const detector = new AgentModeDetector();
    const modes = detector.availableModes();
    expect(modes).toContain(AgentMode.Default);
    expect(modes).toContain(AgentMode.Plan);
    expect(modes).toContain(AgentMode.AcceptEdits);
    expect(modes.length).toBeGreaterThan(3);
  });
});
