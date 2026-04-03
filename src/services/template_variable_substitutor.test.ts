/**
 * Tests for TemplateVariableSubstitutor
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TemplateVariableSubstitutor } from './template_variable_substitutor.js';

describe('TemplateVariableSubstitutor', () => {
  describe('substitute', () => {
    it('replaces single variable', () => {
      const s = new TemplateVariableSubstitutor();
      assert.equal(s.substitute('Hello {{name}}!', { name: 'Alice' }), 'Hello Alice!');
    });
    it('replaces multiple variables', () => {
      const s = new TemplateVariableSubstitutor();
      assert.equal(s.substitute('{{a}} + {{b}}', { a: '1', b: '2' }), '1 + 2');
    });
    it('replaces same variable multiple times', () => {
      const s = new TemplateVariableSubstitutor();
      assert.equal(s.substitute('{{x}} and {{x}}', { x: 'hello' }), 'hello and hello');
    });
    it('leaves unknown variables unchanged', () => {
      const s = new TemplateVariableSubstitutor();
      assert.equal(s.substitute('Hello {{unknown}}!', {}), 'Hello {{unknown}}!');
    });
    it('handles empty variables map', () => {
      const s = new TemplateVariableSubstitutor();
      assert.equal(s.substitute('no vars here', {}), 'no vars here');
    });
    it('handles empty template', () => {
      const s = new TemplateVariableSubstitutor();
      assert.equal(s.substitute('', { a: 'b' }), '');
    });
    it('handles numeric variable values', () => {
      const s = new TemplateVariableSubstitutor();
      assert.equal(s.substitute('count: {{n}}', { n: 42 }), 'count: 42');
    });
  });

  describe('extractVariables', () => {
    it('returns empty for template with no variables', () => {
      const s = new TemplateVariableSubstitutor();
      assert.deepEqual(s.extractVariables('hello world'), []);
    });
    it('extracts single variable', () => {
      const s = new TemplateVariableSubstitutor();
      assert.deepEqual(s.extractVariables('Hello {{name}}!'), ['name']);
    });
    it('extracts multiple unique variables', () => {
      const s = new TemplateVariableSubstitutor();
      const vars = s.extractVariables('{{a}} {{b}} {{a}}');
      assert.deepEqual([...new Set(vars)].sort(), ['a', 'b']);
    });
  });

  describe('hasUnresolvedVariables', () => {
    it('false for fully resolved template', () => {
      const s = new TemplateVariableSubstitutor();
      const result = s.substitute('Hello {{name}}!', { name: 'Bob' });
      assert.equal(s.hasUnresolvedVariables(result), false);
    });
    it('true when variables remain', () => {
      const s = new TemplateVariableSubstitutor();
      assert.equal(s.hasUnresolvedVariables('Hello {{name}}!'), true);
    });
  });
});
