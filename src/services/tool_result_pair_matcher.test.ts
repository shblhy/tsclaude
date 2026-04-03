import { describe, it, expect } from 'vitest';
import { ToolResultPairMatcher } from './tool_result_pair_matcher.js';

describe('ToolResultPairMatcher', () => {
  it('should detect paired tool call and result', () => {
    const matcher = new ToolResultPairMatcher();
    const messages = [
      { role: 'assistant', content: [{ type: 'tool_use', id: 'call_1', name: 'Read', input: {} }] },
      { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'call_1', content: 'file content' }] },
    ];
    expect(matcher.isWellPaired(messages)).toBe(true);
  });

  it('should detect unpaired tool call (missing result)', () => {
    const matcher = new ToolResultPairMatcher();
    const messages = [
      { role: 'assistant', content: [{ type: 'tool_use', id: 'call_1', name: 'Read', input: {} }] },
    ];
    expect(matcher.isWellPaired(messages)).toBe(false);
  });

  it('should detect orphaned tool result (no corresponding call)', () => {
    const matcher = new ToolResultPairMatcher();
    const messages = [
      { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'missing_call', content: 'x' }] },
    ];
    const orphans = matcher.findOrphanedResults(messages);
    expect(orphans).toHaveLength(1);
    expect(orphans[0]).toBe('missing_call');
  });

  it('should find unpaired call IDs', () => {
    const matcher = new ToolResultPairMatcher();
    const messages = [
      { role: 'assistant', content: [{ type: 'tool_use', id: 'call_a', name: 'Bash', input: {} }] },
      { role: 'assistant', content: [{ type: 'tool_use', id: 'call_b', name: 'Read', input: {} }] },
      { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'call_a', content: 'done' }] },
    ];
    const unpaired = matcher.findUnpairedCalls(messages);
    expect(unpaired).toContain('call_b');
    expect(unpaired).not.toContain('call_a');
  });

  it('should repair messages by injecting stub results', () => {
    const matcher = new ToolResultPairMatcher();
    const messages = [
      { role: 'assistant', content: [{ type: 'tool_use', id: 'call_x', name: 'Bash', input: {} }] },
    ];
    const repaired = matcher.repairPairing(messages);
    expect(repaired.length).toBeGreaterThan(messages.length);
    // Should have injected a tool_result
    const lastMsg = repaired[repaired.length - 1];
    const content = lastMsg.content as any[];
    expect(content.some((b: any) => b.type === 'tool_result')).toBe(true);
  });

  it('should handle messages with text content (no tool calls)', () => {
    const matcher = new ToolResultPairMatcher();
    const messages = [
      { role: 'user', content: 'hello' },
      { role: 'assistant', content: [{ type: 'text', text: 'hi' }] },
    ];
    expect(matcher.isWellPaired(messages)).toBe(true);
  });

  it('should handle multiple tool calls in same message', () => {
    const matcher = new ToolResultPairMatcher();
    const messages = [
      {
        role: 'assistant',
        content: [
          { type: 'tool_use', id: 'c1', name: 'Read', input: {} },
          { type: 'tool_use', id: 'c2', name: 'Glob', input: {} },
        ],
      },
      {
        role: 'user',
        content: [
          { type: 'tool_result', tool_use_id: 'c1', content: 'r1' },
          { type: 'tool_result', tool_use_id: 'c2', content: 'r2' },
        ],
      },
    ];
    expect(matcher.isWellPaired(messages)).toBe(true);
  });

  it('should extract all tool call IDs from messages', () => {
    const matcher = new ToolResultPairMatcher();
    const messages = [
      { role: 'assistant', content: [{ type: 'tool_use', id: 'id1', name: 'A', input: {} }] },
      { role: 'assistant', content: [{ type: 'tool_use', id: 'id2', name: 'B', input: {} }] },
    ];
    const ids = matcher.extractCallIds(messages);
    expect(ids).toContain('id1');
    expect(ids).toContain('id2');
  });

  it('should handle empty messages array', () => {
    const matcher = new ToolResultPairMatcher();
    expect(matcher.isWellPaired([])).toBe(true);
    expect(matcher.findUnpairedCalls([])).toHaveLength(0);
    expect(matcher.findOrphanedResults([])).toHaveLength(0);
  });
});
