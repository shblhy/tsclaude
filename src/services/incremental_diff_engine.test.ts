/**
 * TDD: IncrementalDiffEngine - 增量差异引擎
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { IncrementalDiffEngine, DiffHunk, DiffLineKind } from './incremental_diff_engine.js';

describe('IncrementalDiffEngine', () => {
  it('returns empty hunks for identical content', () => {
    const engine = new IncrementalDiffEngine();
    const hunks = engine.diff('abc\ndef\n', 'abc\ndef\n');
    assert.equal(hunks.length, 0);
  });

  it('detects single line addition', () => {
    const engine = new IncrementalDiffEngine();
    const hunks = engine.diff('a\nb\n', 'a\nb\nc\n');
    assert.equal(hunks.length, 1);
    const hunk = hunks[0];
    const added = hunk.lines.filter((l) => l.kind === DiffLineKind.Added);
    assert.equal(added.length, 1);
    assert.equal(added[0].text, 'c');
  });

  it('detects single line deletion', () => {
    const engine = new IncrementalDiffEngine();
    const hunks = engine.diff('a\nb\nc\n', 'a\nc\n');
    const removed = hunks.flatMap((h) => h.lines).filter((l) => l.kind === DiffLineKind.Removed);
    assert.equal(removed.length, 1);
    assert.equal(removed[0].text, 'b');
  });

  it('detects line modification as remove+add', () => {
    const engine = new IncrementalDiffEngine();
    const hunks = engine.diff('hello\n', 'world\n');
    assert.equal(hunks.length, 1);
    const lines = hunks[0].lines;
    assert.ok(lines.some((l) => l.kind === DiffLineKind.Removed && l.text === 'hello'));
    assert.ok(lines.some((l) => l.kind === DiffLineKind.Added && l.text === 'world'));
  });

  it('hunk includes context lines', () => {
    const engine = new IncrementalDiffEngine({ contextLines: 1 });
    const hunks = engine.diff('a\nb\nc\nd\n', 'a\nB\nc\nd\n');
    assert.equal(hunks.length, 1);
    const ctx = hunks[0].lines.filter((l) => l.kind === DiffLineKind.Context);
    // Should have 'a' before and 'c' after as context
    assert.ok(ctx.some((l) => l.text === 'a'));
    assert.ok(ctx.some((l) => l.text === 'c'));
  });

  it('hunks have correct oldStart/newStart line numbers', () => {
    // contextLines=0 so hunk starts exactly at the changed line
    const engine = new IncrementalDiffEngine({ contextLines: 0 });
    const hunks = engine.diff('x\ny\nz\n', 'x\nY\nz\n');
    assert.equal(hunks.length, 1);
    assert.equal(hunks[0].oldStart, 2); // 1-indexed, line 2 is 'y'
    assert.equal(hunks[0].newStart, 2);
  });

  it('addedLines and removedLines counts are correct', () => {
    const engine = new IncrementalDiffEngine();
    const hunks = engine.diff('a\nb\n', 'a\nb\nc\nd\n');
    const stats = engine.stats(hunks);
    assert.equal(stats.addedLines, 2);
    assert.equal(stats.removedLines, 0);
  });

  it('toUnifiedDiff produces @@ header lines', () => {
    const engine = new IncrementalDiffEngine();
    const hunks = engine.diff('a\nb\n', 'a\nc\n');
    const unified = engine.toUnifiedDiff(hunks, 'old.ts', 'new.ts');
    assert.ok(unified.includes('--- old.ts'));
    assert.ok(unified.includes('+++ new.ts'));
    assert.ok(unified.includes('@@'));
  });
});
