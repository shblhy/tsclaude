import { describe, it, expect } from 'vitest';
import { Chain } from './chain';

describe('Chain', () => {
  it('should chain operations', () => {
    const chain = new Chain<number>();
    chain.add((n) => n * 2);
    chain.add((n) => n + 10);
    expect(chain.execute(5)).toBe(20);
  });

  it('should chain string operations', () => {
    const chain = new Chain<string>();
    chain.add((s) => s.toUpperCase());
    chain.add((s) => s + '!');
    expect(chain.execute('hello')).toBe('HELLO!');
  });

  it('should return input for empty chain', () => {
    const chain = new Chain<number>();
    expect(chain.execute(42)).toBe(42);
  });

  it('should apply all steps', () => {
    const chain = new Chain<number>();
    chain.add((n) => n + 1);
    chain.add((n) => n * 2);
    chain.add((n) => n - 3);
    expect(chain.execute(5)).toBe(9);
  });

  it('should clear chain', () => {
    const chain = new Chain<number>();
    chain.add((n) => n * 2);
    chain.clear();
    chain.add((n) => n + 10);
    expect(chain.execute(5)).toBe(15);
  });
});
