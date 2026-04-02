/**
 * HunkFormatter 测试
 *
 * 运行: npx tsx src/services/hunk_formatter.test.ts
 */

import { HunkFormatter } from './hunk_formatter.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testFormatSingleHunk() {
  const hunks = [
    {
      oldStart: 1,
      oldLines: 3,
      newStart: 1,
      newLines: 3,
      lines: [' line1', '-line2', '+line2 modified', ' line3'],
    },
  ];

  const result = HunkFormatter.format(hunks);
  assert(result.includes('@@ -1,3 +1,3 @@'), 'should contain hunk header');
  assert(result.includes(' line1'), 'should contain context line');
  assert(result.includes('-line2'), 'should contain deletion');
  assert(result.includes('+line2 modified'), 'should contain addition');
  console.log('✓ testFormatSingleHunk');
}

async function testFormatMultipleHunks() {
  const hunks = [
    {
      oldStart: 1,
      oldLines: 2,
      newStart: 1,
      newLines: 2,
      lines: ['-old1', '+new1', ' same'],
    },
    {
      oldStart: 10,
      oldLines: 1,
      newStart: 10,
      newLines: 2,
      lines: [' context', '+added'],
    },
  ];

  const result = HunkFormatter.format(hunks);
  assert(result.includes('@@ -1,2 +1,2 @@'), 'should contain first hunk header');
  assert(result.includes('@@ -10,1 +10,2 @@'), 'should contain second hunk header');
  console.log('✓ testFormatMultipleHunks');
}

async function testEmptyHunks() {
  const result = HunkFormatter.format([]);
  assert(result === '', 'empty hunks should return empty string');
  console.log('✓ testEmptyHunks');
}

async function testStats() {
  const hunks = [
    {
      oldStart: 1,
      oldLines: 4,
      newStart: 1,
      newLines: 4,
      lines: [' line1', '-removed', '+added', ' line2', ' line3'],
    },
  ];

  const stats = HunkFormatter.stats(hunks);
  assert(stats.additions === 1, 'should count 1 addition');
  assert(stats.deletions === 1, 'should count 1 deletion');
  assert(stats.contextLines === 3, 'should count 3 context lines');
  console.log('✓ testStats');
}

async function testStatsMultipleHunks() {
  const hunks = [
    { oldStart: 1, oldLines: 2, newStart: 1, newLines: 3, lines: ['+new1', '+new2', ' same'] },
    { oldStart: 5, oldLines: 2, newStart: 6, newLines: 1, lines: ['-del1', '-del2', ' ctx'] },
  ];

  const stats = HunkFormatter.stats(hunks);
  assert(stats.additions === 2, 'should count 2 additions');
  assert(stats.deletions === 2, 'should count 2 deletions');
  assert(stats.contextLines === 2, 'should count 2 context lines');
  console.log('✓ testStatsMultipleHunks');
}

async function testFormatCompact() {
  const hunks = [
    {
      oldStart: 1,
      oldLines: 4,
      newStart: 1,
      newLines: 4,
      lines: [' ctx1', '-old', '+new', ' ctx2'],
    },
  ];

  const result = HunkFormatter.formatCompact(hunks);
  assert(result.includes('-old'), 'should contain deletion');
  assert(result.includes('+new'), 'should contain addition');
  assert(!result.includes('ctx1'), 'should not contain context');
  assert(!result.includes('ctx2'), 'should not contain context');
  console.log('✓ testFormatCompact');
}

async function testFormatWithHeader() {
  const hunks = [
    {
      oldStart: 1,
      oldLines: 1,
      newStart: 1,
      newLines: 1,
      lines: ['-old', '+new'],
    },
  ];

  const result = HunkFormatter.formatWithHeader(hunks, 'test.ts');
  assert(result.includes('--- test.ts'), 'should contain old file header');
  assert(result.includes('+++ test.ts'), 'should contain new file header');
  assert(result.includes('@@ -1,1 +1,1 @@'), 'should contain hunk header');
  console.log('✓ testFormatWithHeader');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testFormatSingleHunk();
    await testFormatMultipleHunks();
    await testEmptyHunks();
    await testStats();
    await testStatsMultipleHunks();
    await testFormatCompact();
    await testFormatWithHeader();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
