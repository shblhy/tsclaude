import { describe, it } from 'node:test';
import assert from 'node:assert';
import { PathUtils } from './path_utils.js';

describe('PathUtils', () => {
  it('should join paths', () => {
    assert.strictEqual(PathUtils.join('a', 'b', 'c'), 'a/b/c');
  });

  it('should normalize path', () => {
    assert.strictEqual(PathUtils.normalize('a//b///c'), 'a/b/c');
  });

  it('should get basename', () => {
    assert.strictEqual(PathUtils.basename('/path/to/file.txt'), 'file.txt');
  });

  it('should get dirname', () => {
    assert.strictEqual(PathUtils.dirname('/path/to/file.txt'), '/path/to');
  });

  it('should get extension', () => {
    assert.strictEqual(PathUtils.extname('file.txt'), '.txt');
  });

  it('should check if absolute', () => {
    assert.strictEqual(PathUtils.isAbsolute('/path/to/file'), true);
    assert.strictEqual(PathUtils.isAbsolute('relative/path'), false);
  });

  it('should resolve path', () => {
    const result = PathUtils.resolve('a', 'b');
    assert.ok(result.includes('a'));
  });

  it('should get relative path', () => {
    const result = PathUtils.relative('/a/b/c', '/a/b/d');
    assert.ok(result.length > 0);
  });

  it('should parse path', () => {
    const result = PathUtils.parse('/path/to/file.txt');
    assert.strictEqual(result.name, 'file');
    assert.strictEqual(result.ext, '.txt');
  });
});
