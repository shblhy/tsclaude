import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SystemPromptPartRegistry } from './system_prompt_part_registry.js';

describe('SystemPromptPartRegistry', () => {
  describe('register', () => {
    it('registers a part', () => {
      const r = new SystemPromptPartRegistry();
      r.register('core', 'You are Claude Code.');
      assert.ok(r.hasPart('core'));
    });
  });

  describe('hasPart', () => {
    it('returns false for unregistered', () => {
      const r = new SystemPromptPartRegistry();
      assert.ok(!r.hasPart('unknown'));
    });

    it('returns true after registration', () => {
      const r = new SystemPromptPartRegistry();
      r.register('core', 'content');
      assert.ok(r.hasPart('core'));
    });
  });

  describe('build', () => {
    it('joins all parts', () => {
      const r = new SystemPromptPartRegistry();
      r.register('part1', 'First part');
      r.register('part2', 'Second part');
      const prompt = r.build();
      assert.ok(prompt.includes('First part'));
      assert.ok(prompt.includes('Second part'));
    });

    it('returns empty for no parts', () => {
      const r = new SystemPromptPartRegistry();
      assert.equal(r.build(), '');
    });
  });

  describe('remove', () => {
    it('removes registered part', () => {
      const r = new SystemPromptPartRegistry();
      r.register('core', 'content');
      r.remove('core');
      assert.ok(!r.hasPart('core'));
    });
  });

  describe('getPriority', () => {
    it('returns registered priority', () => {
      const r = new SystemPromptPartRegistry();
      r.register('core', 'content', 100);
      assert.equal(r.getPriority('core'), 100);
    });

    it('returns default priority', () => {
      const r = new SystemPromptPartRegistry();
      r.register('core', 'content');
      assert.equal(r.getPriority('core'), 0);
    });
  });

  describe('buildOrdered', () => {
    it('orders parts by priority descending', () => {
      const r = new SystemPromptPartRegistry();
      r.register('low', 'Low priority content', 1);
      r.register('high', 'High priority content', 100);
      const prompt = r.buildOrdered();
      assert.ok(prompt.indexOf('High priority') < prompt.indexOf('Low priority'));
    });
  });
});
