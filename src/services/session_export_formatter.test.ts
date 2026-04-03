/**
 * TDD: SessionExportFormatter - 会话导出格式化器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SessionExportFormatter, ExportFormat } from './session_export_formatter.js';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

const messages: MessageParam[] = [
  { role: 'user', content: 'Hello, how are you?' },
  { role: 'assistant', content: [{ type: 'text', text: 'I am doing well, thank you!' }] },
  { role: 'user', content: 'Write a hello world' },
  {
    role: 'assistant',
    content: [
      { type: 'text', text: 'Here you go:' },
      { type: 'tool_use', id: 'tu_1', name: 'Write', input: { file_path: 'hello.py', content: 'print("hello")' } },
    ],
  },
];

describe('SessionExportFormatter', () => {
  it('exports markdown with correct headings', () => {
    const f = new SessionExportFormatter();
    const md = f.format(messages, ExportFormat.Markdown);
    assert.ok(md.includes('## User'));
    assert.ok(md.includes('## Assistant'));
    assert.ok(md.includes('Hello, how are you?'));
  });

  it('exports markdown with tool use section', () => {
    const f = new SessionExportFormatter();
    const md = f.format(messages, ExportFormat.Markdown);
    assert.ok(md.includes('Write'));
    assert.ok(md.includes('hello.py'));
  });

  it('exports JSON as parseable array', () => {
    const f = new SessionExportFormatter();
    const json = f.format(messages, ExportFormat.JSON);
    const parsed = JSON.parse(json);
    assert.ok(Array.isArray(parsed));
    assert.equal(parsed.length, messages.length);
  });

  it('exports plain text without markdown syntax', () => {
    const f = new SessionExportFormatter();
    const txt = f.format(messages, ExportFormat.PlainText);
    assert.ok(!txt.includes('##'));
    assert.ok(txt.includes('Hello, how are you?'));
    assert.ok(txt.includes('I am doing well'));
  });

  it('includes message count in stats', () => {
    const f = new SessionExportFormatter();
    const stats = f.stats(messages);
    assert.equal(stats.totalMessages, 4);
    assert.equal(stats.userMessages, 2);
    assert.equal(stats.assistantMessages, 2);
    assert.equal(stats.toolCallCount, 1);
  });

  it('handles empty messages array', () => {
    const f = new SessionExportFormatter();
    const md = f.format([], ExportFormat.Markdown);
    assert.ok(typeof md === 'string');
  });

  it('handles string content in assistant message', () => {
    const f = new SessionExportFormatter();
    const msgs: MessageParam[] = [
      { role: 'assistant', content: 'plain string response' },
    ];
    const md = f.format(msgs, ExportFormat.Markdown);
    assert.ok(md.includes('plain string response'));
  });

  it('exports HTML with proper tags', () => {
    const f = new SessionExportFormatter();
    const html = f.format(messages, ExportFormat.HTML);
    assert.ok(html.includes('<html'));
    assert.ok(html.includes('Hello, how are you?'));
  });

  it('stats includes character count', () => {
    const f = new SessionExportFormatter();
    const stats = f.stats(messages);
    assert.ok(stats.totalCharacters > 0);
  });
});
