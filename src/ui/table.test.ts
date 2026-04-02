/**
 * Table 测试
 *
 * 运行: npx tsx src/ui/table.test.ts
 */

import { Table } from './table.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicTable() {
  const output: string[] = [];
  const table = new Table({
    output: (text) => output.push(text),
  });

  table.setHeaders(['Name', 'Age', 'City']);
  table.addRow(['Alice', '30', 'NYC']);
  table.addRow(['Bob', '25', 'LA']);
  table.render();

  assert(output.length > 0, 'should output table');
  assert(output.some(o => o.includes('Alice')), 'should include data');

  console.log('✓ testBasicTable');
}

function testEmptyTable() {
  const output: string[] = [];
  const table = new Table({
    output: (text) => output.push(text),
  });

  table.setHeaders(['Col1', 'Col2']);
  table.render();

  assert(output.length > 0, 'should output headers');

  console.log('✓ testEmptyTable');
}

function testMultipleRows() {
  const output: string[] = [];
  const table = new Table({
    output: (text) => output.push(text),
  });

  table.setHeaders(['ID', 'Name']);
  for (let i = 1; i <= 5; i++) {
    table.addRow([String(i), `User${i}`]);
  }
  table.render();

  assert(output.some(o => o.includes('User1')), 'should include first row');
  assert(output.some(o => o.includes('User5')), 'should include last row');

  console.log('✓ testMultipleRows');
}

function testLongContent() {
  const output: string[] = [];
  const table = new Table({
    output: (text) => output.push(text),
  });

  table.setHeaders(['Short', 'Very Long Content']);
  table.addRow(['A', 'This is a very long piece of content']);
  table.render();

  assert(output.length > 0, 'should handle long content');

  console.log('✓ testLongContent');
}

function testClear() {
  const table = new Table();

  table.setHeaders(['A', 'B']);
  table.addRow(['1', '2']);
  table.clear();

  // Should not throw
  table.render();

  console.log('✓ testClear');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBasicTable();
    testEmptyTable();
    testMultipleRows();
    testLongContent();
    testClear();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
