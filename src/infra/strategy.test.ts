import { describe, it, expect } from 'vitest';
import { Strategy } from './strategy';

describe('Strategy', () => {
  it('should execute registered strategy', () => {
    const strategy = new Strategy<number, number>();
    strategy.register('double', (n) => n * 2);
    strategy.register('triple', (n) => n * 3);
    expect(strategy.execute('double', 5)).toBe(10);
    expect(strategy.execute('triple', 5)).toBe(15);
  });

  it('should handle string strategies', () => {
    const strategy = new Strategy<string, string>();
    strategy.register('upper', (s) => s.toUpperCase());
    strategy.register('lower', (s) => s.toLowerCase());
    expect(strategy.execute('upper', 'hello')).toBe('HELLO');
    expect(strategy.execute('lower', 'WORLD')).toBe('world');
  });

  it('should throw for unknown strategy', () => {
    const strategy = new Strategy<number, number>();
    expect(() => strategy.execute('unknown', 5)).toThrow('Unknown strategy: unknown');
  });

  it('should check if strategy exists', () => {
    const strategy = new Strategy<number, number>();
    strategy.register('test', (n) => n);
    expect(strategy.has('test')).toBe(true);
    expect(strategy.has('missing')).toBe(false);
  });

  it('should override strategy', () => {
    const strategy = new Strategy<number, number>();
    strategy.register('calc', (n) => n * 2);
    strategy.register('calc', (n) => n * 3);
    expect(strategy.execute('calc', 5)).toBe(15);
  });
});
