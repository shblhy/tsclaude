import { describe, it } from 'node:test';
import assert from 'node:assert';
import { parseCSV, stringifyCSV } from './csv_utils';

describe('csv_utils', () => {
  describe('parseCSV', () => {
    it('should parse simple CSV', () => {
      const csv = 'a,b,c\n1,2,3\n4,5,6';
      const result = parseCSV(csv);

      assert.deepStrictEqual(result, [
        ['a', 'b', 'c'],
        ['1', '2', '3'],
        ['4', '5', '6']
      ]);
    });

    it('should handle quoted fields', () => {
      const csv = 'name,value\n"hello, world",123';
      const result = parseCSV(csv);

      assert.deepStrictEqual(result, [
        ['name', 'value'],
        ['hello, world', '123']
      ]);
    });

    it('should handle empty fields', () => {
      const csv = 'a,b,c\n1,,3';
      const result = parseCSV(csv);

      assert.deepStrictEqual(result, [
        ['a', 'b', 'c'],
        ['1', '', '3']
      ]);
    });
  });

  describe('stringifyCSV', () => {
    it('should stringify simple data', () => {
      const data = [
        ['a', 'b', 'c'],
        ['1', '2', '3']
      ];
      const result = stringifyCSV(data);

      assert.strictEqual(result, 'a,b,c\n1,2,3');
    });

    it('should quote fields with commas', () => {
      const data = [['hello, world', '123']];
      const result = stringifyCSV(data);

      assert.strictEqual(result, '"hello, world",123');
    });
  });
});
