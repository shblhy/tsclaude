// 输入历史测试
// 运行方式：npx tsx tests/test_input_history.ts

import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { InputHistory } from '../src/ui/input_history.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-hist-test-'));

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 新建历史，空文件
{
  const fp = join(tmpDir, 'hist1.txt');
  const h = new InputHistory(fp);
  assert('初始为空', h.entries().length === 0);
}

// Test 2: 添加条目
{
  const fp = join(tmpDir, 'hist2.txt');
  const h = new InputHistory(fp);
  h.add('hello');
  h.add('world');
  assert('添加后长度', h.entries().length === 2);
  assert('添加顺序', h.entries()[0] === 'hello');
}

// Test 3: 保存和加载
{
  const fp = join(tmpDir, 'hist3.txt');
  const h1 = new InputHistory(fp);
  h1.add('line1');
  h1.add('line2');
  h1.save();
  assert('文件已创建', existsSync(fp));

  const h2 = new InputHistory(fp);
  assert('加载后长度', h2.entries().length === 2);
  assert('加载内容正确', h2.entries()[1] === 'line2');
}

// Test 4: 去重（连续重复不添加）
{
  const fp = join(tmpDir, 'hist4.txt');
  const h = new InputHistory(fp);
  h.add('same');
  h.add('same');
  h.add('same');
  assert('去重', h.entries().length === 1);
}

// Test 5: 最大条目限制
{
  const fp = join(tmpDir, 'hist5.txt');
  const h = new InputHistory(fp, 5);
  for (let i = 0; i < 10; i++) {
    h.add(`line${i}`);
  }
  assert('最大限制', h.entries().length === 5);
  assert('保留最新', h.entries()[4] === 'line9');
}

// Test 6: 空字符串不添加
{
  const fp = join(tmpDir, 'hist6.txt');
  const h = new InputHistory(fp);
  h.add('');
  h.add('   ');
  assert('忽略空字符串', h.entries().length === 0);
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
