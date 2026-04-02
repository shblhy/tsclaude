import { describe, it, expect } from 'vitest';
import { Decorator } from './decorator';

describe('Decorator', () => {
  it('should execute function', () => {
    const fn = (n: number) => n * 2;
    const decorator = new Decorator(fn);
    expect(decorator.execute(5)).toBe(10);
  });

  it('should run before hook', () => {
    let log = '';
    const fn = (n: number) => n * 2;
    const decorator = new Decorator(fn);
    decorator.before(() => { log += 'before '; });
    decorator.execute(5);
    expect(log).toBe('before ');
  });

  it('should run after hook', () => {
    let log = '';
    const fn = (n: number) => n * 2;
    const decorator = new Decorator(fn);
    decorator.after(() => { log += 'after'; });
    decorator.execute(5);
    expect(log).toBe('after');
  });

  it('should run in correct order', () => {
    let log = '';
    const fn = (n: number) => { log += 'fn '; return n * 2; };
    const decorator = new Decorator(fn);
    decorator.before(() => { log += 'before '; });
    decorator.after(() => { log += 'after'; });
    decorator.execute(5);
    expect(log).toBe('before fn after');
  });

  it('should run all hooks', () => {
    let count = 0;
    const fn = () => 'result';
    const decorator = new Decorator(fn);
    decorator.before(() => count++);
    decorator.before(() => count++);
    decorator.after(() => count++);
    decorator.execute();
    expect(count).toBe(3);
  });
});
