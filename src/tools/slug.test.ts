import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Slug } from './slug.js';

describe('Slug', () => {
  it('should convert string to slug', () => {
    assert.strictEqual(Slug.create('Hello World'), 'hello-world');
    assert.strictEqual(Slug.create('Hello  World'), 'hello-world');
  });

  it('should remove special characters', () => {
    assert.strictEqual(Slug.create('Hello@World!'), 'hello-world');
    assert.strictEqual(Slug.create('Hello#World$'), 'hello-world');
  });

  it('should handle unicode characters', () => {
    assert.strictEqual(Slug.create('Héllo Wörld'), 'hello-world');
  });

  it('should trim dashes', () => {
    assert.strictEqual(Slug.create('-Hello World-'), 'hello-world');
    assert.strictEqual(Slug.create('--Hello--'), 'hello');
  });

  it('should use custom separator', () => {
    assert.strictEqual(Slug.create('Hello World', '_'), 'hello_world');
  });

  it('should handle empty string', () => {
    assert.strictEqual(Slug.create(''), '');
  });

  it('should handle numbers', () => {
    assert.strictEqual(Slug.create('Hello 123 World'), 'hello-123-world');
  });
});
