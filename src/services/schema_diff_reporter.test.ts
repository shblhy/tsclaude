/**
 * SchemaDiffReporter 单元测试
 * TDD: 先写测试
 *
 * Schema 差异报告器：比较两个 JSON Schema 对象，报告字段增删改
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SchemaDiffReporter } from './schema_diff_reporter.js';

describe('SchemaDiffReporter', () => {
  const reporter = new SchemaDiffReporter();

  describe('diff - no changes', () => {
    it('returns empty diff for identical schemas', () => {
      const schema = { type: 'object', properties: { name: { type: 'string' } } };
      const diff = reporter.diff(schema, schema);
      assert.equal(diff.added.length, 0);
      assert.equal(diff.removed.length, 0);
      assert.equal(diff.modified.length, 0);
    });

    it('reports no changes for empty schemas', () => {
      const diff = reporter.diff({}, {});
      assert.equal(diff.added.length, 0);
      assert.equal(diff.removed.length, 0);
      assert.equal(diff.modified.length, 0);
    });
  });

  describe('diff - added fields', () => {
    it('detects added top-level property', () => {
      const oldSchema = { properties: { name: { type: 'string' } } };
      const newSchema = { properties: { name: { type: 'string' }, age: { type: 'number' } } };
      const diff = reporter.diff(oldSchema, newSchema);
      assert.equal(diff.added.length, 1);
      assert.equal(diff.added[0], 'properties.age');
    });

    it('detects multiple added properties', () => {
      const oldSchema = { properties: {} };
      const newSchema = { properties: { a: { type: 'string' }, b: { type: 'number' } } };
      const diff = reporter.diff(oldSchema, newSchema);
      assert.equal(diff.added.length, 2);
      assert.ok(diff.added.includes('properties.a'));
      assert.ok(diff.added.includes('properties.b'));
    });
  });

  describe('diff - removed fields', () => {
    it('detects removed property', () => {
      const oldSchema = { properties: { name: { type: 'string' }, age: { type: 'number' } } };
      const newSchema = { properties: { name: { type: 'string' } } };
      const diff = reporter.diff(oldSchema, newSchema);
      assert.equal(diff.removed.length, 1);
      assert.equal(diff.removed[0], 'properties.age');
    });
  });

  describe('diff - modified fields', () => {
    it('detects type change in property', () => {
      const oldSchema = { properties: { count: { type: 'string' } } };
      const newSchema = { properties: { count: { type: 'number' } } };
      const diff = reporter.diff(oldSchema, newSchema);
      assert.equal(diff.modified.length, 1);
      assert.equal(diff.modified[0].path, 'properties.count.type');
      assert.equal(diff.modified[0].oldValue, 'string');
      assert.equal(diff.modified[0].newValue, 'number');
    });

    it('detects top-level type change', () => {
      const diff = reporter.diff({ type: 'object' }, { type: 'array' });
      assert.equal(diff.modified.length, 1);
      assert.equal(diff.modified[0].path, 'type');
    });
  });

  describe('hasChanges', () => {
    it('returns false for identical schemas', () => {
      const schema = { type: 'object' };
      assert.equal(reporter.hasChanges(schema, schema), false);
    });

    it('returns true when schemas differ', () => {
      assert.equal(reporter.hasChanges({ type: 'object' }, { type: 'array' }), true);
    });
  });

  describe('summary', () => {
    it('returns summary string with counts', () => {
      const oldSchema = { properties: { a: { type: 'string' } } };
      const newSchema = { properties: { b: { type: 'number' } } };
      const summary = reporter.summary(oldSchema, newSchema);
      assert.ok(summary.includes('added: 1'));
      assert.ok(summary.includes('removed: 1'));
    });

    it('returns "no changes" for identical schemas', () => {
      const schema = { type: 'object' };
      const summary = reporter.summary(schema, schema);
      assert.ok(summary.includes('no changes'));
    });
  });
});
