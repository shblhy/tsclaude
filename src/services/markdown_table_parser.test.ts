import { describe, it, expect } from 'vitest';
import { MarkdownTableParser } from './markdown_table_parser';

describe('MarkdownTableParser', () => {
  const simpleTable = `| Name | Age |
| --- | --- |
| Alice | 30 |
| Bob | 25 |`;

  describe('parse', () => {
    it('returns-null-for-empty', () => {
      expect(MarkdownTableParser.parse('')).toBeNull();
    });
    it('returns-null-for-no-table', () => {
      expect(MarkdownTableParser.parse('just text')).toBeNull();
    });
    it('parses-headers', () => {
      const result = MarkdownTableParser.parse(simpleTable);
      expect(result).not.toBeNull();
      expect(result!.headers).toEqual(['Name', 'Age']);
    });
    it('parses-rows', () => {
      const result = MarkdownTableParser.parse(simpleTable);
      expect(result!.rows.length).toBe(2);
      expect(result!.rows[0]).toEqual(['Alice', '30']);
    });
    it('default-alignment-left', () => {
      const result = MarkdownTableParser.parse(simpleTable);
      expect(result!.alignments).toEqual(['left', 'left']);
    });
    it('center-alignment', () => {
      const table = `| A |\n| :---: |\n| 1 |`;
      const result = MarkdownTableParser.parse(table);
      expect(result!.alignments[0]).toBe('center');
    });
    it('right-alignment', () => {
      const table = `| A |\n| ---: |\n| 1 |`;
      const result = MarkdownTableParser.parse(table);
      expect(result!.alignments[0]).toBe('right');
    });
  });

  describe('extractAll', () => {
    it('empty-returns-empty-array', () => {
      expect(MarkdownTableParser.extractAll('')).toEqual([]);
    });
    it('single-table', () => {
      const tables = MarkdownTableParser.extractAll(simpleTable);
      expect(tables.length).toBe(1);
    });
    it('multiple-tables', () => {
      const md = `${simpleTable}\n\nSome text\n\n| X | Y |\n| --- | --- |\n| 1 | 2 |`;
      const tables = MarkdownTableParser.extractAll(md);
      expect(tables.length).toBe(2);
    });
    it('text-before-table', () => {
      const md = `# Title\n\nSome text\n\n${simpleTable}`;
      const tables = MarkdownTableParser.extractAll(md);
      expect(tables.length).toBe(1);
    });
  });

  describe('toJSON', () => {
    it('converts-to-objects', () => {
      const result = MarkdownTableParser.parse(simpleTable);
      const objects = result!.toJSON();
      expect(objects.length).toBe(2);
      expect(objects[0]).toEqual({ Name: 'Alice', Age: '30' });
      expect(objects[1]).toEqual({ Name: 'Bob', Age: '25' });
    });
    it('empty-rows-empty-array', () => {
      const table = `| A |\n| --- |`;
      const result = MarkdownTableParser.parse(table);
      expect(result!.toJSON()).toEqual([]);
    });
  });

  describe('normalizeRow', () => {
    it('short-row-padded', () => {
      const table = `| A | B | C |\n| --- | --- | --- |\n| 1 |`;
      const result = MarkdownTableParser.parse(table);
      expect(result!.rows[0].length).toBe(3);
      expect(result!.rows[0][1]).toBe('');
    });
  });
});
