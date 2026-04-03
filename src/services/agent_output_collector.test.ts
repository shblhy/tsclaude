import { describe, it, expect } from 'vitest';
import { AgentOutputCollector } from './agent_output_collector';

describe('AgentOutputCollector', () => {
  describe('append / getAll', () => {
    it('stores appended text chunks', () => {
      const collector = new AgentOutputCollector();
      collector.append('hello ');
      collector.append('world');
      expect(collector.getAll()).toBe('hello world');
    });

    it('starts empty', () => {
      expect(new AgentOutputCollector().getAll()).toBe('');
    });
  });

  describe('appendLine', () => {
    it('appends text with newline', () => {
      const collector = new AgentOutputCollector();
      collector.appendLine('line one');
      collector.appendLine('line two');
      expect(collector.getAll()).toBe('line one\nline two\n');
    });
  });

  describe('getLines', () => {
    it('returns output split into lines', () => {
      const collector = new AgentOutputCollector();
      collector.appendLine('a');
      collector.appendLine('b');
      collector.appendLine('c');
      const lines = collector.getLines();
      expect(lines).toContain('a');
      expect(lines).toContain('b');
      expect(lines.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('charCount / lineCount', () => {
    it('reports total character count', () => {
      const collector = new AgentOutputCollector();
      collector.append('abc');
      expect(collector.charCount()).toBe(3);
    });

    it('reports line count', () => {
      const collector = new AgentOutputCollector();
      collector.appendLine('first');
      collector.appendLine('second');
      expect(collector.lineCount()).toBeGreaterThanOrEqual(2);
    });
  });

  describe('clear', () => {
    it('resets buffer to empty', () => {
      const collector = new AgentOutputCollector();
      collector.append('some data');
      collector.clear();
      expect(collector.getAll()).toBe('');
      expect(collector.charCount()).toBe(0);
    });
  });

  describe('truncate', () => {
    it('returns last N characters when over limit', () => {
      const collector = new AgentOutputCollector();
      collector.append('abcdefghij');
      expect(collector.truncate(5)).toBe('fghij');
    });

    it('returns full content when under limit', () => {
      const collector = new AgentOutputCollector();
      collector.append('short');
      expect(collector.truncate(100)).toBe('short');
    });
  });
});
