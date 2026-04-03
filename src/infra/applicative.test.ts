import { describe, it, expect } from 'vitest';
import { Applicative } from './applicative';

describe('Applicative', () => {
  describe('of / value', () => {
    it('wraps a value and retrieves it', () => {
      const app = Applicative.of(42);
      expect(app.value()).toBe(42);
    });

    it('wraps a string value', () => {
      const app = Applicative.of('hello');
      expect(app.value()).toBe('hello');
    });
  });

  describe('map', () => {
    it('transforms the wrapped value', () => {
      const result = Applicative.of(5).map(x => x * 2);
      expect(result.value()).toBe(10);
    });

    it('changes type via map', () => {
      const result = Applicative.of(100).map(x => `${x}`);
      expect(result.value()).toBe('100');
    });
  });

  describe('ap', () => {
    it('applies a wrapped function to a wrapped value', () => {
      const fn = Applicative.of((x: number) => x + 1);
      const val = Applicative.of(9);
      expect(val.ap(fn).value()).toBe(10);
    });
  });

  describe('lift2', () => {
    it('lifts a binary function over two Applicatives', () => {
      const result = Applicative.lift2(
        (a: number, b: number) => a + b,
        Applicative.of(3),
        Applicative.of(4),
      );
      expect(result.value()).toBe(7);
    });
  });

  describe('sequence', () => {
    it('sequences an array of Applicatives into an Applicative of array', () => {
      const apps = [Applicative.of(1), Applicative.of(2), Applicative.of(3)];
      const result = Applicative.sequence(apps);
      expect(result.value()).toEqual([1, 2, 3]);
    });

    it('sequences empty array', () => {
      const result = Applicative.sequence([]);
      expect(result.value()).toEqual([]);
    });
  });
});
