import { describe, it, expect } from 'vitest';
import { ConversationExportFormatter } from './conversation_export_formatter';

describe('ConversationExportFormatter', () => {
  const formatter = new ConversationExportFormatter();

  const sampleMessages = [
    { role: 'user', content: 'Hello Claude', timestamp: '2024-01-01T00:00:00Z' },
    { role: 'assistant', content: 'Hi! How can I help?', timestamp: '2024-01-01T00:00:01Z' },
  ];

  describe('toMarkdown', () => {
    it('formats messages as markdown with role headers', () => {
      const md = formatter.toMarkdown(sampleMessages);
      expect(md).toContain('**User**');
      expect(md).toContain('**Assistant**');
      expect(md).toContain('Hello Claude');
      expect(md).toContain('Hi! How can I help?');
    });

    it('includes timestamps when option enabled', () => {
      const md = formatter.toMarkdown(sampleMessages, { includeTimestamps: true });
      expect(md).toContain('2024-01-01');
    });

    it('omits timestamps by default', () => {
      const md = formatter.toMarkdown(sampleMessages);
      expect(md).not.toContain('2024-01-01');
    });
  });

  describe('toPlainText', () => {
    it('produces plain text without markdown formatting', () => {
      const text = formatter.toPlainText(sampleMessages);
      expect(text).toContain('User:');
      expect(text).toContain('Assistant:');
      expect(text).not.toContain('**');
    });
  });

  describe('toJsonl', () => {
    it('produces one JSON object per line', () => {
      const jsonl = formatter.toJsonl(sampleMessages);
      const lines = jsonl.trim().split('\n');
      expect(lines.length).toBe(2);
      const parsed = JSON.parse(lines[0]);
      expect(parsed.role).toBe('user');
    });
  });

  describe('messageCount', () => {
    it('returns total number of messages', () => {
      expect(formatter.messageCount(sampleMessages)).toBe(2);
    });

    it('returns 0 for empty conversation', () => {
      expect(formatter.messageCount([])).toBe(0);
    });
  });

  describe('summarize', () => {
    it('returns first few words as preview', () => {
      const summary = formatter.summarize(sampleMessages, 5);
      expect(summary).toBeTruthy();
      expect(summary.length).toBeGreaterThan(0);
    });

    it('returns empty string for empty conversation', () => {
      expect(formatter.summarize([], 5)).toBe('');
    });
  });
});
