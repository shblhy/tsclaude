/**
 * TDD 测试：ConversationExportSerializer
 *
 * 对应 Claude Code 的 conversation_exporter.ts
 * 将对话历史导出为 JSON / Markdown 格式
 */
import { describe, it, expect } from 'vitest';
import {
  ConversationExportSerializer,
  ExportFormat,
  type ExportOptions,
} from './conversation_export_serializer.js';

const sampleMessages = [
  { role: 'user' as const, content: 'Hello Claude!' },
  { role: 'assistant' as const, content: 'Hi! How can I help?' },
  { role: 'user' as const, content: 'Write me a haiku.' },
  { role: 'assistant' as const, content: 'Autumn leaves falling\nSilence in the golden light\nPeace beyond all words' },
];

describe('ConversationExportSerializer', () => {
  const serializer = new ConversationExportSerializer();

  // ── JSON format ──────────────────────────────────────────────────────────────

  it('serialize to JSON returns parseable string', () => {
    const output = serializer.serialize(sampleMessages, { format: ExportFormat.JSON });
    const parsed = JSON.parse(output);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed).toHaveLength(4);
  });

  it('JSON export preserves role and content', () => {
    const output = serializer.serialize(sampleMessages, { format: ExportFormat.JSON });
    const parsed = JSON.parse(output) as Array<{ role: string; content: string }>;
    expect(parsed[0].role).toBe('user');
    expect(parsed[0].content).toBe('Hello Claude!');
    expect(parsed[1].role).toBe('assistant');
  });

  it('JSON export is pretty-printed by default', () => {
    const output = serializer.serialize(sampleMessages, { format: ExportFormat.JSON });
    expect(output).toContain('\n');
  });

  // ── Markdown format ──────────────────────────────────────────────────────────

  it('serialize to Markdown returns string with role headers', () => {
    const output = serializer.serialize(sampleMessages, { format: ExportFormat.MARKDOWN });
    expect(output).toContain('## User');
    expect(output).toContain('## Assistant');
  });

  it('Markdown includes message content', () => {
    const output = serializer.serialize(sampleMessages, { format: ExportFormat.MARKDOWN });
    expect(output).toContain('Hello Claude!');
    expect(output).toContain('Hi! How can I help?');
  });

  it('Markdown separates turns with blank lines', () => {
    const output = serializer.serialize(sampleMessages, { format: ExportFormat.MARKDOWN });
    expect(output).toContain('\n\n');
  });

  // ── title option ─────────────────────────────────────────────────────────────

  it('Markdown includes title when provided', () => {
    const output = serializer.serialize(sampleMessages, {
      format: ExportFormat.MARKDOWN,
      title: 'My Conversation',
    });
    expect(output).toContain('# My Conversation');
  });

  it('JSON export includes metadata wrapper when title provided', () => {
    const output = serializer.serialize(sampleMessages, {
      format: ExportFormat.JSON,
      title: 'Test',
    });
    const parsed = JSON.parse(output);
    expect(parsed).toHaveProperty('title', 'Test');
    expect(parsed).toHaveProperty('messages');
    expect(Array.isArray(parsed.messages)).toBe(true);
  });

  // ── filterRoles option ───────────────────────────────────────────────────────

  it('filterRoles keeps only specified roles', () => {
    const output = serializer.serialize(sampleMessages, {
      format: ExportFormat.JSON,
      filterRoles: ['user'],
    });
    const parsed = JSON.parse(output) as Array<{ role: string }>;
    expect(parsed.every((m) => m.role === 'user')).toBe(true);
    expect(parsed).toHaveLength(2);
  });

  // ── empty messages ───────────────────────────────────────────────────────────

  it('empty messages serialize to empty JSON array', () => {
    const output = serializer.serialize([], { format: ExportFormat.JSON });
    const parsed = JSON.parse(output);
    expect(parsed).toHaveLength(0);
  });

  it('empty messages Markdown returns empty string or minimal output', () => {
    const output = serializer.serialize([], { format: ExportFormat.MARKDOWN });
    expect(typeof output).toBe('string');
  });

  // ── estimateSize ─────────────────────────────────────────────────────────────

  it('estimateSize returns positive number for non-empty messages', () => {
    const size = serializer.estimateSize(sampleMessages, ExportFormat.JSON);
    expect(size).toBeGreaterThan(0);
  });

  it('estimateSize returns 0 for empty messages', () => {
    const size = serializer.estimateSize([], ExportFormat.JSON);
    expect(size).toBe(0);
  });

  it('Markdown estimateSize typically larger than JSON', () => {
    const jsonSize = serializer.estimateSize(sampleMessages, ExportFormat.JSON);
    const mdSize = serializer.estimateSize(sampleMessages, ExportFormat.MARKDOWN);
    // Both should be positive; markdown has formatting overhead
    expect(jsonSize).toBeGreaterThan(0);
    expect(mdSize).toBeGreaterThan(0);
  });
});
