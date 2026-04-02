import { describe, it, expect } from 'vitest';
import { Pipeline } from './pipeline';

describe('Pipeline', () => {
  describe('pipe', () => {
    it('should execute functions in sequence', () => {
      const pipeline = new Pipeline<number>()
        .pipe(x => x + 1)
        .pipe(x => x * 2)
        .pipe(x => x - 3);
      expect(pipeline.execute(5)).toBe(9);
    });
  });

  describe('async pipe', () => {
    it('should handle async functions', async () => {
      const pipeline = new Pipeline<number>()
        .pipe(async x => x + 1)
        .pipe(async x => x * 2);
      expect(await pipeline.executeAsync(5)).toBe(12);
    });
  });

  describe('tap', () => {
    it('should execute side effects without changing value', () => {
      let sideEffect = 0;
      const pipeline = new Pipeline<number>()
        .pipe(x => x * 2)
        .tap(x => { sideEffect = x; })
        .pipe(x => x + 1);
      expect(pipeline.execute(5)).toBe(11);
      expect(sideEffect).toBe(10);
    });
  });

  describe('clone', () => {
    it('should clone pipeline', () => {
      const original = new Pipeline<number>().pipe(x => x * 2);
      const cloned = original.clone().pipe(x => x + 1);
      expect(original.execute(5)).toBe(10);
      expect(cloned.execute(5)).toBe(11);
    });
  });

  describe('reset', () => {
    it('should reset pipeline', () => {
      const pipeline = new Pipeline<number>()
        .pipe(x => x * 2)
        .pipe(x => x + 1);
      pipeline.reset();
      expect(pipeline.execute(5)).toBe(5);
    });
  });
});
