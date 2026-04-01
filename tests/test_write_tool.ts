/**
 * Write 工具测试
 *
 * 测试用例：
 * 1. 创建新文件 → 返回 "已创建" + 正确的行数/字节数
 * 2. 覆盖已有文件 → 返回 "已覆盖"
 * 3. 自动创建父目录
 * 4. file_path 为空 → 返回错误
 * 5. content 为空字符串 → 正常写入（空文件是合法的）
 *
 * 运行方式：npx tsx tests/test_write_tool.ts
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { WriteTool } from '../src/tools/write_tool.js';

const tool = new WriteTool();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-write-test-'));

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

// Test 1: 创建新文件
{
  const fp = path.join(tmpDir, 'new.txt');
  const result = tool.execute({ file_path: fp, content: 'hello\nworld' });
  assert('创建新文件-成功', !result.isError);
  assert('创建新文件-提示已创建', result.content.includes('已创建'));
  assert('创建新文件-行数正确', result.content.includes('2 行'));
  assert('创建新文件-文件存在', fs.existsSync(fp));
  assert('创建新文件-内容正确', fs.readFileSync(fp, 'utf-8') === 'hello\nworld');
}

// Test 2: 覆盖已有文件
{
  const fp = path.join(tmpDir, 'new.txt');
  const result = tool.execute({ file_path: fp, content: 'overwritten' });
  assert('覆盖文件-成功', !result.isError);
  assert('覆盖文件-提示已覆盖', result.content.includes('已覆盖'));
  assert('覆盖文件-内容正确', fs.readFileSync(fp, 'utf-8') === 'overwritten');
}

// Test 3: 自动创建父目录
{
  const fp = path.join(tmpDir, 'a', 'b', 'c', 'deep.txt');
  const result = tool.execute({ file_path: fp, content: 'deep' });
  assert('创建深层目录-成功', !result.isError);
  assert('创建深层目录-文件存在', fs.existsSync(fp));
}

// Test 4: file_path 为空
{
  const result = tool.execute({ file_path: '', content: 'x' });
  assert('空路径-返回错误', result.isError);
}

// Test 5: 空内容
{
  const fp = path.join(tmpDir, 'empty.txt');
  const result = tool.execute({ file_path: fp, content: '' });
  assert('空内容-成功写入', !result.isError);
  assert('空内容-文件为空', fs.readFileSync(fp, 'utf-8') === '');
}

// Test 6: describeAction - 新文件
{
  const fp = path.join(tmpDir, 'desc-new.txt');
  const desc = tool.describeAction!({ file_path: fp, content: 'line1\nline2' });
  assert('描述新文件-含创建', desc.includes('新建文件'));
  assert('描述新文件-含行数', desc.includes('2'));
}

// Test 7: describeAction - 覆盖文件
{
  const fp = path.join(tmpDir, 'desc-overwrite.txt');
  fs.writeFileSync(fp, 'old line\n');
  const desc = tool.describeAction!({ file_path: fp, content: 'new line\nextra\n' });
  assert('描述覆盖-含覆盖', desc.includes('覆盖'));
  assert('描述覆盖-含diff', desc.includes('+') && desc.includes('-'));
}

// Cleanup
fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
