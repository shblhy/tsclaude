import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ClaudeMdIncludeProcessor } from './claude_md_include_processor.js';

describe('ClaudeMdIncludeProcessor', () => {
  describe('hasIncludes', () => {
    it('detects @include directive', () => {
      const p = new ClaudeMdIncludeProcessor();
      assert.ok(p.hasIncludes('@include ./guide.md'));
    });

    it('returns false for plain text', () => {
      const p = new ClaudeMdIncludeProcessor();
      assert.ok(!p.hasIncludes('This is plain text'));
    });

    it('detects multiple includes', () => {
      const p = new ClaudeMdIncludeProcessor();
      const text = '@include ./a.md\nsome text\n@include ./b.md';
      assert.ok(p.hasIncludes(text));
    });
  });

  describe('extractIncludes', () => {
    it('extracts single include path', () => {
      const p = new ClaudeMdIncludeProcessor();
      const paths = p.extractIncludes('@include ./guide.md');
      assert.deepEqual(paths, ['./guide.md']);
    });

    it('extracts multiple include paths', () => {
      const p = new ClaudeMdIncludeProcessor();
      const text = '@include ./a.md\n@include ./b.md';
      const paths = p.extractIncludes(text);
      assert.deepEqual(paths, ['./a.md', './b.md']);
    });

    it('returns empty for no includes', () => {
      const p = new ClaudeMdIncludeProcessor();
      assert.deepEqual(p.extractIncludes('plain text'), []);
    });
  });

  describe('replaceInclude', () => {
    it('replaces include directive with content', () => {
      const p = new ClaudeMdIncludeProcessor();
      const text = '@include ./guide.md';
      const result = p.replaceInclude(text, './guide.md', 'Guide content here');
      assert.equal(result, 'Guide content here');
    });

    it('preserves surrounding text', () => {
      const p = new ClaudeMdIncludeProcessor();
      const text = 'Before\n@include ./guide.md\nAfter';
      const result = p.replaceInclude(text, './guide.md', 'CONTENT');
      assert.ok(result.includes('Before'));
      assert.ok(result.includes('CONTENT'));
      assert.ok(result.includes('After'));
    });
  });

  describe('isRelativePath', () => {
    it('recognizes ./ prefix', () => {
      const p = new ClaudeMdIncludeProcessor();
      assert.ok(p.isRelativePath('./guide.md'));
    });

    it('recognizes ../ prefix', () => {
      const p = new ClaudeMdIncludeProcessor();
      assert.ok(p.isRelativePath('../docs/guide.md'));
    });

    it('rejects absolute path', () => {
      const p = new ClaudeMdIncludeProcessor();
      assert.ok(!p.isRelativePath('/absolute/path.md'));
    });
  });

  describe('stripIncludes', () => {
    it('removes all include directives', () => {
      const p = new ClaudeMdIncludeProcessor();
      const text = 'Line 1\n@include ./a.md\nLine 3';
      const result = p.stripIncludes(text);
      assert.ok(!result.includes('@include'));
      assert.ok(result.includes('Line 1'));
      assert.ok(result.includes('Line 3'));
    });
  });
});
