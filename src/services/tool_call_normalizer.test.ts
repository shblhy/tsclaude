import { describe, it, expect } from 'vitest';
import { ToolCallNormalizer } from './tool_call_normalizer.js';

describe('ToolCallNormalizer', () => {
  it('should normalize a basic tool call', () => {
    const normalizer = new ToolCallNormalizer();
    const raw = {
      type: 'tool_use',
      id: 'call_123',
      name: 'Read',
      input: { file_path: '/tmp/test.ts' },
    };
    const normalized = normalizer.normalize(raw);
    expect(normalized.id).toBe('call_123');
    expect(normalized.name).toBe('Read');
    expect(normalized.input).toEqual({ file_path: '/tmp/test.ts' });
  });

  it('should generate id if missing', () => {
    const normalizer = new ToolCallNormalizer();
    const raw = { type: 'tool_use', name: 'Bash', input: { command: 'ls' } };
    const normalized = normalizer.normalize(raw);
    expect(normalized.id).toBeTruthy();
    expect(normalized.id.length).toBeGreaterThan(4);
  });

  it('should normalize tool name to PascalCase', () => {
    const normalizer = new ToolCallNormalizer();
    const raw = { type: 'tool_use', id: 'x', name: 'read', input: {} };
    const normalized = normalizer.normalize(raw);
    expect(normalized.name).toBe('Read');
  });

  it('should preserve already PascalCase name', () => {
    const normalizer = new ToolCallNormalizer();
    const raw = { type: 'tool_use', id: 'x', name: 'WebFetch', input: {} };
    const normalized = normalizer.normalize(raw);
    expect(normalized.name).toBe('WebFetch');
  });

  it('should parse JSON string input', () => {
    const normalizer = new ToolCallNormalizer();
    const raw = {
      type: 'tool_use',
      id: 'x',
      name: 'Bash',
      input: '{"command":"ls"}',
    };
    const normalized = normalizer.normalize(raw);
    expect(normalized.input).toEqual({ command: 'ls' });
  });

  it('should return empty object for null input', () => {
    const normalizer = new ToolCallNormalizer();
    const raw = { type: 'tool_use', id: 'x', name: 'Bash', input: null };
    const normalized = normalizer.normalize(raw);
    expect(normalized.input).toEqual({});
  });

  it('should detect read-only tools', () => {
    const normalizer = new ToolCallNormalizer();
    expect(normalizer.isReadOnly('Read')).toBe(true);
    expect(normalizer.isReadOnly('Glob')).toBe(true);
    expect(normalizer.isReadOnly('Grep')).toBe(true);
    expect(normalizer.isReadOnly('Bash')).toBe(false);
    expect(normalizer.isReadOnly('Write')).toBe(false);
  });

  it('should detect concurrency-safe tools', () => {
    const normalizer = new ToolCallNormalizer();
    expect(normalizer.isConcurrencySafe('Read')).toBe(true);
    expect(normalizer.isConcurrencySafe('Bash')).toBe(false);
  });

  it('should validate required fields present', () => {
    const normalizer = new ToolCallNormalizer();
    const valid = { type: 'tool_use', id: 'x', name: 'Bash', input: {} };
    expect(normalizer.isValid(valid)).toBe(true);
    expect(normalizer.isValid({ type: 'tool_use' } as any)).toBe(false);
  });

  it('should normalize batch of tool calls', () => {
    const normalizer = new ToolCallNormalizer();
    const calls = [
      { type: 'tool_use', id: 'a', name: 'read', input: {} },
      { type: 'tool_use', id: 'b', name: 'Write', input: {} },
    ];
    const results = normalizer.normalizeAll(calls);
    expect(results).toHaveLength(2);
    expect(results[0].name).toBe('Read');
  });
});
