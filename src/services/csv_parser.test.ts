import { describe, it, expect } from 'vitest';
import { CsvParser } from './csv_parser';

describe('CsvParser', () => {
  describe('parse', () => {
    it('empty-string', () => {
      const result = CsvParser.parse('');
      expect(result.rows).toEqual([]);
    });
    it('simple-row', () => {
      const result = CsvParser.parse('a,b,c');
      expect(result.rows).toEqual([['a', 'b', 'c']]);
    });
    it('multiple-rows', () => {
      const result = CsvParser.parse('a,b\nc,d');
      expect(result.rows.length).toBe(2);
      expect(result.rows[0]).toEqual(['a', 'b']);
      expect(result.rows[1]).toEqual(['c', 'd']);
    });
    it('with-header', () => {
      const result = CsvParser.parse('name,age\nAlice,30\nBob,25', { hasHeader: true });
      expect(result.headers).toEqual(['name', 'age']);
      expect(result.rows.length).toBe(2);
    });
    it('custom-delimiter', () => {
      const result = CsvParser.parse('a;b;c', { delimiter: ';' });
      expect(result.rows).toEqual([['a', 'b', 'c']]);
    });
    it('quoted-field-with-comma', () => {
      const result = CsvParser.parse('"hello, world",b');
      expect(result.rows[0][0]).toBe('hello, world');
    });
    it('no-header-returns-undefined-headers', () => {
      const result = CsvParser.parse('a,b');
      expect(result.headers).toBeUndefined();
    });
  });

  describe('toObjects', () => {
    it('with-headers', () => {
      const result = CsvParser.parse('name,age\nAlice,30', { hasHeader: true });
      const objects = result.toObjects();
      expect(objects).toEqual([{ name: 'Alice', age: '30' }]);
    });
    it('without-headers-returns-empty', () => {
      const result = CsvParser.parse('a,b');
      expect(result.toObjects()).toEqual([]);
    });
    it('multiple-rows', () => {
      const result = CsvParser.parse('x,y\n1,2\n3,4', { hasHeader: true });
      const objs = result.toObjects();
      expect(objs.length).toBe(2);
      expect(objs[0]).toEqual({ x: '1', y: '2' });
      expect(objs[1]).toEqual({ x: '3', y: '4' });
    });
  });

  describe('stringify', () => {
    it('simple-data', () => {
      const data = CsvParser.parse('a,b\nc,d');
      const csv = CsvParser.stringify(data);
      expect(csv).toContain('a,b');
      expect(csv).toContain('c,d');
    });
    it('with-headers', () => {
      const data = CsvParser.parse('name,age\nAlice,30', { hasHeader: true });
      const csv = CsvParser.stringify(data);
      expect(csv).toContain('name,age');
      expect(csv).toContain('Alice,30');
    });
    it('escapes-field-with-comma', () => {
      const data = { headers: undefined, rows: [['hello, world', 'b']], toObjects: () => [] };
      const csv = CsvParser.stringify(data);
      expect(csv).toContain('"hello, world"');
    });
  });
});
