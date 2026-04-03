import { describe, it, expect, beforeEach } from 'vitest';
import { ContextPinManager } from './context_pin_manager';

describe('ContextPinManager', () => {
  let mgr: ContextPinManager;

  beforeEach(() => {
    mgr = new ContextPinManager();
  });

  it('starts with no pins', () => {
    expect(mgr.count()).toBe(0);
  });

  it('pin adds an item', () => {
    mgr.pin({ id: 'pin-1', label: 'CLAUDE.md', content: '# Rules', priority: 1 });
    expect(mgr.count()).toBe(1);
  });

  it('pin with same id overwrites existing', () => {
    mgr.pin({ id: 'p1', label: 'A', content: 'v1', priority: 1 });
    mgr.pin({ id: 'p1', label: 'A', content: 'v2', priority: 1 });
    expect(mgr.count()).toBe(1);
    expect(mgr.get('p1')!.content).toBe('v2');
  });

  it('unpin removes the item', () => {
    mgr.pin({ id: 'p1', label: 'A', content: 'c', priority: 1 });
    mgr.unpin('p1');
    expect(mgr.count()).toBe(0);
  });

  it('get returns undefined for missing id', () => {
    expect(mgr.get('missing')).toBeUndefined();
  });

  it('has returns correct boolean', () => {
    mgr.pin({ id: 'x', label: 'X', content: '...', priority: 1 });
    expect(mgr.has('x')).toBe(true);
    expect(mgr.has('y')).toBe(false);
  });

  it('all returns items sorted by priority descending', () => {
    mgr.pin({ id: 'low', label: 'Low', content: 'l', priority: 1 });
    mgr.pin({ id: 'high', label: 'High', content: 'h', priority: 10 });
    mgr.pin({ id: 'mid', label: 'Mid', content: 'm', priority: 5 });
    const items = mgr.all();
    expect(items[0].id).toBe('high');
    expect(items[1].id).toBe('mid');
    expect(items[2].id).toBe('low');
  });

  it('combinedContent concatenates content in priority order', () => {
    mgr.pin({ id: 'a', label: 'A', content: 'first', priority: 10 });
    mgr.pin({ id: 'b', label: 'B', content: 'second', priority: 5 });
    const combined = mgr.combinedContent();
    expect(combined.indexOf('first')).toBeLessThan(combined.indexOf('second'));
  });

  it('totalTokens estimates token count across all pinned items', () => {
    mgr.pin({ id: 'a', label: 'A', content: 'hello world', priority: 1 });
    expect(mgr.totalTokens()).toBeGreaterThan(0);
  });

  it('clear removes all pins', () => {
    mgr.pin({ id: '1', label: 'a', content: 'b', priority: 1 });
    mgr.pin({ id: '2', label: 'c', content: 'd', priority: 2 });
    mgr.clear();
    expect(mgr.count()).toBe(0);
  });
});
