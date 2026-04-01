// NotebookEdit 工具测试
// 运行方式：npx tsx tests/test_notebook_edit_tool.ts

import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { NotebookEditTool } from '../src/tools/notebook_edit_tool.js';

const tool = new NotebookEditTool();
const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-nb-test-'));

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function makeNotebook(cells: Array<{type: string; source: string}>): string {
  return JSON.stringify({
    cells: cells.map(c => ({
      cell_type: c.type,
      source: c.source.split('\n').map((l, i, a) => i < a.length - 1 ? l + '\n' : l),
      metadata: {},
      ...(c.type === 'code' ? { outputs: [], execution_count: null } : {}),
    })),
    metadata: {},
    nbformat: 4,
    nbformat_minor: 5,
  });
}

function readNb(fp: string) {
  return JSON.parse(readFileSync(fp, 'utf-8'));
}

// Test 1: replace cell
{
  const fp = join(tmpDir, 'test1.ipynb');
  writeFileSync(fp, makeNotebook([
    { type: 'code', source: 'print("hello")' },
    { type: 'markdown', source: '# Title' },
  ]));
  const r = tool.execute({ notebook_path: fp, cell_number: 0, new_source: 'print("world")' });
  assert('替换-成功', !r.isError);
  const nb = readNb(fp);
  assert('替换-内容正确', nb.cells[0].source[0] === 'print("world")');
  assert('替换-cell数不变', nb.cells.length === 2);
}

// Test 2: insert cell
{
  const fp = join(tmpDir, 'test2.ipynb');
  writeFileSync(fp, makeNotebook([{ type: 'code', source: 'x = 1' }]));
  const r = tool.execute({ notebook_path: fp, cell_number: 1, new_source: '# New cell', cell_type: 'markdown', edit_mode: 'insert' });
  assert('插入-成功', !r.isError);
  const nb = readNb(fp);
  assert('插入-cell数增加', nb.cells.length === 2);
  assert('插入-类型正确', nb.cells[1].cell_type === 'markdown');
}

// Test 3: delete cell
{
  const fp = join(tmpDir, 'test3.ipynb');
  writeFileSync(fp, makeNotebook([
    { type: 'code', source: 'a' },
    { type: 'code', source: 'b' },
    { type: 'code', source: 'c' },
  ]));
  const r = tool.execute({ notebook_path: fp, cell_number: 1, new_source: '', edit_mode: 'delete' });
  assert('删除-成功', !r.isError);
  const nb = readNb(fp);
  assert('删除-cell数减少', nb.cells.length === 2);
  assert('删除-内容正确', nb.cells[1].source[0] === 'c');
}

// Test 4: 索引越界
{
  const fp = join(tmpDir, 'test1.ipynb');
  const r = tool.execute({ notebook_path: fp, cell_number: 99, new_source: 'x' });
  assert('越界-报错', r.isError);
}

// Test 5: 文件不存在
{
  const r = tool.execute({ notebook_path: join(tmpDir, 'nope.ipynb'), new_source: 'x' });
  assert('不存在-报错', r.isError);
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
