/**
 * Tests for NamespaceRegistry
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { NamespaceRegistry } from './namespace_registry.js';

describe('NamespaceRegistry', () => {
  describe('register/get', () => {
    it('registers and retrieves value', () => {
      const r = new NamespaceRegistry<string>();
      r.register('tools', 'read_file', 'read');
      assert.equal(r.get('tools', 'read_file'), 'read');
    });
    it('returns undefined for unknown namespace', () => {
      const r = new NamespaceRegistry<string>();
      assert.equal(r.get('unknown', 'key'), undefined);
    });
    it('returns undefined for unknown key', () => {
      const r = new NamespaceRegistry<string>();
      r.register('ns', 'a', 'value');
      assert.equal(r.get('ns', 'b'), undefined);
    });
    it('overwrites existing value', () => {
      const r = new NamespaceRegistry<string>();
      r.register('ns', 'key', 'old');
      r.register('ns', 'key', 'new');
      assert.equal(r.get('ns', 'key'), 'new');
    });
  });

  describe('has', () => {
    it('returns false for unknown', () => {
      const r = new NamespaceRegistry<string>();
      assert.equal(r.has('ns', 'key'), false);
    });
    it('returns true after register', () => {
      const r = new NamespaceRegistry<string>();
      r.register('ns', 'key', 'val');
      assert.equal(r.has('ns', 'key'), true);
    });
    it('returns false after unregister', () => {
      const r = new NamespaceRegistry<string>();
      r.register('ns', 'key', 'val');
      r.unregister('ns', 'key');
      assert.equal(r.has('ns', 'key'), false);
    });
  });

  describe('getNamespace', () => {
    it('returns empty object for unknown namespace', () => {
      const r = new NamespaceRegistry<number>();
      assert.deepEqual(r.getNamespace('ns'), {});
    });
    it('returns all keys in namespace', () => {
      const r = new NamespaceRegistry<number>();
      r.register('math', 'pi', 3.14);
      r.register('math', 'e', 2.71);
      const ns = r.getNamespace('math');
      assert.equal(ns['pi'], 3.14);
      assert.equal(ns['e'], 2.71);
    });
  });

  describe('listNamespaces', () => {
    it('returns empty array initially', () => {
      const r = new NamespaceRegistry<string>();
      assert.deepEqual(r.listNamespaces(), []);
    });
    it('returns registered namespaces', () => {
      const r = new NamespaceRegistry<string>();
      r.register('a', 'k', 'v');
      r.register('b', 'k', 'v');
      const ns = r.listNamespaces().sort();
      assert.deepEqual(ns, ['a', 'b']);
    });
  });
});
