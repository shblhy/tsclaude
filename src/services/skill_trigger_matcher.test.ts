import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SkillTriggerMatcher } from './skill_trigger_matcher.js';

describe('SkillTriggerMatcher', () => {
  describe('matches', () => {
    it('matches exact slash command', () => {
      const m = new SkillTriggerMatcher();
      m.register('commit', ['/commit', '/git-commit']);
      assert.ok(m.matches('/commit', 'commit'));
    });

    it('matches alternate trigger', () => {
      const m = new SkillTriggerMatcher();
      m.register('commit', ['/commit', '/git-commit']);
      assert.ok(m.matches('/git-commit', 'commit'));
    });

    it('no match for unknown command', () => {
      const m = new SkillTriggerMatcher();
      m.register('commit', ['/commit']);
      assert.ok(!m.matches('/review', 'commit'));
    });

    it('case insensitive match', () => {
      const m = new SkillTriggerMatcher();
      m.register('commit', ['/commit']);
      assert.ok(m.matches('/COMMIT', 'commit'));
    });
  });

  describe('findSkill', () => {
    it('finds skill by trigger', () => {
      const m = new SkillTriggerMatcher();
      m.register('commit', ['/commit']);
      assert.equal(m.findSkill('/commit'), 'commit');
    });

    it('returns null for no match', () => {
      const m = new SkillTriggerMatcher();
      assert.equal(m.findSkill('/unknown'), null);
    });

    it('finds correct skill among multiple', () => {
      const m = new SkillTriggerMatcher();
      m.register('commit', ['/commit']);
      m.register('review', ['/review', '/pr']);
      assert.equal(m.findSkill('/pr'), 'review');
    });
  });

  describe('extractArgs', () => {
    it('extracts args after trigger', () => {
      const m = new SkillTriggerMatcher();
      const args = m.extractArgs('/commit fix bug in auth');
      assert.equal(args, 'fix bug in auth');
    });

    it('returns empty string for no args', () => {
      const m = new SkillTriggerMatcher();
      const args = m.extractArgs('/commit');
      assert.equal(args, '');
    });

    it('trims whitespace from args', () => {
      const m = new SkillTriggerMatcher();
      const args = m.extractArgs('/commit   hello world  ');
      assert.equal(args, 'hello world');
    });
  });

  describe('isSlashCommand', () => {
    it('recognizes slash prefix', () => {
      const m = new SkillTriggerMatcher();
      assert.ok(m.isSlashCommand('/commit'));
    });

    it('rejects non-slash', () => {
      const m = new SkillTriggerMatcher();
      assert.ok(!m.isSlashCommand('commit'));
    });

    it('rejects empty string', () => {
      const m = new SkillTriggerMatcher();
      assert.ok(!m.isSlashCommand(''));
    });
  });

  describe('listTriggers', () => {
    it('lists all triggers for a skill', () => {
      const m = new SkillTriggerMatcher();
      m.register('commit', ['/commit', '/git-commit']);
      const triggers = m.listTriggers('commit');
      assert.deepEqual(triggers, ['/commit', '/git-commit']);
    });

    it('returns empty for unknown skill', () => {
      const m = new SkillTriggerMatcher();
      assert.deepEqual(m.listTriggers('unknown'), []);
    });
  });

  describe('unregister', () => {
    it('removes skill triggers', () => {
      const m = new SkillTriggerMatcher();
      m.register('commit', ['/commit']);
      m.unregister('commit');
      assert.equal(m.findSkill('/commit'), null);
    });
  });
});
