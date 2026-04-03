import { describe, it, expect } from 'vitest';
import { ThinkingBlockExtractor } from './thinking_block_extractor.js';

describe('ThinkingBlockExtractor', () => {
  it('should extract thinking block from content array', () => {
    const extractor = new ThinkingBlockExtractor();
    const content = [
      { type: 'thinking', thinking: 'Let me reason through this...' },
      { type: 'text', text: 'The answer is 42.' },
    ];
    const thinking = extractor.extractThinking(content);
    expect(thinking).toHaveLength(1);
    expect(thinking[0]).toBe('Let me reason through this...');
  });

  it('should return empty array when no thinking blocks', () => {
    const extractor = new ThinkingBlockExtractor();
    const content = [{ type: 'text', text: 'Hello' }];
    expect(extractor.extractThinking(content)).toHaveLength(0);
  });

  it('should extract text blocks excluding thinking', () => {
    const extractor = new ThinkingBlockExtractor();
    const content = [
      { type: 'thinking', thinking: 'reasoning...' },
      { type: 'text', text: 'response' },
    ];
    const texts = extractor.extractText(content);
    expect(texts).toHaveLength(1);
    expect(texts[0]).toBe('response');
  });

  it('should handle multiple thinking blocks', () => {
    const extractor = new ThinkingBlockExtractor();
    const content = [
      { type: 'thinking', thinking: 'step 1' },
      { type: 'text', text: 'partial' },
      { type: 'thinking', thinking: 'step 2' },
    ];
    const thinking = extractor.extractThinking(content);
    expect(thinking).toHaveLength(2);
  });

  it('should detect if content has thinking blocks', () => {
    const extractor = new ThinkingBlockExtractor();
    const withThinking = [{ type: 'thinking', thinking: 'x' }];
    const withoutThinking = [{ type: 'text', text: 'y' }];
    expect(extractor.hasThinking(withThinking)).toBe(true);
    expect(extractor.hasThinking(withoutThinking)).toBe(false);
  });

  it('should strip thinking blocks from content', () => {
    const extractor = new ThinkingBlockExtractor();
    const content = [
      { type: 'thinking', thinking: 'private' },
      { type: 'text', text: 'public' },
    ];
    const stripped = extractor.stripThinking(content);
    expect(stripped).toHaveLength(1);
    expect(stripped[0].type).toBe('text');
  });

  it('should handle empty content array', () => {
    const extractor = new ThinkingBlockExtractor();
    expect(extractor.extractThinking([])).toHaveLength(0);
    expect(extractor.extractText([])).toHaveLength(0);
    expect(extractor.hasThinking([])).toBe(false);
  });

  it('should combine all thinking into single string', () => {
    const extractor = new ThinkingBlockExtractor();
    const content = [
      { type: 'thinking', thinking: 'part A' },
      { type: 'thinking', thinking: 'part B' },
    ];
    const combined = extractor.combineThinking(content);
    expect(combined).toContain('part A');
    expect(combined).toContain('part B');
  });

  it('should handle redacted thinking blocks', () => {
    const extractor = new ThinkingBlockExtractor();
    const content = [{ type: 'thinking', thinking: undefined, data: 'encrypted' }];
    // Redacted blocks should be recognized but return empty thinking text
    const thinking = extractor.extractThinking(content);
    expect(thinking).toHaveLength(0);
  });

  it('should count thinking tokens by character estimate', () => {
    const extractor = new ThinkingBlockExtractor();
    const content = [
      { type: 'thinking', thinking: 'a'.repeat(400) },
    ];
    const estimate = extractor.estimateThinkingTokens(content);
    expect(estimate).toBeGreaterThan(0);
  });
});
