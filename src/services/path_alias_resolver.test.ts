/**
 * Tests for PathAliasResolver
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PathAliasResolver } from './path_alias_resolver.js';

describe('PathAliasResolver', () => {
  describe('resolve', () => {
    it('returns unchanged path when no aliases defined', () => {
      const resolver = new PathAliasResolver({});
      assert.equal(resolver.resolve('src/utils/helper.ts'), 'src/utils/helper.ts');
    });

    it('resolves a simple alias', () => {
      const resolver = new PathAliasResolver({ '@': 'src' });
      assert.equal(resolver.resolve('@/utils/helper'), 'src/utils/helper');
    });

    it('resolves alias with trailing slash in definition', () => {
      const resolver = new PathAliasResolver({ '@/': 'src/' });
      assert.equal(resolver.resolve('@/utils/helper'), 'src/utils/helper');
    });

    it('resolves longer alias over shorter one', () => {
      const resolver = new PathAliasResolver({
        '@': 'src',
        '@components': 'src/components',
      });
      assert.equal(resolver.resolve('@components/Button'), 'src/components/Button');
    });

    it('does not expand alias in middle of path', () => {
      const resolver = new PathAliasResolver({ '@': 'src' });
      assert.equal(resolver.resolve('lib/@/utils'), 'lib/@/utils');
    });

    it('handles multiple aliases independently', () => {
      const resolver = new PathAliasResolver({
        '@': 'src',
        '~': 'home',
      });
      assert.equal(resolver.resolve('@/foo'), 'src/foo');
      assert.equal(resolver.resolve('~/bar'), 'home/bar');
    });

    it('returns unchanged when alias does not match path start', () => {
      const resolver = new PathAliasResolver({ '@': 'src' });
      assert.equal(resolver.resolve('lib/foo'), 'lib/foo');
    });

    it('resolves exact alias match with no suffix', () => {
      const resolver = new PathAliasResolver({ '@src': 'src/index' });
      assert.equal(resolver.resolve('@src'), 'src/index');
    });
  });

  describe('addAlias and removeAlias', () => {
    it('addAlias makes new alias resolvable', () => {
      const resolver = new PathAliasResolver({});
      resolver.addAlias('#lib', 'lib');
      assert.equal(resolver.resolve('#lib/foo'), 'lib/foo');
    });

    it('addAlias overrides existing alias', () => {
      const resolver = new PathAliasResolver({ '@': 'src' });
      resolver.addAlias('@', 'app/src');
      assert.equal(resolver.resolve('@/foo'), 'app/src/foo');
    });

    it('removeAlias stops resolution', () => {
      const resolver = new PathAliasResolver({ '@': 'src' });
      resolver.removeAlias('@');
      assert.equal(resolver.resolve('@/foo'), '@/foo');
    });

    it('removeAlias of unknown is no-op', () => {
      const resolver = new PathAliasResolver({});
      assert.doesNotThrow(() => resolver.removeAlias('unknown'));
    });
  });

  describe('listAliases', () => {
    it('returns empty object when no aliases', () => {
      const resolver = new PathAliasResolver({});
      assert.deepEqual(resolver.listAliases(), {});
    });

    it('returns all registered aliases', () => {
      const resolver = new PathAliasResolver({ '@': 'src', '~': 'home' });
      const aliases = resolver.listAliases();
      assert.equal(aliases['@'], 'src');
      assert.equal(aliases['~'], 'home');
    });

    it('does not include removed aliases', () => {
      const resolver = new PathAliasResolver({ '@': 'src', '~': 'home' });
      resolver.removeAlias('@');
      const aliases = resolver.listAliases();
      assert.equal('@' in aliases, false);
      assert.equal(aliases['~'], 'home');
    });
  });
});
