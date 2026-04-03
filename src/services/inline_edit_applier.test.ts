import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { InlineEditApplier } from './inline_edit_applier';

describe('InlineEditApplier', () => {
  it('should replace exact match', () => {
    const applier = new InlineEditApplier();
    const result = applier.apply('Hello world', 'world', 'TypeScript');
    assert.equal(result.content, 'Hello TypeScript');
  });

  it('should throw when old_string not found', () => {
    const applier = new InlineEditApplier();
    assert.throws(() => applier.apply('Hello world', 'missing', 'x'), /not found/i);
  });

  it('should throw when old_string appears multiple times', () => {
    const applier = new InlineEditApplier();
    assert.throws(
      () => applier.apply('aaa bbb aaa', 'aaa', 'ccc'),
      /multiple/i
    );
  });

  it('should replace all when replaceAll option is set', () => {
    const applier = new InlineEditApplier();
    const result = applier.apply('foo bar foo', 'foo', 'baz', { replaceAll: true });
    assert.equal(result.content, 'baz bar baz');
  });

  it('should return replacement count', () => {
    const applier = new InlineEditApplier();
    const result = applier.apply('a b a c a', 'a', 'x', { replaceAll: true });
    assert.equal(result.replacements, 3);
  });

  it('should handle multiline old string', () => {
    const applier = new InlineEditApplier();
    const original = 'line1\nline2\nline3';
    const result = applier.apply(original, 'line1\nline2', 'replaced');
    assert.equal(result.content, 'replaced\nline3');
  });

  it('should handle empty new_string (deletion)', () => {
    const applier = new InlineEditApplier();
    const result = applier.apply('before DELETE after', ' DELETE', '');
    assert.equal(result.content, 'before after');
  });

  it('should return unchanged false when replacement made', () => {
    const applier = new InlineEditApplier();
    const result = applier.apply('hello', 'hello', 'bye');
    assert.equal(result.unchanged, false);
  });

  it('should detect identical replacement as unchanged', () => {
    const applier = new InlineEditApplier();
    const result = applier.apply('hello', 'hello', 'hello');
    assert.equal(result.unchanged, true);
  });
});
