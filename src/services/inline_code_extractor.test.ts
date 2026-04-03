/**
 * TDD: InlineCodeExtractor - 内联代码块提取器
 *
 * 对应 Claude Code 的消息处理层：
 * - 从 Markdown 文本中提取 ``` 代码块
 * - 支持语言标记（```typescript、```python 等）
 * - 提取内联反引号代码（`code`）
 * - 返回提取的代码块列表及元数据
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { InlineCodeExtractor } from './inline_code_extractor.js';

describe('InlineCodeExtractor', () => {
  const extractor = new InlineCodeExtractor();

  describe('extractFencedBlocks', () => {
    it('extracts single fenced code block', () => {
      const text = 'Here is code:\n```\nconsole.log("hi")\n```\nDone.';
      const blocks = extractor.extractFencedBlocks(text);
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].code.trim(), 'console.log("hi")');
      assert.equal(blocks[0].language, '');
    });

    it('extracts code block with language tag', () => {
      const text = '```typescript\nconst x: number = 42;\n```';
      const blocks = extractor.extractFencedBlocks(text);
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].language, 'typescript');
      assert.ok(blocks[0].code.includes('const x'));
    });

    it('extracts multiple code blocks', () => {
      const text = '```js\nalert(1)\n```\nText\n```py\nprint(2)\n```';
      const blocks = extractor.extractFencedBlocks(text);
      assert.equal(blocks.length, 2);
      assert.equal(blocks[0].language, 'js');
      assert.equal(blocks[1].language, 'py');
    });

    it('returns empty array when no code blocks', () => {
      const text = 'No code here, just plain text.';
      assert.equal(extractor.extractFencedBlocks(text).length, 0);
    });

    it('handles empty code block', () => {
      const text = '```\n```';
      const blocks = extractor.extractFencedBlocks(text);
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].code.trim(), '');
    });
  });

  describe('extractInlineCode', () => {
    it('extracts single inline code', () => {
      const text = 'Use `const x = 1` for declaration.';
      const snippets = extractor.extractInlineCode(text);
      assert.equal(snippets.length, 1);
      assert.equal(snippets[0], 'const x = 1');
    });

    it('extracts multiple inline codes', () => {
      const text = 'Both `foo()` and `bar()` are functions.';
      const snippets = extractor.extractInlineCode(text);
      assert.equal(snippets.length, 2);
      assert.ok(snippets.includes('foo()'));
      assert.ok(snippets.includes('bar()'));
    });

    it('returns empty array when no inline code', () => {
      assert.equal(extractor.extractInlineCode('plain text').length, 0);
    });
  });

  describe('filterByLanguage', () => {
    it('filters blocks by language', () => {
      const text = '```ts\nconst a = 1\n```\n```py\nprint()\n```';
      const blocks = extractor.extractFencedBlocks(text);
      const ts = extractor.filterByLanguage(blocks, 'ts');
      assert.equal(ts.length, 1);
      assert.ok(ts[0].code.includes('const a'));
    });

    it('returns all blocks when language is empty string', () => {
      const text = '```ts\ncode1\n```\n```py\ncode2\n```';
      const blocks = extractor.extractFencedBlocks(text);
      assert.equal(extractor.filterByLanguage(blocks, '').length, 0);
    });
  });

  describe('countByLanguage', () => {
    it('returns language frequency map', () => {
      const text = '```ts\na\n```\n```ts\nb\n```\n```py\nc\n```';
      const blocks = extractor.extractFencedBlocks(text);
      const counts = extractor.countByLanguage(blocks);
      assert.equal(counts.get('ts'), 2);
      assert.equal(counts.get('py'), 1);
    });
  });
});
