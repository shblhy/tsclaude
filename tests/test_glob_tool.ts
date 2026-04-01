/**
 * Glob 工具测试
 *
 * 测试用例：
 * 1. 递归匹配 TypeScript 文件
 * 2. 指定 path 参数
 * 3. 无匹配结果
 * 4. 花括号展开
 *
 * 运行方式：npx tsx tests/test_glob_tool.ts
 */
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { GlobTool } from '../src/tools/glob_tool.js';

const tool = new GlobTool();
const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-glob-test-'));

// 创建测试目录结构
mkdirSync(join(tmpDir, 'src', 'utils'), { recursive: true });
writeFileSync(join(tmpDir, 'src', 'main.ts'), '');
writeFileSync(join(tmpDir, 'src', 'utils', 'helper.ts'), '');
writeFileSync(join(tmpDir, 'src', 'utils', 'config.js'), '');
writeFileSync(join(tmpDir, 'README.md'), '');

let passed = 0;
let failed = 0;

function assert(name: string, condition: boolean, detail?: string) {
  if (condition) {
    console.log(`  ✓ ${name}`);
    passed++;
  } else {
    console.log(`  ✗ ${name}${detail ? ': ' + detail : ''}`);
    failed++;
  }
}

// Test 1: **/*.ts 匹配
{
  const result = tool.execute({ pattern: '**/*.ts', path: tmpDir });
  assert('匹配ts文件-成功', !result.isError);
  assert('匹配ts文件-包含main.ts', result.content.includes('main.ts'));
  assert('匹配ts文件-包含helper.ts', result.content.includes('helper.ts'));
  assert('匹配ts文件-不含js', !result.content.includes('config.js'));
}

// Test 2: 无匹配
{
  const result = tool.execute({ pattern: '**/*.py', path: tmpDir });
  assert('无匹配-成功', !result.isError);
  assert('无匹配-提示未找到', result.content.includes('未找到'));
}

// Test 3: 花括号展开
{
  const result = tool.execute({ pattern: '**/*.{ts,js}', path: tmpDir });
  assert('花括号-成功', !result.isError);
  assert('花括号-含ts', result.content.includes('main.ts'));
  assert('花括号-含js', result.content.includes('config.js'));
}

// Test 4: 目录不存在
{
  const result = tool.execute({ pattern: '*.ts', path: '/nonexistent_dir_12345' });
  assert('目录不存在-报错', result.isError);
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
