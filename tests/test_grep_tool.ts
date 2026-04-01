// Grep 工具测试
// 运行方式：npx tsx tests/test_grep_tool.ts

import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { GrepTool } from '../src/tools/grep_tool.js';

const tool = new GrepTool();
const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-grep-test-'));

// 创建测试文件
mkdirSync(join(tmpDir, 'src'), { recursive: true });
writeFileSync(join(tmpDir, 'src', 'main.ts'), 'const name = "hello";\nfunction greet() {}\n');
writeFileSync(join(tmpDir, 'src', 'util.js'), 'const name = "world";\nexport default 42;\n');
writeFileSync(join(tmpDir, 'README.md'), '# hello\nThis is a test.\n');

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 基本搜索
{
  const r = tool.execute({ pattern: 'hello', path: tmpDir });
  assert('基本搜索-成功', !r.isError);
  assert('基本搜索-找到main.ts', r.content.includes('main.ts'));
  assert('基本搜索-找到README', r.content.includes('README'));
}

// Test 2: 正则搜索
{
  const r = tool.execute({ pattern: 'function\\s+\\w+', path: tmpDir });
  assert('正则-成功', !r.isError);
  assert('正则-匹配greet', r.content.includes('greet'));
}

// Test 3: glob 过滤
{
  const r = tool.execute({ pattern: 'name', path: tmpDir, glob: '*.ts' });
  assert('glob过滤-成功', !r.isError);
  assert('glob过滤-含ts', r.content.includes('main.ts'));
  assert('glob过滤-不含js', !r.content.includes('util.js'));
}

// Test 4: 无匹配
{
  const r = tool.execute({ pattern: 'nonexistent_string_xyz', path: tmpDir });
  assert('无匹配-成功', !r.isError);
  assert('无匹配-提示', r.content.includes('未找到'));
}

// Test 5: 无效正则
{
  const r = tool.execute({ pattern: '[invalid', path: tmpDir });
  assert('无效正则-报错', r.isError);
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
