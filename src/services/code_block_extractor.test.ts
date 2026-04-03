import { describe, it, expect } from 'vitest';
import { CodeBlockExtractor } from './code_block_extractor.js';

describe('CodeBlockExtractor', () => {
  describe('extract', () => {
    it('returns empty array for text with no code blocks', () => {
      expect(CodeBlockExtractor.extract('plain text')).toEqual([]);
    });

    it('extracts a single fenced code block', () => {
      const text = '```js\nconsole.log("hello");\n```';
      const blocks = CodeBlockExtractor.extract(text);
      expect(blocks.length).toBe(1);
      expect(blocks[0].language).toBe('js');
      expect(blocks[0].code).toBe('console.log("hello");\n');
      expect(blocks[0].index).toBe(0);
    });

    it('extracts code block without language tag', () => {
      const text = '```\nsome code\n```';
      const blocks = CodeBlockExtractor.extract(text);
      expect(blocks.length).toBe(1);
      expect(blocks[0].language).toBe('');
    });

    it('extracts multiple code blocks', () => {
      const text = '```python\nprint("hi")\n```\n\nsome text\n\n```bash\necho hello\n```';
      const blocks = CodeBlockExtractor.extract(text);
      expect(blocks.length).toBe(2);
      expect(blocks[0].language).toBe('python');
      expect(blocks[0].index).toBe(0);
      expect(blocks[1].language).toBe('bash');
      expect(blocks[1].index).toBe(1);
    });

    it('assigns sequential index to each block', () => {
      const text = '```a\ncode1\n```\n```b\ncode2\n```\n```c\ncode3\n```';
      const blocks = CodeBlockExtractor.extract(text);
      expect(blocks.map(b => b.index)).toEqual([0, 1, 2]);
    });

    it('ignores unclosed code block', () => {
      const text = '```js\nconsole.log()\n(no closing fence)';
      const blocks = CodeBlockExtractor.extract(text);
      expect(blocks.length).toBe(0);
    });

    it('extracts code including newlines in content', () => {
      const text = '```ts\nconst a = 1;\nconst b = 2;\n```';
      const blocks = CodeBlockExtractor.extract(text);
      expect(blocks[0].code).toContain('const a = 1;');
      expect(blocks[0].code).toContain('const b = 2;');
    });

    it('handles language identifiers with numbers and dashes', () => {
      const text = '```c++\nint main(){}\n```';
      const blocks = CodeBlockExtractor.extract(text);
      expect(blocks.length).toBe(1);
      expect(blocks[0].language).toBe('c++');
    });
  });

  describe('extractFirst', () => {
    it('returns first code block', () => {
      const text = '```js\nalert(1)\n```\n\n```py\nprint(2)\n```';
      const first = CodeBlockExtractor.extractFirst(text);
      expect(first).toBeDefined();
      expect(first!.language).toBe('js');
    });

    it('returns undefined when no code blocks', () => {
      expect(CodeBlockExtractor.extractFirst('plain text')).toBeUndefined();
    });
  });

  describe('extractByLanguage', () => {
    it('returns only blocks matching the given language', () => {
      const text = '```js\ncode1\n```\n\n```python\ncode2\n```\n\n```js\ncode3\n```';
      const jsBlocks = CodeBlockExtractor.extractByLanguage(text, 'js');
      expect(jsBlocks.length).toBe(2);
      expect(jsBlocks.every(b => b.language === 'js')).toBe(true);
    });

    it('returns empty array when no blocks match language', () => {
      const text = '```js\ncode\n```';
      expect(CodeBlockExtractor.extractByLanguage(text, 'python')).toEqual([]);
    });

    it('returns empty array when no code blocks', () => {
      expect(CodeBlockExtractor.extractByLanguage('no code', 'js')).toEqual([]);
    });
  });
});
