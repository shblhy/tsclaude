/**
 * AnsiCodeStripper 测试
 *
 * 运行: npx tsx src/services/ansi_code_stripper.test.ts
 */

import { AnsiCodeStripper } from './ansi_code_stripper.js';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function assertEqual(a: string, b: string, message: string): void {
  if (a !== b) throw new Error(`Assertion failed: ${message}\n  expected: ${JSON.stringify(b)}\n  got:      ${JSON.stringify(a)}`);
}

// ─── 测试用例 ────────────────────────────────────────────────────────

function testStripColorCodes() {
  const stripper = new AnsiCodeStripper();
  const input = '\x1b[31mred text\x1b[0m';
  const result = stripper.strip(input);
  assertEqual(result, 'red text', 'should strip color codes');
  console.log('✓ testStripColorCodes');
}

function testStripBoldAndUnderline() {
  const stripper = new AnsiCodeStripper();
  const input = '\x1b[1mbold\x1b[0m and \x1b[4munderline\x1b[0m';
  const result = stripper.strip(input);
  assertEqual(result, 'bold and underline', 'should strip bold/underline codes');
  console.log('✓ testStripBoldAndUnderline');
}

function testStripCursorMovement() {
  const stripper = new AnsiCodeStripper();
  const input = '\x1b[2A\x1b[3Csome text';
  const result = stripper.strip(input);
  assertEqual(result, 'some text', 'should strip cursor movement codes');
  console.log('✓ testStripCursorMovement');
}

function testPlainTextUnchanged() {
  const stripper = new AnsiCodeStripper();
  const input = 'plain text without any codes';
  const result = stripper.strip(input);
  assertEqual(result, input, 'plain text should be unchanged');
  console.log('✓ testPlainTextUnchanged');
}

function testEmptyString() {
  const stripper = new AnsiCodeStripper();
  assertEqual(stripper.strip(''), '', 'empty string returns empty');
  console.log('✓ testEmptyString');
}

function testStripEraseLine() {
  const stripper = new AnsiCodeStripper();
  const input = '\x1b[2Khello world';
  const result = stripper.strip(input);
  assertEqual(result, 'hello world', 'should strip erase line codes');
  console.log('✓ testStripEraseLine');
}

function testMultipleColorSegments() {
  const stripper = new AnsiCodeStripper();
  const input = '\x1b[32mgreen\x1b[0m normal \x1b[34mblue\x1b[0m';
  const result = stripper.strip(input);
  assertEqual(result, 'green normal blue', 'should strip multiple color segments');
  console.log('✓ testMultipleColorSegments');
}

function testStrip256Colors() {
  const stripper = new AnsiCodeStripper();
  const input = '\x1b[38;5;200mmagenta\x1b[0m';
  const result = stripper.strip(input);
  assertEqual(result, 'magenta', 'should strip 256-color codes');
  console.log('✓ testStrip256Colors');
}

function testStripRgbColors() {
  const stripper = new AnsiCodeStripper();
  const input = '\x1b[38;2;255;128;0morange\x1b[0m';
  const result = stripper.strip(input);
  assertEqual(result, 'orange', 'should strip RGB color codes');
  console.log('✓ testStripRgbColors');
}

function testStripCarriageReturn() {
  const stripper = new AnsiCodeStripper();
  const input = 'line1\r\nline2';
  const result = stripper.strip(input);
  // \r\n should be preserved as-is (we only strip ANSI escape codes)
  assert(result.includes('line1'), 'should keep line1');
  assert(result.includes('line2'), 'should keep line2');
  console.log('✓ testStripCarriageReturn');
}

function testVisibleLength() {
  const stripper = new AnsiCodeStripper();
  const input = '\x1b[31mhello\x1b[0m world';
  const length = stripper.visibleLength(input);
  assertEqual(String(length), '11', 'visible length of "hello world" is 11');
  console.log('✓ testVisibleLength');
}

function testHasAnsiCodes() {
  const stripper = new AnsiCodeStripper();
  assert(stripper.hasAnsiCodes('\x1b[31mred\x1b[0m'), 'should detect ANSI codes');
  assert(!stripper.hasAnsiCodes('plain text'), 'plain text has no ANSI codes');
  console.log('✓ testHasAnsiCodes');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    testStripColorCodes();
    testStripBoldAndUnderline();
    testStripCursorMovement();
    testPlainTextUnchanged();
    testEmptyString();
    testStripEraseLine();
    testMultipleColorSegments();
    testStrip256Colors();
    testStripRgbColors();
    testStripCarriageReturn();
    testVisibleLength();
    testHasAnsiCodes();
    console.log('\n✅ All AnsiCodeStripper tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
