import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WorktreeBranchNamer } from './worktree_branch_namer.js';

describe('WorktreeBranchNamer', () => {
  describe('generate', () => {
    it('generates branch name with agent prefix', () => {
      const n = new WorktreeBranchNamer();
      const name = n.generate('agent-1', 'fix-bug');
      assert.ok(name.startsWith('agent-1'));
      assert.ok(name.includes('fix-bug'));
    });

    it('sanitizes spaces to hyphens', () => {
      const n = new WorktreeBranchNamer();
      const name = n.generate('agent', 'fix the bug');
      assert.ok(!name.includes(' '));
    });

    it('lowercases name', () => {
      const n = new WorktreeBranchNamer();
      const name = n.generate('AGENT', 'FIX-BUG');
      assert.equal(name, name.toLowerCase());
    });
  });

  describe('sanitize', () => {
    it('replaces spaces with hyphens', () => {
      const n = new WorktreeBranchNamer();
      assert.equal(n.sanitize('fix the bug'), 'fix-the-bug');
    });

    it('removes special characters', () => {
      const n = new WorktreeBranchNamer();
      assert.equal(n.sanitize('fix/bug@2024'), 'fix-bug-2024');
    });

    it('collapses multiple hyphens', () => {
      const n = new WorktreeBranchNamer();
      assert.equal(n.sanitize('fix--bug'), 'fix-bug');
    });

    it('removes leading/trailing hyphens', () => {
      const n = new WorktreeBranchNamer();
      assert.equal(n.sanitize('-fix-bug-'), 'fix-bug');
    });
  });

  describe('isValidBranchName', () => {
    it('accepts valid branch name', () => {
      const n = new WorktreeBranchNamer();
      assert.ok(n.isValidBranchName('agent-1/fix-bug'));
    });

    it('rejects branch with spaces', () => {
      const n = new WorktreeBranchNamer();
      assert.ok(!n.isValidBranchName('fix bug'));
    });

    it('rejects empty string', () => {
      const n = new WorktreeBranchNamer();
      assert.ok(!n.isValidBranchName(''));
    });

    it('rejects branch ending with .lock', () => {
      const n = new WorktreeBranchNamer();
      assert.ok(!n.isValidBranchName('fix-bug.lock'));
    });
  });

  describe('parseWorktreePath', () => {
    it('extracts agent and task from branch name', () => {
      const n = new WorktreeBranchNamer();
      const parts = n.parseWorktreePath('agent-1-fix-bug');
      assert.ok(parts !== null);
    });

    it('returns null for invalid format', () => {
      const n = new WorktreeBranchNamer();
      const parts = n.parseWorktreePath('');
      assert.equal(parts, null);
    });
  });

  describe('generateUnique', () => {
    it('appends suffix to ensure uniqueness', () => {
      const n = new WorktreeBranchNamer();
      const existing = ['agent-1-fix-bug'];
      const name = n.generateUnique('agent-1', 'fix-bug', existing);
      assert.ok(!existing.includes(name) || name !== 'agent-1-fix-bug');
    });

    it('returns base name when not in existing', () => {
      const n = new WorktreeBranchNamer();
      const name = n.generateUnique('agent-1', 'fix-bug', []);
      assert.ok(name.startsWith('agent-1'));
    });
  });
});
