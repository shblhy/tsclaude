/**
 * TDD 测试：MessageNormalizer
 * 规范化 Claude API 消息，修复常见的 tool_use/tool_result 配对问题
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MessageNormalizer,
  type NormalizedMessage,
} from './message_normalizer.js';

describe('MessageNormalizer', () => {
  const normalizer = new MessageNormalizer();

  // ── normalize: basic ────────────────────────────────────────────────────────

  it('normalize: passes through normal user+assistant exchange', () => {
    const msgs: NormalizedMessage[] = [
      { role: 'user', content: 'hello' },
      { role: 'assistant', content: 'hi' },
    ];
    const result = normalizer.normalize(msgs);
    assert.equal(result.length, 2);
  });

  it('normalize: removes orphan tool_result without matching tool_use', () => {
    const msgs: NormalizedMessage[] = [
      { role: 'user', content: 'hello' },
      {
        role: 'user',
        content: [{ type: 'tool_result', tool_use_id: 'orphan123', content: 'result' }],
      },
    ];
    const result = normalizer.normalize(msgs);
    // orphan tool_result should be removed
    assert.equal(result.length, 1);
    assert.equal(result[0].content, 'hello');
  });

  it('normalize: keeps matched tool_use and tool_result pair', () => {
    const msgs: NormalizedMessage[] = [
      { role: 'user', content: 'run the bash command' },
      {
        role: 'assistant',
        content: [{ type: 'tool_use', id: 'tu001', name: 'Bash', input: { command: 'ls' } }],
      },
      {
        role: 'user',
        content: [{ type: 'tool_result', tool_use_id: 'tu001', content: 'file1\nfile2' }],
      },
    ];
    const result = normalizer.normalize(msgs);
    assert.equal(result.length, 3);
  });

  it('normalize: inserts stub tool_result for tool_use without result', () => {
    const msgs: NormalizedMessage[] = [
      {
        role: 'assistant',
        content: [{ type: 'tool_use', id: 'tu002', name: 'Read', input: { path: '/x' } }],
      },
    ];
    const result = normalizer.normalize(msgs);
    // Should append a stub tool_result message
    assert.equal(result.length, 2);
    assert.equal(result[1].role, 'user');
    const content = result[1].content as Array<{ type: string; tool_use_id: string }>;
    assert.equal(content[0].type, 'tool_result');
    assert.equal(content[0].tool_use_id, 'tu002');
  });

  it('normalize: collapses consecutive same-role messages', () => {
    const msgs: NormalizedMessage[] = [
      { role: 'user', content: 'msg1' },
      { role: 'user', content: 'msg2' },
      { role: 'assistant', content: 'reply' },
    ];
    const result = normalizer.normalize(msgs);
    // Two consecutive user messages should be merged
    assert.equal(result.length, 2);
    assert.ok((result[0].content as string).includes('msg1'));
    assert.ok((result[0].content as string).includes('msg2'));
  });

  it('normalize: empty list returns empty list', () => {
    assert.deepEqual(normalizer.normalize([]), []);
  });

  // ── extractToolUseIds ───────────────────────────────────────────────────────

  it('extractToolUseIds: collects all tool_use IDs from assistant messages', () => {
    const msgs: NormalizedMessage[] = [
      {
        role: 'assistant',
        content: [
          { type: 'tool_use', id: 'id1', name: 'Read', input: {} },
          { type: 'tool_use', id: 'id2', name: 'Bash', input: {} },
        ],
      },
    ];
    const ids = normalizer.extractToolUseIds(msgs);
    assert.deepEqual(ids.sort(), ['id1', 'id2']);
  });

  // ── extractToolResultIds ────────────────────────────────────────────────────

  it('extractToolResultIds: collects all tool_result IDs from user messages', () => {
    const msgs: NormalizedMessage[] = [
      {
        role: 'user',
        content: [
          { type: 'tool_result', tool_use_id: 'id1', content: 'r1' },
        ],
      },
    ];
    const ids = normalizer.extractToolResultIds(msgs);
    assert.deepEqual(ids, ['id1']);
  });
});
