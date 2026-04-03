/**
 * CompactSummaryExtractor 测试
 *
 * 运行: npx tsx src/services/compact_summary_extractor.test.ts
 */

import { CompactSummaryExtractor } from './compact_summary_extractor.js';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function assertEqual<T>(a: T, b: T, message: string): void {
  if (a !== b) throw new Error(`Assertion failed: ${message}\n  expected: ${JSON.stringify(b)}\n  got:      ${JSON.stringify(a)}`);
}

// ─── 测试用例 ────────────────────────────────────────────────────────

const SAMPLE_SUMMARY = `
# Conversation Summary

## Task
The user asked me to implement a binary search algorithm in TypeScript.

## What was done
- Created src/algorithms/binary_search.ts with generic type support
- Added comprehensive unit tests in src/algorithms/binary_search.test.ts
- All 8 tests pass

## Key files modified
- src/algorithms/binary_search.ts
- src/algorithms/binary_search.test.ts

## Current state
Implementation complete. Tests passing.
`;

function testExtractTask() {
  const extractor = new CompactSummaryExtractor();
  const result = extractor.extract(SAMPLE_SUMMARY);
  assert(result.task !== undefined, 'should extract task');
  assert(result.task!.includes('binary search'), 'task should mention binary search');
  console.log('✓ testExtractTask:', result.task);
}

function testExtractKeyFiles() {
  const extractor = new CompactSummaryExtractor();
  const result = extractor.extract(SAMPLE_SUMMARY);
  assert(Array.isArray(result.keyFiles), 'keyFiles should be an array');
  assert(result.keyFiles.length >= 2, 'should find at least 2 key files');
  assert(result.keyFiles.some(f => f.includes('binary_search.ts')), 'should include binary_search.ts');
  console.log('✓ testExtractKeyFiles:', result.keyFiles);
}

function testExtractCurrentState() {
  const extractor = new CompactSummaryExtractor();
  const result = extractor.extract(SAMPLE_SUMMARY);
  assert(result.currentState !== undefined, 'should extract current state');
  assert(result.currentState!.includes('complete') || result.currentState!.includes('passing'), 'state should reflect completion');
  console.log('✓ testExtractCurrentState:', result.currentState);
}

function testExtractActionItems() {
  const extractor = new CompactSummaryExtractor();
  const result = extractor.extract(SAMPLE_SUMMARY);
  assert(Array.isArray(result.actionItems), 'actionItems should be array');
  assert(result.actionItems.length >= 1, 'should find action items (bullet points)');
  console.log('✓ testExtractActionItems:', result.actionItems.length, 'items');
}

function testEmptySummary() {
  const extractor = new CompactSummaryExtractor();
  const result = extractor.extract('');
  assert(result.task === undefined, 'empty summary has no task');
  assertEqual(result.keyFiles.length, 0, 'empty summary has no key files');
  assertEqual(result.actionItems.length, 0, 'empty summary has no action items');
  console.log('✓ testEmptySummary');
}

function testNoSections() {
  const extractor = new CompactSummaryExtractor();
  const result = extractor.extract('Just some plain text without any sections.');
  // Should not throw and return empty/undefined fields
  assert(typeof result === 'object', 'should return an object');
  console.log('✓ testNoSections');
}

function testExtractFilePaths() {
  const extractor = new CompactSummaryExtractor();
  const summary = `
Modified:
- /home/user/project/src/main.ts
- /home/user/project/tests/main.test.ts
- README.md
`;
  const result = extractor.extract(summary);
  assert(result.keyFiles.some(f => f.includes('main.ts')), 'should extract main.ts');
  assert(result.keyFiles.some(f => f.includes('README.md')), 'should extract README.md');
  console.log('✓ testExtractFilePaths');
}

function testWordCount() {
  const extractor = new CompactSummaryExtractor();
  const result = extractor.extract(SAMPLE_SUMMARY);
  assert(result.wordCount > 0, 'word count should be positive');
  console.log('✓ testWordCount:', result.wordCount);
}

function testSectionNames() {
  const extractor = new CompactSummaryExtractor();
  const result = extractor.extract(SAMPLE_SUMMARY);
  assert(result.sections.length > 0, 'should detect section headers');
  assert(result.sections.some(s => s.toLowerCase().includes('task')), 'sections should include Task');
  console.log('✓ testSectionNames:', result.sections);
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    testExtractTask();
    testExtractKeyFiles();
    testExtractCurrentState();
    testExtractActionItems();
    testEmptySummary();
    testNoSections();
    testExtractFilePaths();
    testWordCount();
    testSectionNames();
    console.log('\n✅ All CompactSummaryExtractor tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
