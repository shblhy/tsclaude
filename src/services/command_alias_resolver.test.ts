/**
 * Tests for CommandAliasResolver
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CommandAliasResolver } from './command_alias_resolver.js';

describe('CommandAliasResolver', () => {
  describe('register and resolve', () => {
    it('returns undefined for unknown alias', () => {
      const resolver = new CommandAliasResolver();
      assert.equal(resolver.resolve('unknown'), undefined);
    });

    it('resolves a registered alias', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gs', 'git status');
      assert.equal(resolver.resolve('gs'), 'git status');
    });

    it('resolves multiple aliases', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gs', 'git status');
      resolver.register('gl', 'git log --oneline');
      assert.equal(resolver.resolve('gs'), 'git status');
      assert.equal(resolver.resolve('gl'), 'git log --oneline');
    });

    it('overwrites existing alias on re-register', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gs', 'git status');
      resolver.register('gs', 'git status --short');
      assert.equal(resolver.resolve('gs'), 'git status --short');
    });
  });

  describe('unregister', () => {
    it('unregisters a known alias', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gs', 'git status');
      resolver.unregister('gs');
      assert.equal(resolver.resolve('gs'), undefined);
    });

    it('unregistering unknown alias is a no-op', () => {
      const resolver = new CommandAliasResolver();
      assert.doesNotThrow(() => resolver.unregister('nonexistent'));
    });
  });

  describe('expand', () => {
    it('returns original command when no alias matches', () => {
      const resolver = new CommandAliasResolver();
      assert.equal(resolver.expand('git status'), 'git status');
    });

    it('expands alias with no extra args', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gs', 'git status');
      assert.equal(resolver.expand('gs'), 'git status');
    });

    it('appends extra arguments to expanded alias', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gs', 'git status');
      assert.equal(resolver.expand('gs --short'), 'git status --short');
    });

    it('handles alias that is a prefix of a longer command', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gl', 'git log --oneline');
      assert.equal(resolver.expand('gl -5'), 'git log --oneline -5');
    });
  });

  describe('listAliases', () => {
    it('returns empty array when no aliases registered', () => {
      const resolver = new CommandAliasResolver();
      assert.deepEqual(resolver.listAliases(), []);
    });

    it('lists all registered aliases', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gs', 'git status');
      resolver.register('gl', 'git log --oneline');
      const aliases = resolver.listAliases().sort();
      assert.deepEqual(aliases, ['gl', 'gs']);
    });

    it('does not include unregistered aliases', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gs', 'git status');
      resolver.unregister('gs');
      assert.deepEqual(resolver.listAliases(), []);
    });
  });

  describe('hasAlias', () => {
    it('returns false for unknown alias', () => {
      const resolver = new CommandAliasResolver();
      assert.equal(resolver.hasAlias('gs'), false);
    });

    it('returns true for registered alias', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gs', 'git status');
      assert.equal(resolver.hasAlias('gs'), true);
    });

    it('returns false after unregister', () => {
      const resolver = new CommandAliasResolver();
      resolver.register('gs', 'git status');
      resolver.unregister('gs');
      assert.equal(resolver.hasAlias('gs'), false);
    });
  });
});
