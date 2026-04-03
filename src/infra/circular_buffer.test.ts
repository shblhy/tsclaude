import { describe, it, expect } from 'vitest';
import { CircularBuffer } from './circular_buffer';

describe('CircularBuffer', () => {
  describe('add / toArray', () => {
    it('stores elements in order', () => {
      const buf = new CircularBuffer<number>(5);
      buf.add(1);
      buf.add(2);
      buf.add(3);
      expect(buf.toArray()).toEqual([1, 2, 3]);
    });

    it('evicts oldest element when capacity is exceeded', () => {
      const buf = new CircularBuffer<number>(3);
      buf.add(1);
      buf.add(2);
      buf.add(3);
      buf.add(4);
      expect(buf.toArray()).toEqual([2, 3, 4]);
    });

    it('returns empty array when empty', () => {
      const buf = new CircularBuffer<number>(5);
      expect(buf.toArray()).toEqual([]);
    });
  });

  describe('addAll', () => {
    it('adds multiple elements at once', () => {
      const buf = new CircularBuffer<number>(5);
      buf.addAll([10, 20, 30]);
      expect(buf.toArray()).toEqual([10, 20, 30]);
    });
  });

  describe('getRecent', () => {
    it('returns the most recent N elements', () => {
      const buf = new CircularBuffer<number>(10);
      buf.addAll([1, 2, 3, 4, 5]);
      expect(buf.getRecent(3)).toEqual([3, 4, 5]);
    });

    it('returns all when count exceeds size', () => {
      const buf = new CircularBuffer<number>(5);
      buf.add(1);
      buf.add(2);
      expect(buf.getRecent(10)).toEqual([1, 2]);
    });
  });

  describe('length', () => {
    it('tracks current length up to capacity', () => {
      const buf = new CircularBuffer<number>(3);
      expect(buf.length()).toBe(0);
      buf.add(1);
      expect(buf.length()).toBe(1);
      buf.add(2);
      buf.add(3);
      buf.add(4); // overflow
      expect(buf.length()).toBe(3);
    });
  });

  describe('clear', () => {
    it('resets the buffer', () => {
      const buf = new CircularBuffer<number>(5);
      buf.addAll([1, 2, 3]);
      buf.clear();
      expect(buf.length()).toBe(0);
      expect(buf.toArray()).toEqual([]);
    });
  });
});
