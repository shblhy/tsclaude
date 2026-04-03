/**
 * TDD: SlashCommand 解析器 + PlanModeManager 测试
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { parseSlashCommand, PlanModeManager } from './slash_command.js';

describe('parseSlashCommand', () => {
  it('returns null for empty string', () => {
    expect(parseSlashCommand('')).toBeNull();
  });

  it('returns null for non-slash input', () => {
    expect(parseSlashCommand('hello world')).toBeNull();
  });

  it('returns null for bare slash', () => {
    expect(parseSlashCommand('/')).toBeNull();
  });

  it('parses simple command without args', () => {
    const result = parseSlashCommand('/help');
    expect(result).toEqual({ commandName: 'help', args: '', isMcp: false });
  });

  it('parses command with args', () => {
    const result = parseSlashCommand('/compact summary of changes');
    expect(result).toEqual({
      commandName: 'compact',
      args: 'summary of changes',
      isMcp: false,
    });
  });

  it('parses hyphenated command names', () => {
    const result = parseSlashCommand('/clear-history');
    expect(result).toEqual({ commandName: 'clear-history', args: '', isMcp: false });
  });

  it('trims leading/trailing whitespace', () => {
    const result = parseSlashCommand('  /help  ');
    expect(result).toEqual({ commandName: 'help', args: '', isMcp: false });
  });

  it('parses MCP command', () => {
    const result = parseSlashCommand('/mcp:tool (MCP) some args');
    expect(result).toEqual({
      commandName: 'mcp:tool (MCP)',
      args: 'some args',
      isMcp: true,
    });
  });

  it('parses MCP command without args', () => {
    const result = parseSlashCommand('/mcp:mytool (MCP)');
    expect(result).toEqual({
      commandName: 'mcp:mytool (MCP)',
      args: '',
      isMcp: true,
    });
  });

  it('returns null for command starting with number', () => {
    expect(parseSlashCommand('/123command')).toBeNull();
  });

  it('handles command with only whitespace args', () => {
    const result = parseSlashCommand('/help   ');
    expect(result).toEqual({ commandName: 'help', args: '', isMcp: false });
  });
});

describe('PlanModeManager', () => {
  let manager: PlanModeManager;

  beforeEach(() => {
    manager = new PlanModeManager();
  });

  it('starts in normal mode', () => {
    expect(manager.isActive()).toBe(false);
    expect(manager.getMode()).toBe('normal');
  });

  it('can be enabled', () => {
    manager.enable();
    expect(manager.isActive()).toBe(true);
    expect(manager.getMode()).toBe('plan');
  });

  it('can be disabled', () => {
    manager.enable();
    manager.disable();
    expect(manager.isActive()).toBe(false);
    expect(manager.getMode()).toBe('normal');
  });

  it('can be toggled', () => {
    manager.toggle();
    expect(manager.isActive()).toBe(true);
    manager.toggle();
    expect(manager.isActive()).toBe(false);
  });

  it('can be reset', () => {
    manager.enable();
    manager.reset();
    expect(manager.isActive()).toBe(false);
  });

  it('returns empty system prompt addition in normal mode', () => {
    expect(manager.getSystemPromptAddition()).toBe('');
  });

  it('returns non-empty system prompt addition in plan mode', () => {
    manager.enable();
    const addition = manager.getSystemPromptAddition();
    expect(addition.length).toBeGreaterThan(0);
    expect(addition).toContain('plan');
  });

  it('formatStatus reflects current mode', () => {
    expect(manager.formatStatus()).toContain('normal');
    manager.enable();
    expect(manager.formatStatus()).toContain('plan');
  });
});
