import { describe, it, expect } from 'vitest';
import { SystemPromptBuilder } from './system_prompt_builder.js';

describe('SystemPromptBuilder', () => {
  describe('addSection / build', () => {
    it('builds empty string when no sections', () => {
      const builder = new SystemPromptBuilder();
      expect(builder.build()).toBe('');
    });

    it('builds single section', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'identity', title: 'Identity', content: 'You are Claude.' });
      expect(builder.build()).toBe('# Identity\nYou are Claude.');
    });

    it('builds multiple sections joined by double newline', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'a', title: 'Section A', content: 'Content A' });
      builder.addSection({ id: 'b', title: 'Section B', content: 'Content B' });
      const result = builder.build();
      expect(result).toContain('# Section A\nContent A');
      expect(result).toContain('# Section B\nContent B');
      expect(result).toContain('\n\n');
    });

    it('overrides section when same id added again', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'identity', title: 'Identity', content: 'Old content' });
      builder.addSection({ id: 'identity', title: 'Identity', content: 'New content' });
      expect(builder.build()).toBe('# Identity\nNew content');
    });
  });

  describe('priority ordering', () => {
    it('higher priority section appears first', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'low', title: 'Low', content: 'low', priority: 0 });
      builder.addSection({ id: 'high', title: 'High', content: 'high', priority: 10 });
      const result = builder.build();
      expect(result.indexOf('# High')).toBeLessThan(result.indexOf('# Low'));
    });

    it('sections with equal priority preserve insertion order is not specified', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'a', title: 'A', content: 'a', priority: 5 });
      builder.addSection({ id: 'b', title: 'B', content: 'b', priority: 5 });
      // Both have same priority, just verify both appear
      const result = builder.build();
      expect(result).toContain('# A');
      expect(result).toContain('# B');
    });

    it('defaults priority to 0', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'explicit', title: 'Explicit', content: 'e', priority: 0 });
      builder.addSection({ id: 'default', title: 'Default', content: 'd' });
      // Both should appear
      const result = builder.build();
      expect(result).toContain('# Explicit');
      expect(result).toContain('# Default');
    });
  });

  describe('enabled/disabled sections', () => {
    it('disabled section is excluded from build', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'active', title: 'Active', content: 'visible', enabled: true });
      builder.addSection({ id: 'inactive', title: 'Inactive', content: 'hidden', enabled: false });
      const result = builder.build();
      expect(result).toContain('# Active');
      expect(result).not.toContain('# Inactive');
    });

    it('enabled defaults to true', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 's', title: 'S', content: 'content' });
      expect(builder.build()).toContain('# S');
    });

    it('build returns empty when all sections disabled', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 's', title: 'S', content: 'c', enabled: false });
      expect(builder.build()).toBe('');
    });
  });

  describe('removeSection', () => {
    it('removes existing section and returns true', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'removable', title: 'R', content: 'c' });
      expect(builder.removeSection('removable')).toBe(true);
      expect(builder.build()).toBe('');
    });

    it('returns false for non-existent section', () => {
      const builder = new SystemPromptBuilder();
      expect(builder.removeSection('does-not-exist')).toBe(false);
    });
  });

  describe('getSectionIds', () => {
    it('returns empty array when no sections', () => {
      const builder = new SystemPromptBuilder();
      expect(builder.getSectionIds()).toEqual([]);
    });

    it('returns all section ids', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'a', title: 'A', content: 'a' });
      builder.addSection({ id: 'b', title: 'B', content: 'b' });
      const ids = builder.getSectionIds();
      expect(ids).toContain('a');
      expect(ids).toContain('b');
    });
  });

  describe('estimateTokens', () => {
    it('returns 0 when no content', () => {
      const builder = new SystemPromptBuilder();
      expect(builder.estimateTokens()).toBe(0);
    });

    it('estimates tokens as ceil(length/4)', () => {
      const builder = new SystemPromptBuilder();
      // Content "# T\nXXXX" => some chars, estimate should be ceil(chars/4)
      builder.addSection({ id: 's', title: 'T', content: 'XXXX' });
      const text = builder.build(); // "# T\nXXXX"
      const expected = Math.ceil(text.length / 4);
      expect(builder.estimateTokens()).toBe(expected);
    });

    it('returns 0 when all sections disabled', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 's', title: 'S', content: 'content', enabled: false });
      expect(builder.estimateTokens()).toBe(0);
    });
  });

  describe('clone', () => {
    it('produces independent copy', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'a', title: 'A', content: 'original' });
      const cloned = builder.clone();
      // Modify original
      builder.addSection({ id: 'b', title: 'B', content: 'new' });
      // Clone should not have section b
      expect(cloned.getSectionIds()).not.toContain('b');
    });

    it('clone has same content as original', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'a', title: 'A', content: 'hello' });
      const cloned = builder.clone();
      expect(cloned.build()).toBe(builder.build());
    });
  });

  describe('formatDebug', () => {
    it('returns non-empty string', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'identity', title: 'Identity', content: 'You are Claude.' });
      const debug = builder.formatDebug();
      expect(debug.length).toBeGreaterThan(0);
    });

    it('includes section count', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 's', title: 'S', content: 'c' });
      const debug = builder.formatDebug();
      expect(debug).toContain('1');
    });

    it('includes section id in output', () => {
      const builder = new SystemPromptBuilder();
      builder.addSection({ id: 'my-section', title: 'Title', content: 'c' });
      const debug = builder.formatDebug();
      expect(debug).toContain('my-section');
    });
  });
});
