/**
 * ToolCallPairValidator 测试
 *
 * 运行: npx tsx src/services/tool_call_pair_validator.test.ts
 */

import { ToolCallPairValidator } from './tool_call_pair_validator.js';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function assertEqual<T>(a: T, b: T, message: string): void {
  if (a !== b) throw new Error(`Assertion failed: ${message}\n  expected: ${JSON.stringify(b)}\n  got:      ${JSON.stringify(a)}`);
}

// ─── 测试用例 ────────────────────────────────────────────────────────

function testValidPair() {
  const validator = new ToolCallPairValidator();
  const messages = [
    {
      role: 'assistant',
      content: [{ type: 'tool_use', id: 'toolu_01', name: 'Read', input: {} }],
    },
    {
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: 'toolu_01', content: 'file content' }],
    },
  ];
  const result = validator.validate(messages);
  assert(result.valid, 'paired tool_use/tool_result should be valid');
  assertEqual(result.unpaired.length, 0, 'no unpaired calls');
  console.log('✓ testValidPair');
}

function testMissingToolResult() {
  const validator = new ToolCallPairValidator();
  const messages = [
    {
      role: 'assistant',
      content: [{ type: 'tool_use', id: 'toolu_01', name: 'Bash', input: {} }],
    },
    // No tool_result
  ];
  const result = validator.validate(messages);
  assert(!result.valid, 'missing tool_result should be invalid');
  assertEqual(result.unpaired.length, 1, 'one unpaired call');
  assertEqual(result.unpaired[0]!.id, 'toolu_01', 'unpaired id should be toolu_01');
  console.log('✓ testMissingToolResult');
}

function testMissingToolUse() {
  const validator = new ToolCallPairValidator();
  const messages = [
    {
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: 'toolu_99', content: 'result' }],
    },
  ];
  const result = validator.validate(messages);
  assert(!result.valid, 'orphaned tool_result should be invalid');
  assertEqual(result.orphaned.length, 1, 'one orphaned result');
  assertEqual(result.orphaned[0]!.tool_use_id, 'toolu_99', 'orphaned id should be toolu_99');
  console.log('✓ testMissingToolUse');
}

function testEmptyMessages() {
  const validator = new ToolCallPairValidator();
  const result = validator.validate([]);
  assert(result.valid, 'empty messages should be valid');
  assertEqual(result.unpaired.length, 0, 'no unpaired');
  assertEqual(result.orphaned.length, 0, 'no orphaned');
  console.log('✓ testEmptyMessages');
}

function testMultiplePairs() {
  const validator = new ToolCallPairValidator();
  const messages = [
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'toolu_01', name: 'Read', input: {} },
        { type: 'tool_use', id: 'toolu_02', name: 'Glob', input: {} },
      ],
    },
    {
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'toolu_01', content: 'r1' },
        { type: 'tool_result', tool_use_id: 'toolu_02', content: 'r2' },
      ],
    },
  ];
  const result = validator.validate(messages);
  assert(result.valid, 'multiple matched pairs should be valid');
  assertEqual(result.pairedCount, 2, 'paired count should be 2');
  console.log('✓ testMultiplePairs');
}

function testPartiallyPaired() {
  const validator = new ToolCallPairValidator();
  const messages = [
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'toolu_01', name: 'Read', input: {} },
        { type: 'tool_use', id: 'toolu_02', name: 'Bash', input: {} },
      ],
    },
    {
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'toolu_01', content: 'r1' },
        // toolu_02 missing result
      ],
    },
  ];
  const result = validator.validate(messages);
  assert(!result.valid, 'partially paired should be invalid');
  assertEqual(result.pairedCount, 1, 'only 1 paired');
  assertEqual(result.unpaired.length, 1, '1 unpaired');
  console.log('✓ testPartiallyPaired');
}

function testSummary() {
  const validator = new ToolCallPairValidator();
  const messages = [
    {
      role: 'assistant',
      content: [{ type: 'tool_use', id: 'toolu_01', name: 'Read', input: {} }],
    },
  ];
  const result = validator.validate(messages);
  assert(result.summary.includes('unpaired'), 'summary should mention unpaired');
  console.log('✓ testSummary');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    testValidPair();
    testMissingToolResult();
    testMissingToolUse();
    testEmptyMessages();
    testMultiplePairs();
    testPartiallyPaired();
    testSummary();
    console.log('\n✅ All ToolCallPairValidator tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
