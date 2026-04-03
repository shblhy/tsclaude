/**
 * TDD: FileContentHasher - 文件内容哈希器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FileContentHasher } from './file_content_hasher.js';

describe('FileContentHasher', () => {
  it('returns consistent sha256 hex hash for same content', () => {
    const hasher = new FileContentHasher();
    const h1 = hasher.hashContent('hello world');
    const h2 = hasher.hashContent('hello world');
    assert.equal(h1, h2);
    assert.match(h1, /^[0-9a-f]{64}$/);
  });

  it('returns different hashes for different content', () => {
    const hasher = new FileContentHasher();
    const h1 = hasher.hashContent('abc');
    const h2 = hasher.hashContent('xyz');
    assert.notEqual(h1, h2);
  });

  it('hashBuffer returns same result as hashContent for utf8 strings', () => {
    const hasher = new FileContentHasher();
    const str = 'test string 123';
    const hStr = hasher.hashContent(str);
    const hBuf = hasher.hashBuffer(Buffer.from(str, 'utf8'));
    assert.equal(hStr, hBuf);
  });

  it('shortHash returns first N chars of full hash', () => {
    const hasher = new FileContentHasher();
    const full = hasher.hashContent('sample');
    const short = hasher.shortHash('sample', 12);
    assert.equal(short, full.slice(0, 12));
  });

  it('hasChanged returns true when content differs from stored hash', () => {
    const hasher = new FileContentHasher();
    const path = '/some/file.ts';
    hasher.record(path, 'initial content');
    assert.equal(hasher.hasChanged(path, 'initial content'), false);
    assert.equal(hasher.hasChanged(path, 'modified content'), true);
  });

  it('hasChanged returns true for unknown path', () => {
    const hasher = new FileContentHasher();
    assert.equal(hasher.hasChanged('/unknown/path.ts', 'anything'), true);
  });

  it('remove deletes recorded hash so hasChanged returns true again', () => {
    const hasher = new FileContentHasher();
    const path = '/file.ts';
    hasher.record(path, 'content');
    hasher.remove(path);
    assert.equal(hasher.hasChanged(path, 'content'), true);
  });

  it('clear removes all stored hashes', () => {
    const hasher = new FileContentHasher();
    hasher.record('/a.ts', 'content-a');
    hasher.record('/b.ts', 'content-b');
    hasher.clear();
    assert.equal(hasher.size, 0);
  });

  it('size reflects current number of recorded paths', () => {
    const hasher = new FileContentHasher();
    assert.equal(hasher.size, 0);
    hasher.record('/x.ts', 'x');
    hasher.record('/y.ts', 'y');
    assert.equal(hasher.size, 2);
  });
});
