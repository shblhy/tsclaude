/**
 * Tests for GitDiffParser
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GitDiffParser } from './git_diff_parser.js';

const SAMPLE_DIFF = `diff --git a/src/main.ts b/src/main.ts
index abc123..def456 100644
--- a/src/main.ts
+++ b/src/main.ts
@@ -1,5 +1,6 @@
 import { foo } from './foo';
-const x = 1;
+const x = 2;
+const y = 3;
 export default x;`;

describe('GitDiffParser', () => {
  describe('parse', () => {
    it('returns empty array for empty diff', () => {
      const p = new GitDiffParser();
      assert.deepEqual(p.parse(''), []);
    });

    it('parses file path', () => {
      const p = new GitDiffParser();
      const files = p.parse(SAMPLE_DIFF);
      assert.equal(files[0].path, 'src/main.ts');
    });

    it('counts added lines', () => {
      const p = new GitDiffParser();
      const files = p.parse(SAMPLE_DIFF);
      assert.equal(files[0].additions, 2);
    });

    it('counts deleted lines', () => {
      const p = new GitDiffParser();
      const files = p.parse(SAMPLE_DIFF);
      assert.equal(files[0].deletions, 1);
    });

    it('parses multiple files', () => {
      const p = new GitDiffParser();
      const diff2 = SAMPLE_DIFF + '\ndiff --git a/src/foo.ts b/src/foo.ts\nindex 111..222 100644\n--- a/src/foo.ts\n+++ b/src/foo.ts\n@@ -1,2 +1,2 @@\n-old\n+new\n context';
      const files = p.parse(diff2);
      assert.equal(files.length, 2);
    });
  });

  describe('getSummary', () => {
    it('returns file count', () => {
      const p = new GitDiffParser();
      const summary = p.getSummary(SAMPLE_DIFF);
      assert.equal(summary.fileCount, 1);
    });

    it('sums total additions', () => {
      const p = new GitDiffParser();
      const summary = p.getSummary(SAMPLE_DIFF);
      assert.equal(summary.totalAdditions, 2);
    });

    it('sums total deletions', () => {
      const p = new GitDiffParser();
      const summary = p.getSummary(SAMPLE_DIFF);
      assert.equal(summary.totalDeletions, 1);
    });
  });

  describe('getChangedFiles', () => {
    it('returns list of changed file paths', () => {
      const p = new GitDiffParser();
      const files = p.getChangedFiles(SAMPLE_DIFF);
      assert.deepEqual(files, ['src/main.ts']);
    });
    it('returns empty for empty diff', () => {
      const p = new GitDiffParser();
      assert.deepEqual(p.getChangedFiles(''), []);
    });
  });
});
