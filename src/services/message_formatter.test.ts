import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MessageFormatter } from './message_formatter.js';

describe('MessageFormatter', () => {
  describe('format', () => {
    it('returns empty string for empty messages', () => {
      assert.equal(MessageFormatter.format([]), '');
    });

    it('formats single user string message', () => {
      const result = MessageFormatter.format([
        { role: 'user', content: 'Hello' },
      ]);
      assert.ok(result.includes('用户'));
      assert.ok(result.includes('Hello'));
    });

    it('formats single assistant string message', () => {
      const result = MessageFormatter.format([
        { role: 'assistant', content: 'Hi there' },
      ]);
      assert.ok(result.includes('助手'));
      assert.ok(result.includes('Hi there'));
    });

    it('separates multiple messages', () => {
      const result = MessageFormatter.format([
        { role: 'user', content: 'question' },
        { role: 'assistant', content: 'answer' },
      ]);
      assert.ok(result.includes('question'));
      assert.ok(result.includes('answer'));
    });

    it('formats tool_use block', () => {
      const result = MessageFormatter.format([
        {
          role: 'assistant',
          content: [{ type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'ls' } }],
        },
      ]);
      assert.ok(result.includes('Bash'));
    });

    it('formats tool_result block', () => {
      const result = MessageFormatter.format([
        {
          role: 'user',
          content: [{ type: 'tool_result', tool_use_id: 't1', content: 'output here' }],
        },
      ]);
      assert.ok(result.includes('output here'));
    });

    it('lastN option limits to last N messages', () => {
      const result = MessageFormatter.format([
        { role: 'user', content: 'msg1' },
        { role: 'assistant', content: 'msg2' },
        { role: 'user', content: 'msg3' },
      ], { lastN: 1 });
      assert.ok(!result.includes('msg1'));
      assert.ok(!result.includes('msg2'));
      assert.ok(result.includes('msg3'));
    });
  });

  describe('formatCompact', () => {
    it('returns empty string for empty messages', () => {
      assert.equal(MessageFormatter.formatCompact([]), '');
    });

    it('formats user message with label', () => {
      const result = MessageFormatter.formatCompact([
        { role: 'user', content: 'Hello' },
      ]);
      assert.ok(result.includes('用户'));
      assert.ok(result.includes('Hello'));
    });

    it('formats assistant message with label', () => {
      const result = MessageFormatter.formatCompact([
        { role: 'assistant', content: 'Hi' },
      ]);
      assert.ok(result.includes('助手'));
      assert.ok(result.includes('Hi'));
    });

    it('truncates long content with ellipsis', () => {
      const longMsg = 'x'.repeat(300);
      const result = MessageFormatter.formatCompact([
        { role: 'user', content: longMsg },
      ], 100);
      assert.ok(result.includes('...'));
      assert.ok(!result.includes('x'.repeat(200)));
    });

    it('does not truncate short content', () => {
      const result = MessageFormatter.formatCompact([
        { role: 'user', content: 'short' },
      ], 200);
      assert.ok(!result.includes('...'));
      assert.ok(result.includes('short'));
    });

    it('separates messages with newlines', () => {
      const result = MessageFormatter.formatCompact([
        { role: 'user', content: 'q' },
        { role: 'assistant', content: 'a' },
      ]);
      assert.ok(result.includes('\n'));
    });
  });

  describe('formatMarkdown', () => {
    it('returns empty string for empty messages', () => {
      assert.equal(MessageFormatter.formatMarkdown([]), '');
    });

    it('uses ## heading for user', () => {
      const result = MessageFormatter.formatMarkdown([
        { role: 'user', content: 'hello' },
      ]);
      assert.ok(result.includes('## 用户'));
    });

    it('uses ## heading for assistant', () => {
      const result = MessageFormatter.formatMarkdown([
        { role: 'assistant', content: 'hello' },
      ]);
      assert.ok(result.includes('## 助手'));
    });

    it('formats tool_use with code block', () => {
      const result = MessageFormatter.formatMarkdown([
        {
          role: 'assistant',
          content: [{ type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'ls' } }],
        },
      ]);
      assert.ok(result.includes('Bash'));
      assert.ok(result.includes('```json'));
    });

    it('formats tool_result with code block', () => {
      const result = MessageFormatter.formatMarkdown([
        {
          role: 'user',
          content: [{ type: 'tool_result', tool_use_id: 't1', content: 'result' }],
        },
      ]);
      assert.ok(result.includes('工具结果'));
      assert.ok(result.includes('```'));
    });

    it('formats string content directly', () => {
      const result = MessageFormatter.formatMarkdown([
        { role: 'user', content: 'my question' },
      ]);
      assert.ok(result.includes('my question'));
    });
  });
});
