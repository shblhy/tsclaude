import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PasteContentProcessor } from './paste_content_processor.js';

describe('PasteContentProcessor', () => {
  describe('detectType', () => {
    it('detects JSON content', () => {
      const p = new PasteContentProcessor();
      assert.equal(p.detectType('{"key": "value"}'), 'json');
    });

    it('detects code content', () => {
      const p = new PasteContentProcessor();
      assert.equal(p.detectType('function foo() { return 1; }'), 'code');
    });

    it('detects plain text', () => {
      const p = new PasteContentProcessor();
      assert.equal(p.detectType('Hello world this is text'), 'text');
    });
  });

  describe('truncate', () => {
    it('truncates long content', () => {
      const p = new PasteContentProcessor();
      const result = p.truncate('a'.repeat(1000), 100);
      assert.ok(result.length <= 103); // 100 + '...'
    });

    it('preserves short content', () => {
      const p = new PasteContentProcessor();
      assert.equal(p.truncate('hello', 100), 'hello');
    });
  });

  describe('wrapInCodeBlock', () => {
    it('wraps content in code fence', () => {
      const p = new PasteContentProcessor();
      const wrapped = p.wrapInCodeBlock('const x = 1;', 'typescript');
      assert.ok(wrapped.startsWith('```typescript'));
      assert.ok(wrapped.endsWith('```'));
    });

    it('wraps without language', () => {
      const p = new PasteContentProcessor();
      const wrapped = p.wrapInCodeBlock('content');
      assert.ok(wrapped.startsWith('```'));
    });
  });

  describe('isLarge', () => {
    it('returns true for content over threshold', () => {
      const p = new PasteContentProcessor();
      assert.ok(p.isLarge('a'.repeat(10000)));
    });

    it('returns false for small content', () => {
      const p = new PasteContentProcessor();
      assert.ok(!p.isLarge('small'));
    });
  });

  describe('sanitize', () => {
    it('removes null bytes', () => {
      const p = new PasteContentProcessor();
      assert.ok(!p.sanitize('hello\x00world').includes('\x00'));
    });

    it('preserves normal text', () => {
      const p = new PasteContentProcessor();
      assert.equal(p.sanitize('hello world'), 'hello world');
    });
  });
});
