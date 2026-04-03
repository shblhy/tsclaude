/**
 * TDD: Git Diff 解析器测试
 */
import { describe, it, expect } from 'vitest';
import { GitDiffParser } from './git_diff_parser.js';

const SIMPLE_DIFF = `diff --git a/src/hello.ts b/src/hello.ts
index abc1234..def5678 100644
--- a/src/hello.ts
+++ b/src/hello.ts
@@ -1,5 +1,6 @@
 function hello() {
-  console.log('hello');
+  console.log('hello world');
+  return true;
 }
`;

const NEW_FILE_DIFF = `diff --git a/src/new.ts b/src/new.ts
new file mode 100644
index 0000000..abc1234
--- /dev/null
+++ b/src/new.ts
@@ -0,0 +1,3 @@
+export function foo() {
+  return 42;
+}
`;

const DELETED_FILE_DIFF = `diff --git a/src/old.ts b/src/old.ts
deleted file mode 100644
index abc1234..0000000
--- a/src/old.ts
+++ /dev/null
@@ -1,3 +0,0 @@
-export function bar() {
-  return 0;
-}
`;

const MULTI_FILE_DIFF = SIMPLE_DIFF + '\n' + NEW_FILE_DIFF;

describe('GitDiffParser.parse', () => {
  it('returns empty array for empty diff', () => {
    expect(GitDiffParser.parse('')).toEqual([]);
    expect(GitDiffParser.parse('   ')).toEqual([]);
  });

  it('parses single modified file', () => {
    const files = GitDiffParser.parse(SIMPLE_DIFF);
    expect(files.length).toBe(1);
    expect(files[0].path).toBe('src/hello.ts');
    expect(files[0].isNew).toBe(false);
    expect(files[0].isDeleted).toBe(false);
  });

  it('counts additions and deletions', () => {
    const files = GitDiffParser.parse(SIMPLE_DIFF);
    expect(files[0].additions).toBe(2); // +2 lines
    expect(files[0].deletions).toBe(1); // -1 line
  });

  it('detects new file', () => {
    const files = GitDiffParser.parse(NEW_FILE_DIFF);
    expect(files.length).toBe(1);
    expect(files[0].isNew).toBe(true);
    expect(files[0].additions).toBe(3);
    expect(files[0].deletions).toBe(0);
  });

  it('detects deleted file', () => {
    const files = GitDiffParser.parse(DELETED_FILE_DIFF);
    expect(files.length).toBe(1);
    expect(files[0].isDeleted).toBe(true);
    expect(files[0].additions).toBe(0);
    expect(files[0].deletions).toBe(3);
  });

  it('parses multiple files', () => {
    const files = GitDiffParser.parse(MULTI_FILE_DIFF);
    expect(files.length).toBe(2);
    const paths = files.map(f => f.path);
    expect(paths).toContain('src/hello.ts');
    expect(paths).toContain('src/new.ts');
  });

  it('parses hunks with correct headers', () => {
    const files = GitDiffParser.parse(SIMPLE_DIFF);
    expect(files[0].hunks.length).toBeGreaterThan(0);
    // header is the part after @@, e.g. " function hello() {"
    expect(files[0].hunks[0].header).toBeDefined();
  });

  it('parses hunk line numbers', () => {
    const files = GitDiffParser.parse(SIMPLE_DIFF);
    const hunk = files[0].hunks[0];
    expect(hunk.oldStart).toBe(1);
    expect(hunk.newStart).toBe(1);
  });
});

describe('GitDiffParser.stats', () => {
  it('computes overall stats', () => {
    const files = GitDiffParser.parse(MULTI_FILE_DIFF);
    const stats = GitDiffParser.stats(files);
    expect(stats.filesChanged).toBe(2);
    expect(stats.totalAdditions).toBe(5); // 2 + 3
    expect(stats.totalDeletions).toBe(1); // 1 + 0
  });

  it('returns zero stats for empty files', () => {
    const stats = GitDiffParser.stats([]);
    expect(stats.filesChanged).toBe(0);
    expect(stats.totalAdditions).toBe(0);
    expect(stats.totalDeletions).toBe(0);
  });
});

describe('GitDiffParser.formatDiffStat', () => {
  it('formats diffstat output', () => {
    const files = GitDiffParser.parse(SIMPLE_DIFF);
    const stat = GitDiffParser.formatDiffStat(files);
    expect(stat).toContain('src/hello.ts');
    expect(stat).toContain('+');
    expect(stat).toContain('-');
  });

  it('returns summary line even for empty files', () => {
    const result = GitDiffParser.formatDiffStat([]);
    expect(result).toContain('0 files changed');
  });
});
