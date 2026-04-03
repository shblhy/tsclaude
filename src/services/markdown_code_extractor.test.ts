/**
 * Tests for MarkdownCodeExtractor
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MarkdownCodeExtractor } from './markdown_code_extractor.js';

describe('MarkdownCodeExtractor', () => {
  describe('extract', () => {
    it('returns empty array for text without code blocks', () => {
      const e = new MarkdownCodeExtractor();
      assert.deepEqual(e.extract('hello world'), []);
    });

    it('extracts single code block', () => {
      const e = new MarkdownCodeExtractor();
      const md = '```\nconsole.log("hi")\n```';
      const blocks = e.extract(md);
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].code, 'console.log("hi")');
    });

    it('extracts language tag', () => {
      const e = new MarkdownCodeExtractor();
      const md = '```typescript\nconst x = 1;\n```';
      const blocks = e.extract(md);
      assert.equal(blocks[0].language, 'typescript');
    });

    it('returns empty string for language when not specified', () => {
      const e = new MarkdownCodeExtractor();
      const blocks = e.extract('```\ncode\n```');
      assert.equal(blocks[0].language, '');
    });

    it('extracts multiple code blocks', () => {
      const e = new MarkdownCodeExtractor();
      const md = '```js\nconsole.log(1)\n```\ntext\n```python\nprint(2)\n```';
      const blocks = e.extract(md);
      assert.equal(blocks.length, 2);
      assert.equal(blocks[0].language, 'js');
      assert.equal(blocks[1].language, 'python');
    });

    it('handles multiline code', () => {
      const e = new MarkdownCodeExtractor();
      const md = '```\nline1\nline2\nline3\n```';
      const blocks = e.extract(md);
      assert.equal(blocks[0].code, 'line1\nline2\nline3');
    });

    it('trims trailing newline from code', () => {
      const e = new MarkdownCodeExtractor();
      const blocks = e.extract('```\ncode\n```');
      assert.equal(blocks[0].code, 'code');
    });
  });

  describe('extractByLanguage', () => {
    it('returns only blocks matching language', () => {
      const e = new MarkdownCodeExtractor();
      const md = '```js\nconst a=1\n```\n```py\nprint()\n```\n```js\nconst b=2\n```';
      const blocks = e.extractByLanguage(md, 'js');
      assert.equal(blocks.length, 2);
    });

    it('returns empty when no language match', () => {
      const e = new MarkdownCodeExtractor();
      const blocks = e.extractByLanguage('```js\ncode\n```', 'python');
      assert.deepEqual(blocks, []);
    });
  });

  describe('hasCodeBlocks', () => {
    it('returns false for plain text', () => {
      const e = new MarkdownCodeExtractor();
      assert.equal(e.hasCodeBlocks('hello'), false);
    });
    it('returns true when code blocks present', () => {
      const e = new MarkdownCodeExtractor();
      assert.equal(e.hasCodeBlocks('```\ncode\n```'), true);
    });
  });
});
