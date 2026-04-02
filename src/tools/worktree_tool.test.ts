import { describe, it } from 'node:test';
import assert from 'node:assert';
import { WorktreeTool } from './worktree_tool';

describe('WorktreeTool', () => {
  describe('validateWorktreeSlug', () => {
    it('should accept valid slugs', () => {
      assert.doesNotThrow(() => WorktreeTool.validateWorktreeSlug('feature-123'));
      assert.doesNotThrow(() => WorktreeTool.validateWorktreeSlug('user/feature'));
      assert.doesNotThrow(() => WorktreeTool.validateWorktreeSlug('fix_bug.v2'));
    });

    it('should reject path traversal', () => {
      assert.throws(() => WorktreeTool.validateWorktreeSlug('../escape'));
      assert.throws(() => WorktreeTool.validateWorktreeSlug('foo/../bar'));
      assert.throws(() => WorktreeTool.validateWorktreeSlug('.'));
    });

    it('should reject invalid characters', () => {
      assert.throws(() => WorktreeTool.validateWorktreeSlug('foo bar'));
      assert.throws(() => WorktreeTool.validateWorktreeSlug('foo@bar'));
    });

    it('should reject too long names', () => {
      assert.throws(() => WorktreeTool.validateWorktreeSlug('a'.repeat(65)));
    });
  });

  describe('generateWorktreeName', () => {
    it('should generate random name', () => {
      const name = WorktreeTool.generateWorktreeName();
      assert.match(name, /^[a-z]+-[a-z]+-[a-z]+$/);
    });
  });
});
