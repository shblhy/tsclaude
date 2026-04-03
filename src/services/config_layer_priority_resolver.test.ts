import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConfigLayerPriorityResolver } from './config_layer_priority_resolver.js';

describe('ConfigLayerPriorityResolver', () => {
  describe('resolve', () => {
    it('returns value from highest priority layer', () => {
      const r = new ConfigLayerPriorityResolver();
      r.setLayer('user', { key: 'user-val' }, 3);
      r.setLayer('project', { key: 'project-val' }, 2);
      assert.equal(r.resolve('key'), 'user-val');
    });

    it('falls back to lower priority when key missing in higher', () => {
      const r = new ConfigLayerPriorityResolver();
      r.setLayer('user', {}, 3);
      r.setLayer('project', { key: 'project-val' }, 2);
      assert.equal(r.resolve('key'), 'project-val');
    });

    it('returns undefined when key not found in any layer', () => {
      const r = new ConfigLayerPriorityResolver();
      r.setLayer('user', {}, 3);
      assert.equal(r.resolve('missing'), undefined);
    });
  });

  describe('resolveWithSource', () => {
    it('returns value and source layer name', () => {
      const r = new ConfigLayerPriorityResolver();
      r.setLayer('user', { key: 'val' }, 3);
      const result = r.resolveWithSource('key');
      assert.equal(result?.value, 'val');
      assert.equal(result?.source, 'user');
    });

    it('returns null when not found', () => {
      const r = new ConfigLayerPriorityResolver();
      assert.equal(r.resolveWithSource('missing'), null);
    });
  });

  describe('mergeAll', () => {
    it('merges all layers with priority precedence', () => {
      const r = new ConfigLayerPriorityResolver();
      r.setLayer('base', { a: 1, b: 2 }, 1);
      r.setLayer('user', { b: 99, c: 3 }, 2);
      const merged = r.mergeAll();
      assert.equal(merged.a, 1);
      assert.equal(merged.b, 99);
      assert.equal(merged.c, 3);
    });

    it('returns empty for no layers', () => {
      const r = new ConfigLayerPriorityResolver();
      assert.deepEqual(r.mergeAll(), {});
    });
  });

  describe('removeLayer', () => {
    it('removes layer so its values no longer resolved', () => {
      const r = new ConfigLayerPriorityResolver();
      r.setLayer('user', { key: 'user-val' }, 3);
      r.setLayer('project', { key: 'project-val' }, 2);
      r.removeLayer('user');
      assert.equal(r.resolve('key'), 'project-val');
    });
  });

  describe('getLayerNames', () => {
    it('returns all registered layer names', () => {
      const r = new ConfigLayerPriorityResolver();
      r.setLayer('base', {}, 1);
      r.setLayer('user', {}, 2);
      const names = r.getLayerNames();
      assert.ok(names.includes('base'));
      assert.ok(names.includes('user'));
    });

    it('returns empty for no layers', () => {
      const r = new ConfigLayerPriorityResolver();
      assert.equal(r.getLayerNames().length, 0);
    });
  });
});
