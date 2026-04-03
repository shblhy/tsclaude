/**
 * ConversationExporter TDD 测试
 * 对话导出：markdown/json/text 格式，lastN 过滤，estimateSize
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';
import { ConversationExporter } from './conversation_exporter.js';

const MSGS: MessageParam[] = [
  { role: 'user', content: 'Hello' },
  { role: 'assistant', content: 'Hi there! How can I help?' },
  { role: 'user', content: 'Explain recursion' },
];

describe('ConversationExporter.export – markdown', () => {
  it('produces markdown with h1 title', () => {
    const out = ConversationExporter.export(MSGS, 'markdown');
    assert.ok(out.startsWith('#'));
  });

  it('uses custom title when provided', () => {
    const out = ConversationExporter.export(MSGS, 'markdown', { title: 'My Chat' });
    assert.ok(out.includes('My Chat'));
  });

  it('includes timestamp when includeTimestamp is true', () => {
    const out = ConversationExporter.export(MSGS, 'markdown', { includeTimestamp: true });
    assert.ok(out.includes('导出时间'));
  });

  it('omits timestamp by default', () => {
    const out = ConversationExporter.export(MSGS, 'markdown');
    assert.ok(!out.includes('导出时间'));
  });

  it('includes user content in output', () => {
    const out = ConversationExporter.export(MSGS, 'markdown');
    assert.ok(out.includes('Hello'));
    assert.ok(out.includes('Explain recursion'));
  });

  it('includes assistant content in output', () => {
    const out = ConversationExporter.export(MSGS, 'markdown');
    assert.ok(out.includes('Hi there! How can I help?'));
  });

  it('handles empty message list', () => {
    const out = ConversationExporter.export([], 'markdown');
    assert.ok(out.includes('空') || out.includes('empty') || out.length > 0);
  });
});

describe('ConversationExporter.export – json', () => {
  it('produces valid JSON', () => {
    const out = ConversationExporter.export(MSGS, 'json');
    assert.doesNotThrow(() => JSON.parse(out));
  });

  it('JSON contains messages array', () => {
    const out = ConversationExporter.export(MSGS, 'json');
    const parsed = JSON.parse(out);
    assert.ok(Array.isArray(parsed.messages));
    assert.equal(parsed.messages.length, 3);
  });

  it('JSON contains metadata with messageCount', () => {
    const out = ConversationExporter.export(MSGS, 'json');
    const parsed = JSON.parse(out);
    assert.equal(parsed.metadata.messageCount, 3);
  });

  it('JSON metadata includes exportedAt timestamp', () => {
    const out = ConversationExporter.export(MSGS, 'json');
    const parsed = JSON.parse(out);
    assert.ok(typeof parsed.metadata.exportedAt === 'string');
  });
});

describe('ConversationExporter.export – text', () => {
  it('produces plain text with role labels', () => {
    const out = ConversationExporter.export(MSGS, 'text');
    assert.ok(out.includes('[用户]') || out.includes('[助手]') || out.includes('user') || out.includes('assistant'));
  });

  it('handles empty message list', () => {
    const out = ConversationExporter.export([], 'text');
    assert.ok(typeof out === 'string');
    assert.ok(out.length > 0);
  });

  it('contains all messages content', () => {
    const out = ConversationExporter.export(MSGS, 'text');
    assert.ok(out.includes('Hello'));
    assert.ok(out.includes('Hi there'));
  });
});

describe('ConversationExporter.export – lastN option', () => {
  it('lastN limits exported messages', () => {
    const out = ConversationExporter.export(MSGS, 'json', { lastN: 1 });
    const parsed = JSON.parse(out);
    assert.equal(parsed.messages.length, 1);
    assert.equal(parsed.messages[0].content, 'Explain recursion');
  });

  it('lastN=0 returns all messages (no limit)', () => {
    const out = ConversationExporter.export(MSGS, 'json', { lastN: 0 });
    const parsed = JSON.parse(out);
    assert.equal(parsed.messages.length, 3);
  });
});

describe('ConversationExporter.estimateSize', () => {
  it('returns positive size for non-empty messages', () => {
    const size = ConversationExporter.estimateSize(MSGS);
    assert.ok(size > 0);
  });

  it('returns 0 for empty messages', () => {
    assert.equal(ConversationExporter.estimateSize([]), 0);
  });

  it('larger messages yield larger size estimate', () => {
    const small: MessageParam[] = [{ role: 'user', content: 'hi' }];
    const large: MessageParam[] = [{ role: 'user', content: 'x'.repeat(1000) }];
    assert.ok(ConversationExporter.estimateSize(large) > ConversationExporter.estimateSize(small));
  });
});
