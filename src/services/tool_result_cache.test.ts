import { describe, it, expect } from 'bun:test';
import { ToolResultCache } from './tool_result_cache.js';

describe('ToolResultCache', () => {
  it('should cache and retrieve results', () => {
    const cache = new ToolResultCache();
    cache.set('Read', { file: 'test.ts' }, 'content');
    expect(cache.get('Read', { file: 'test.ts' })).toBe('content');
  });

  it('should return undefined for cache miss', () => {
    const cache = new ToolResultCache();
    expect(cache.get('Read', { file: 'missing.ts' })).toBeUndefined();
  });

  it('should respect TTL expiration', async () => {
    const cache = new ToolResultCache(100);
    cache.set('Bash', { command: 'ls' }, 'output');
    expect(cache.get('Bash', { command: 'ls' })).toBe('output');
    
    await new Promise(r => setTimeout(r, 150));
    expect(cache.get('Bash', { command: 'ls' })).toBeUndefined();
  });

  it('should clear all entries', () => {
    const cache = new ToolResultCache();
    cache.set('Read', { file: 'a.ts' }, 'a');
    cache.set('Read', { file: 'b.ts' }, 'b');
    cache.clear();
    expect(cache.get('Read', { file: 'a.ts' })).toBeUndefined();
  });
});
