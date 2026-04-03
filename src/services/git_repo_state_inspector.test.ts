/**
 * TDD: GitRepoStateInspector - Git 仓库状态检查器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GitRepoStateInspector, GitRepoState, GitFileStatus } from './git_repo_state_inspector.js';

describe('GitRepoStateInspector', () => {
  it('parses clean repo state', () => {
    const inspector = new GitRepoStateInspector({
      execGit: async (args) => {
        if (args[0] === 'status') return { stdout: '', stderr: '' };
        if (args[0] === 'branch') return { stdout: 'main\n', stderr: '' };
        if (args[0] === 'rev-parse') return { stdout: 'abc1234\n', stderr: '' };
        return { stdout: '', stderr: '' };
      },
    });
    return inspector.inspect('/repo').then((state) => {
      assert.equal(state.branch, 'main');
      assert.equal(state.headCommit, 'abc1234');
      assert.equal(state.isClean, true);
      assert.equal(state.stagedFiles.length, 0);
      assert.equal(state.unstagedFiles.length, 0);
      assert.equal(state.untrackedFiles.length, 0);
    });
  });

  it('parses modified and staged files', () => {
    const inspector = new GitRepoStateInspector({
      execGit: async (args) => {
        if (args[0] === 'status') {
          return { stdout: 'M  src/foo.ts\n M src/bar.ts\n?? new.ts\n', stderr: '' };
        }
        if (args[0] === 'branch') return { stdout: 'feature\n', stderr: '' };
        if (args[0] === 'rev-parse') return { stdout: 'def5678\n', stderr: '' };
        return { stdout: '', stderr: '' };
      },
    });
    return inspector.inspect('/repo').then((state) => {
      assert.equal(state.branch, 'feature');
      assert.equal(state.isClean, false);
      assert.equal(state.stagedFiles.length, 1);
      assert.equal(state.stagedFiles[0].path, 'src/foo.ts');
      assert.equal(state.stagedFiles[0].status, GitFileStatus.Modified);
      assert.equal(state.unstagedFiles.length, 1);
      assert.equal(state.unstagedFiles[0].path, 'src/bar.ts');
      assert.equal(state.untrackedFiles.length, 1);
      assert.equal(state.untrackedFiles[0], 'new.ts');
    });
  });

  it('parses added and deleted files', () => {
    const inspector = new GitRepoStateInspector({
      execGit: async (args) => {
        if (args[0] === 'status') {
          return { stdout: 'A  added.ts\nD  deleted.ts\n', stderr: '' };
        }
        if (args[0] === 'branch') return { stdout: 'main\n', stderr: '' };
        if (args[0] === 'rev-parse') return { stdout: 'aaa0001\n', stderr: '' };
        return { stdout: '', stderr: '' };
      },
    });
    return inspector.inspect('/repo').then((state) => {
      assert.equal(state.stagedFiles.length, 2);
      const added = state.stagedFiles.find((f) => f.path === 'added.ts');
      const deleted = state.stagedFiles.find((f) => f.path === 'deleted.ts');
      assert.equal(added?.status, GitFileStatus.Added);
      assert.equal(deleted?.status, GitFileStatus.Deleted);
    });
  });

  it('reports detached HEAD when branch is empty', () => {
    const inspector = new GitRepoStateInspector({
      execGit: async (args) => {
        if (args[0] === 'status') return { stdout: '', stderr: '' };
        if (args[0] === 'branch') return { stdout: '', stderr: '' };
        if (args[0] === 'rev-parse') return { stdout: 'bbb9999\n', stderr: '' };
        return { stdout: '', stderr: '' };
      },
    });
    return inspector.inspect('/repo').then((state) => {
      assert.equal(state.branch, null);
      assert.equal(state.isDetachedHead, true);
    });
  });

  it('isClean is false when untracked files exist', () => {
    const inspector = new GitRepoStateInspector({
      execGit: async (args) => {
        if (args[0] === 'status') return { stdout: '?? untracked.txt\n', stderr: '' };
        if (args[0] === 'branch') return { stdout: 'main\n', stderr: '' };
        if (args[0] === 'rev-parse') return { stdout: 'ccc1111\n', stderr: '' };
        return { stdout: '', stderr: '' };
      },
    });
    return inspector.inspect('/repo').then((state) => {
      assert.equal(state.isClean, false);
      assert.equal(state.untrackedFiles.length, 1);
    });
  });

  it('returns summary string', () => {
    const inspector = new GitRepoStateInspector({
      execGit: async (args) => {
        if (args[0] === 'status') {
          return { stdout: 'M  a.ts\n M b.ts\n?? c.ts\n', stderr: '' };
        }
        if (args[0] === 'branch') return { stdout: 'main\n', stderr: '' };
        if (args[0] === 'rev-parse') return { stdout: 'ddd2222\n', stderr: '' };
        return { stdout: '', stderr: '' };
      },
    });
    return inspector.inspect('/repo').then((state) => {
      const summary = inspector.summarize(state);
      assert.ok(summary.includes('main'));
      assert.ok(summary.includes('staged:1'));
      assert.ok(summary.includes('unstaged:1'));
      assert.ok(summary.includes('untracked:1'));
    });
  });
});
