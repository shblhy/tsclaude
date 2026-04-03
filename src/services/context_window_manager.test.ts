import { describe, it, expect } from 'bun:test';
import { ContextWindowManager } from './context_window_manager.js';

describe('ContextWindowManager', () => {
  it('should track token usage', () => {
    const manager = new ContextWindowManager(100000);
    expect(manager.getCurrentUsage()).toBe(0);

    manager.addTokens(1000);
    expect(manager.getCurrentUsage()).toBe(1000);
  });

  it('should detect when approaching limit', () => {
    const manager = new ContextWindowManager(10000);
    manager.addTokens(8500);
    expect(manager.shouldCompact()).toBe(true);
  });

  it('should not trigger compaction below threshold', () => {
    const manager = new ContextWindowManager(10000);
    manager.addTokens(7000);
    expect(manager.shouldCompact()).toBe(false);
  });

  it('should reset usage after compaction', () => {
    const manager = new ContextWindowManager(10000);
    manager.addTokens(9000);
    manager.reset(2000);
    expect(manager.getCurrentUsage()).toBe(2000);
  });
});
