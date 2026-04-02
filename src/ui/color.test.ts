/**
 * Color 测试
 *
 * 运行: npx tsx src/ui/color.test.ts
 */

import { Color } from './color.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicColors() {
  const color = new Color();

  const red = color.red('error');
  const green = color.green('success');
  const blue = color.blue('info');

  assert(red.includes('error'), 'should include text');
  assert(green.includes('success'), 'should include text');
  assert(blue.includes('info'), 'should include text');

  console.log('✓ testBasicColors');
}

function testBold() {
  const color = new Color();

  const bold = color.bold('important');
  assert(bold.includes('important'), 'should include text');

  console.log('✓ testBold');
}

function testDim() {
  const color = new Color();

  const dim = color.dim('subtle');
  assert(dim.includes('subtle'), 'should include text');

  console.log('✓ testDim');
}

function testChaining() {
  const color = new Color();

  const styled = color.bold(color.red('error'));
  assert(styled.includes('error'), 'should support chaining');

  console.log('✓ testChaining');
}

function testReset() {
  const color = new Color();

  const text = color.red('colored') + color.reset();
  assert(text.includes('colored'), 'should include text');

  console.log('✓ testReset');
}

function testYellowCyanMagenta() {
  const color = new Color();

  const yellow = color.yellow('warning');
  const cyan = color.cyan('info');
  const magenta = color.magenta('debug');

  assert(yellow.includes('warning'), 'should include text');
  assert(cyan.includes('info'), 'should include text');
  assert(magenta.includes('debug'), 'should include text');

  console.log('✓ testYellowCyanMagenta');
}

function testUnderline() {
  const color = new Color();

  const underlined = color.underline('link');
  assert(underlined.includes('link'), 'should include text');

  console.log('✓ testUnderline');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBasicColors();
    testBold();
    testDim();
    testChaining();
    testReset();
    testYellowCyanMagenta();
    testUnderline();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
