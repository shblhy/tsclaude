// ListFiles 工具测试
// 运行方式：npx tsx tests/test_listfiles_tool.ts

import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ListFilesTool } from '../src/tools/listfiles_tool.js';

const tool = new ListFilesTool();
const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-ls-test-'));

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 创建测试目录结构
mkdirSync(join(tmpDir, 'src'));
mkdirSync(join(tmpDir, 'src', 'utils'));
writeFileSync(join(tmpDir, 'README.md'), '# test');
writeFileSync(join(tmpDir, 'src', 'main.ts'), 'console.log("hi")');
writeFileSync(join(tmpDir, 'src', 'utils', 'helper.ts'), 'export {}');

// Test 1: 列出目录
{
  const r = tool.execute({ path: tmpDir });
  assert('列出成功', !r.isError);
  assert('包含README', r.content.includes('README.md'));
  assert('包含src', r.content.includes('src'));
}

// Test 2: 列出子目录
{
  const r = tool.execute({ path: join(tmpDir, 'src') });
  assert('子目录-成功', !r.isError);
  assert('子目录-包含main', r.content.includes('main.ts'));
  assert('子目录-包含utils', r.content.includes('utils'));
}

// Test 3: 不存在的路径
{
  const r = tool.execute({ path: join(tmpDir, 'nope') });
  assert('不存在-报错', r.isError);
}

// Test 4: 工具属性
{
  assert('name正确', tool.name === 'ListFiles');
  assert('只读', tool.isReadOnly());
  assert('并发安全', tool.isConcurrencySafe());
}

// Test 5: schema
{
  const schema = tool.inputSchema as any;
  assert('schema-有path', !!schema.properties.path);
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
