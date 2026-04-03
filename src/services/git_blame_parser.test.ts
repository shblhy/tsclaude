/**
 * GitBlameParser TDD 测试
 * git blame 输出解析：parse/stats/filterByLines/formatStats
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GitBlameParser } from './git_blame_parser.js';

// Sample git blame output in standard format
const SAMPLE_BLAME = `\
abc1234 (Alice Smith  2024-01-15 10:30:00 +0800  1) function hello() {
def5678 (Bob Jones    2024-02-20 14:00:00 +0900  2)   return "world";
abc1234 (Alice Smith  2024-01-15 10:30:00 +0800  3) }
def5678 (Bob Jones    2024-02-20 14:00:00 +0900  4) // end`;

describe('GitBlameParser.parse', () => {
  it('parses all lines from blame output', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    assert.equal(lines.length, 4);
  });

  it('parses commit hash correctly', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    assert.equal(lines[0].commit, 'abc1234');
    assert.equal(lines[1].commit, 'def5678');
  });

  it('parses line numbers correctly', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    assert.equal(lines[0].lineNumber, 1);
    assert.equal(lines[3].lineNumber, 4);
  });

  it('parses line content correctly', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    assert.equal(lines[0].content, 'function hello() {');
  });

  it('parses author name', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    assert.ok(lines[0].author.includes('Alice'));
    assert.ok(lines[1].author.includes('Bob'));
  });

  it('parses date', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    assert.ok(lines[0].date !== undefined);
    assert.ok(lines[0].date!.includes('2024-01-15'));
  });

  it('returns empty array for empty input', () => {
    assert.deepEqual(GitBlameParser.parse(''), []);
    assert.deepEqual(GitBlameParser.parse('   '), []);
  });

  it('skips blank lines gracefully', () => {
    const output = SAMPLE_BLAME + '\n\n\n';
    const lines = GitBlameParser.parse(output);
    assert.equal(lines.length, 4);
  });
});

describe('GitBlameParser.stats', () => {
  it('returns zeros for empty array', () => {
    const s = GitBlameParser.stats([]);
    assert.equal(s.totalLines, 0);
    assert.equal(s.authorCount, 0);
    assert.equal(s.commitCount, 0);
    assert.deepEqual(s.byAuthor, []);
  });

  it('counts total lines correctly', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    const s = GitBlameParser.stats(lines);
    assert.equal(s.totalLines, 4);
  });

  it('counts unique commits', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    const s = GitBlameParser.stats(lines);
    assert.equal(s.commitCount, 2); // abc1234 and def5678
  });

  it('counts unique authors', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    const s = GitBlameParser.stats(lines);
    assert.equal(s.authorCount, 2);
  });

  it('byAuthor sorted descending by lineCount', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    const s = GitBlameParser.stats(lines);
    // Both authors have 2 lines each
    assert.equal(s.byAuthor[0].lineCount, 2);
  });

  it('percentage adds up to ~100', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    const s = GitBlameParser.stats(lines);
    const total = s.byAuthor.reduce((acc, a) => acc + a.percentage, 0);
    assert.ok(total >= 99 && total <= 101);
  });
});

describe('GitBlameParser.filterByLines', () => {
  it('returns only lines in range', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    const filtered = GitBlameParser.filterByLines(lines, 2, 3);
    assert.equal(filtered.length, 2);
    assert.equal(filtered[0].lineNumber, 2);
    assert.equal(filtered[1].lineNumber, 3);
  });

  it('returns empty array when range has no matches', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    assert.deepEqual(GitBlameParser.filterByLines(lines, 100, 200), []);
  });
});

describe('GitBlameParser.formatStats', () => {
  it('returns "无 blame 数据" for zero lines', () => {
    const s = GitBlameParser.stats([]);
    assert.equal(GitBlameParser.formatStats(s), '无 blame 数据');
  });

  it('includes author and line count in output', () => {
    const lines = GitBlameParser.parse(SAMPLE_BLAME);
    const s = GitBlameParser.stats(lines);
    const text = GitBlameParser.formatStats(s);
    assert.ok(text.includes('总行数'));
    assert.ok(text.includes('4'));
  });
});
