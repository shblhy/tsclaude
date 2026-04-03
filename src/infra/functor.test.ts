import { describe, it, expect } from 'vitest';
import { Functor } from './functor';

describe('Functor', () => {
  describe('of / value', () => {
    it('wraps a value', () => {
      const f = Functor.of(10);
      expect(f.value()).toBe(10);
    });
  });

  describe('map', () => {
    it('transforms the wrapped value', () => {
      const result = Functor.of(5).map(x => x * 3);
      expect(result.value()).toBe(15);
    });

    it('changes the type via map', () => {
      const result = Functor.of(7).map(x => `num:${x}`);
      expect(result.value()).toBe('num:7');
    });

    it('map composition holds', () => {
      const f = Functor.of(2);
      const addOne = (x: number) => x + 1;
      const double = (x: number) => x * 2;
      // map(g).map(f) === map(x => f(g(x)))
      const composed1 = f.map(addOne).map(double);
      const composed2 = f.map(x => double(addOne(x)));
      expect(composed1.value()).toBe(composed2.value());
    });
  });

  describe('contramap', () => {
    it('contramaps over a function value', () => {
      const fn = Functor.of((x: number) => x + 10);
      const adapted = fn.contramap((s: string) => parseInt(s, 10));
      const result = (adapted.value() as (s: string) => number)('5');
      expect(result).toBe(15);
    });
  });
});
