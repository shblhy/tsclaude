/**
 * Prompt 测试
 *
 * 运行: npx tsx src/ui/prompt.test.ts
 */

import { Prompt } from './prompt.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testTextPrompt() {
  const prompt = new Prompt({
    input: () => Promise.resolve('test answer'),
  });

  const answer = await prompt.text('What is your name?');
  assert(answer === 'test answer', 'should return input');

  console.log('✓ testTextPrompt');
}

async function testConfirmPrompt() {
  const prompt = new Prompt({
    input: () => Promise.resolve('y'),
  });

  const answer = await prompt.confirm('Continue?');
  assert(answer === true, 'should return true for y');

  console.log('✓ testConfirmPrompt');
}

async function testConfirmNo() {
  const prompt = new Prompt({
    input: () => Promise.resolve('n'),
  });

  const answer = await prompt.confirm('Continue?');
  assert(answer === false, 'should return false for n');

  console.log('✓ testConfirmNo');
}

async function testSelectPrompt() {
  const prompt = new Prompt({
    input: () => Promise.resolve('1'),
  });

  const answer = await prompt.select('Choose:', ['Option 1', 'Option 2', 'Option 3']);
  assert(answer === 'Option 2', 'should return selected option');

  console.log('✓ testSelectPrompt');
}

async function testNumberPrompt() {
  const prompt = new Prompt({
    input: () => Promise.resolve('42'),
  });

  const answer = await prompt.number('Enter a number:');
  assert(answer === 42, 'should parse number');

  console.log('✓ testNumberPrompt');
}

async function testPasswordPrompt() {
  const prompt = new Prompt({
    input: () => Promise.resolve('secret123'),
  });

  const answer = await prompt.password('Enter password:');
  assert(answer === 'secret123', 'should return password');

  console.log('✓ testPasswordPrompt');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testTextPrompt();
    await testConfirmPrompt();
    await testConfirmNo();
    await testSelectPrompt();
    await testNumberPrompt();
    await testPasswordPrompt();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
