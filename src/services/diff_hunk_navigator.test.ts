/**
 * TDD: DiffHunkNavigator - diff 区块导航器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DiffHunkNavigator, HunkType } from './diff_hunk_navigator.js';

const SIMPLE_DIFF = `@@ -1,4 +1,5 @@
 line1
-line2
+line2_modified
+line2b
 line3
 line4
@@ -10,3 +11,3 @@
 ctx1
-old_line
+new_line
 ctx2`;

describe('DiffHunkNavigator', () => {
  it('parses hunk count from unified diff', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    assert.equal(nav.hunkCount, 2);
  });

  it('starts at hunk 0', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    assert.equal(nav.currentIndex, 0);
  });

  it('next() moves to hunk 1', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    nav.next();
    assert.equal(nav.currentIndex, 1);
  });

  it('next() at last hunk stays at last', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    nav.next();
    nav.next(); // beyond last
    assert.equal(nav.currentIndex, 1);
  });

  it('prev() at first hunk stays at 0', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    nav.prev();
    assert.equal(nav.currentIndex, 0);
  });

  it('prev() after next() returns to 0', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    nav.next();
    nav.prev();
    assert.equal(nav.currentIndex, 0);
  });

  it('currentHunk() returns lines for current hunk', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    const hunk = nav.currentHunk();
    assert.ok(hunk.lines.some(l => l.includes('line2_modified')));
  });

  it('currentHunk() has header with @@ marker', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    const hunk = nav.currentHunk();
    assert.ok(hunk.header.startsWith('@@'));
  });

  it('counts added and removed lines per hunk', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    const hunk = nav.currentHunk();
    assert.equal(hunk.addedLines, 2);
    assert.equal(hunk.removedLines, 1);
  });

  it('goTo() jumps to specific hunk', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    nav.goTo(1);
    assert.equal(nav.currentIndex, 1);
    const hunk = nav.currentHunk();
    assert.ok(hunk.lines.some(l => l.includes('new_line')));
  });

  it('isAtFirst/isAtLast flags work correctly', () => {
    const nav = new DiffHunkNavigator(SIMPLE_DIFF);
    assert.equal(nav.isAtFirst, true);
    assert.equal(nav.isAtLast, false);
    nav.next();
    assert.equal(nav.isAtFirst, false);
    assert.equal(nav.isAtLast, true);
  });
});
