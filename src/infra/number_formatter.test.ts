/**
 * NumberFormatter 测试
 *
 * 运行: npx tsx src/infra/number_formatter.test.ts
 */

import { formatNumber, formatTokens, formatPercent, formatBytes } from './number_formatter.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testFormatNumber() {
  assert(formatNumber(900) === '900', 'should format small numbers');
  assert(formatNumber(1500) === '1.5k', 'should format thousands');
  assert(formatNumber(1000000) === '1.0m', 'should format millions');
  assert(formatNumber(1500000) === '1.5m', 'should format millions with decimal');
  console.log('✓ testFormatNumber');
}

async function testFormatTokens() {
  assert(formatTokens(900) === '900', 'should format small numbers');
  assert(formatTokens(1000) === '1k', 'should remove .0 from thousands');
  assert(formatTokens(1500) === '1.5k', 'should keep decimal for thousands');
  assert(formatTokens(1000000) === '1m', 'should remove .0 from millions');
  console.log('✓ testFormatTokens');
}

async function testFormatPercent() {
  assert(formatPercent(0.5) === '50%', 'should format 0.5 as 50%');
  assert(formatPercent(0.123) === '12%', 'should round to integer');
  assert(formatPercent(0.1234, 1) === '12.3%', 'should format with 1 decimal');
  assert(formatPercent(1) === '100%', 'should format 1 as 100%');
  console.log('✓ testFormatPercent');
}

async function testFormatBytes() {
  assert(formatBytes(500) === '500 B', 'should format bytes');
  assert(formatBytes(1536) === '1.5 KB', 'should format KB');
  assert(formatBytes(1048576) === '1.0 MB', 'should format MB');
  assert(formatBytes(1073741824) === '1.0 GB', 'should format GB');
  console.log('✓ testFormatBytes');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testFormatNumber();
    await testFormatTokens();
    await testFormatPercent();
    await testFormatBytes();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
