// Edit 工具测试
// 运行方式：npx tsx tests/test_edit_tool.ts

import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { EditTool } from '../src/tools/edit_tool.js';

const tool = new EditTool();
const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-edit-test-'));

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 单次替换
{
  const fp = join(tmpDir, 'a.txt');
  writeFileSync(fp, 'hello world\ngoodbye world\n');
  const r = tool.execute({ file_path: fp, old_string: 'hello', new_string: 'hi' });
  assert('单次替换-成功', !r.isError);
  assert('单次替换-内容正确', readFileSync(fp, 'utf-8') === 'hi world\ngoodbye world\n');
}

// Test 2: old_string 不唯一时报错
{
  const fp = join(tmpDir, 'b.txt');
  writeFileSync(fp, 'aaa bbb aaa\n');
  const r = tool.execute({ file_path: fp, old_string: 'aaa', new_string: 'ccc' });
  assert('不唯一-报错', r.isError);
  assert('不唯一-提示', r.content.includes('2'));
}

// Test 3: replace_all
{
  const fp = join(tmpDir, 'b.txt');
  const r = tool.execute({ file_path: fp, old_string: 'aaa', new_string: 'ccc', replace_all: true });
  assert('全替换-成功', !r.isError);
  assert('全替换-内容正确', readFileSync(fp, 'utf-8') === 'ccc bbb ccc\n');
}

// Test 4: 未找到匹配
{
  const fp = join(tmpDir, 'a.txt');
  const r = tool.execute({ file_path: fp, old_string: 'nonexistent', new_string: 'x' });
  assert('未找到-报错', r.isError);
}

// Test 5: 文件不存在
{
  const r = tool.execute({ file_path: join(tmpDir, 'nope.txt'), old_string: 'a', new_string: 'b' });
  assert('文件不存在-报错', r.isError);
}

// Test 6: old_string == new_string
{
  const fp = join(tmpDir, 'a.txt');
  const r = tool.execute({ file_path: fp, old_string: 'hi', new_string: 'hi' });
  assert('相同字符串-报错', r.isError);
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
