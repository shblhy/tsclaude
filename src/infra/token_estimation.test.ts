import { describe, it, expect } from 'vitest';
import {
  roughTokenCount,
  bytesPerTokenForFileType,
  roughTokenCountForFileType,
  estimateContentTokens,
} from './token_estimation';

describe('roughTokenCount', () => {
  it('empty-string-zero', () => {
    expect(roughTokenCount('')).toBe(0);
  });
  it('divides-by-4-default', () => {
    expect(roughTokenCount('aaaa')).toBe(1);
  });
  it('custom-bytes-per-token', () => {
    expect(roughTokenCount('aa', 2)).toBe(1);
  });
  it('rounds', () => {
    // 5 chars / 4 = 1.25 → rounds to 1
    expect(roughTokenCount('abcde')).toBe(1);
  });
  it('longer-text', () => {
    const text = 'a'.repeat(400);
    expect(roughTokenCount(text)).toBe(100);
  });
});

describe('bytesPerTokenForFileType', () => {
  it('json-returns-2', () => {
    expect(bytesPerTokenForFileType('json')).toBe(2);
  });
  it('jsonl-returns-2', () => {
    expect(bytesPerTokenForFileType('jsonl')).toBe(2);
  });
  it('jsonc-returns-2', () => {
    expect(bytesPerTokenForFileType('jsonc')).toBe(2);
  });
  it('ts-returns-4', () => {
    expect(bytesPerTokenForFileType('ts')).toBe(4);
  });
  it('unknown-returns-4', () => {
    expect(bytesPerTokenForFileType('xyz')).toBe(4);
  });
  it('empty-returns-4', () => {
    expect(bytesPerTokenForFileType('')).toBe(4);
  });
});

describe('roughTokenCountForFileType', () => {
  it('json-denser', () => {
    const text = 'aaaa'; // 4 chars / 2 = 2 tokens for json
    expect(roughTokenCountForFileType(text, 'json')).toBe(2);
  });
  it('ts-normal', () => {
    const text = 'aaaa'; // 4 chars / 4 = 1 token for ts
    expect(roughTokenCountForFileType(text, 'ts')).toBe(1);
  });
});

describe('estimateContentTokens', () => {
  it('null-zero', () => {
    expect(estimateContentTokens(null)).toBe(0);
  });
  it('undefined-zero', () => {
    expect(estimateContentTokens(undefined)).toBe(0);
  });
  it('string', () => {
    expect(estimateContentTokens('aaaa')).toBe(1);
  });
  it('text-block', () => {
    const content = [{ type: 'text', text: 'aaaa' }];
    expect(estimateContentTokens(content)).toBe(1);
  });
  it('thinking-block', () => {
    const content = [{ type: 'thinking', thinking: 'a'.repeat(40) }];
    expect(estimateContentTokens(content)).toBe(10);
  });
  it('image-block-2000', () => {
    const content = [{ type: 'image' }];
    expect(estimateContentTokens(content)).toBe(2000);
  });
  it('document-block-2000', () => {
    const content = [{ type: 'document' }];
    expect(estimateContentTokens(content)).toBe(2000);
  });
  it('multiple-blocks-sum', () => {
    const content = [
      { type: 'text', text: 'aaaa' },   // 1
      { type: 'text', text: 'aaaa' },   // 1
    ];
    expect(estimateContentTokens(content)).toBe(2);
  });
});
