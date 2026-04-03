/**
 * EnvPromptExpander TDD 测试
 * {{env:VAR}} 和 {{env:VAR|default}} 展开逻辑
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { expandEnvVars, validateEnvExpansion } from './env_prompt_expander.js';

describe('expandEnvVars', () => {
  before(() => {
    process.env['TEST_VAR'] = 'hello_world';
    process.env['EMPTY_VAR'] = '';
  });

  after(() => {
    delete process.env['TEST_VAR'];
    delete process.env['EMPTY_VAR'];
  });

  it('expands known env variable', () => {
    const result = expandEnvVars('value is {{env:TEST_VAR}}');
    assert.equal(result.text, 'value is hello_world');
    assert.ok(result.expanded.includes('TEST_VAR'));
    assert.equal(result.missing.length, 0);
  });

  it('uses default value when var is missing', () => {
    const result = expandEnvVars('{{env:MISSING_VAR|fallback}}');
    assert.equal(result.text, 'fallback');
    assert.ok(result.expanded.includes('MISSING_VAR'));
    assert.equal(result.missing.length, 0);
  });

  it('keeps placeholder when var is missing and no default', () => {
    const result = expandEnvVars('{{env:MISSING_VAR}}');
    assert.equal(result.text, '{{env:MISSING_VAR}}');
    assert.ok(result.missing.includes('MISSING_VAR'));
    assert.equal(result.expanded.length, 0);
  });

  it('uses default when env var is empty string', () => {
    const result = expandEnvVars('{{env:EMPTY_VAR|mydefault}}');
    assert.equal(result.text, 'mydefault');
    assert.ok(result.expanded.includes('EMPTY_VAR'));
  });

  it('expands multiple variables in one string', () => {
    const result = expandEnvVars('a={{env:TEST_VAR}} b={{env:MISSING_VAR|x}}');
    assert.equal(result.text, 'a=hello_world b=x');
    assert.ok(result.expanded.includes('TEST_VAR'));
    assert.ok(result.expanded.includes('MISSING_VAR'));
  });

  it('does not expand non-env patterns', () => {
    const result = expandEnvVars('plain text {{other:FOO}}');
    assert.equal(result.text, 'plain text {{other:FOO}}');
  });

  it('returns unique expanded list for repeated vars', () => {
    const result = expandEnvVars('{{env:TEST_VAR}} {{env:TEST_VAR}}');
    assert.equal(result.expanded.filter(v => v === 'TEST_VAR').length, 1);
  });
});

describe('validateEnvExpansion', () => {
  before(() => {
    process.env['PRESENT_VAR'] = 'yes';
  });

  after(() => {
    delete process.env['PRESENT_VAR'];
  });

  it('reports missing vars without defaults', () => {
    const result = validateEnvExpansion('{{env:ABSENT_VAR}}');
    assert.ok(result.missingVars.includes('ABSENT_VAR'));
    assert.ok(result.allVars.includes('ABSENT_VAR'));
  });

  it('does not report missing for vars with defaults', () => {
    const result = validateEnvExpansion('{{env:ABSENT_VAR|default}}');
    assert.equal(result.missingVars.length, 0);
    assert.ok(result.allVars.includes('ABSENT_VAR'));
  });

  it('does not report present vars as missing', () => {
    const result = validateEnvExpansion('{{env:PRESENT_VAR}}');
    assert.equal(result.missingVars.length, 0);
    assert.ok(result.allVars.includes('PRESENT_VAR'));
  });

  it('allVars is deduplicated', () => {
    const result = validateEnvExpansion('{{env:FOO}} {{env:FOO}}');
    assert.equal(result.allVars.filter(v => v === 'FOO').length, 1);
  });
});
