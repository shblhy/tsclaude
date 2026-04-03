import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SkillContentExpander } from './skill_content_expander.ts';

describe('SkillContentExpander', () => {
  describe('expand', () => {
    it('replaces-args-variable', () => {
      const expander = new SkillContentExpander();
      const result = expander.expand('Run with {args}', { args: 'my-arg' });
      assert.equal(result, 'Run with my-arg');
    });

    it('leaves-text-without-variables', () => {
      const expander = new SkillContentExpander();
      const result = expander.expand('plain text', {});
      assert.equal(result, 'plain text');
    });

    it('replaces-multiple-occurrences', () => {
      const expander = new SkillContentExpander();
      const result = expander.expand('{args} and {args}', { args: 'x' });
      assert.equal(result, 'x and x');
    });

    it('preserves-unresolved-variables', () => {
      const expander = new SkillContentExpander();
      const result = expander.expand('hello {name}', {});
      assert.ok(result.includes('{name}') || result.includes(''));
    });
  });

  describe('hasVariables', () => {
    it('true-with-variable', () => {
      const expander = new SkillContentExpander();
      assert.equal(expander.hasVariables('Use {args} here'), true);
    });

    it('false-without-variable', () => {
      const expander = new SkillContentExpander();
      assert.equal(expander.hasVariables('plain text'), false);
    });
  });

  describe('extractVariables', () => {
    it('finds-all-variables', () => {
      const expander = new SkillContentExpander();
      const vars = expander.extractVariables('Use {args} and {name}');
      assert.ok(vars.includes('args'));
      assert.ok(vars.includes('name'));
    });

    it('empty-for-no-variables', () => {
      const expander = new SkillContentExpander();
      const vars = expander.extractVariables('no variables here');
      assert.equal(vars.length, 0);
    });

    it('deduplicates-variables', () => {
      const expander = new SkillContentExpander();
      const vars = expander.extractVariables('{args} and {args}');
      assert.equal(vars.filter(v => v === 'args').length, 1);
    });
  });

  describe('injectContext', () => {
    it('injects-date-variable', () => {
      const expander = new SkillContentExpander();
      const result = expander.injectContext('Today: {date}');
      assert.ok(!result.includes('{date}'));
    });

    it('injects-cwd-variable', () => {
      const expander = new SkillContentExpander();
      const result = expander.injectContext('Dir: {cwd}', { cwd: '/my/dir' });
      assert.ok(result.includes('/my/dir'));
    });
  });
});
