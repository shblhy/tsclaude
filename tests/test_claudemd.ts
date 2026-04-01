// CLAUDE.md 加载器测试
// 运行方式：npx tsx tests/test_claudemd.ts

import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { loadClaudeMdChain, buildClaudeMdPrompt } from '../src/services/claudemd.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-claudemd-test-'));

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 无 CLAUDE.md
{
  const dir = join(tmpDir, 'empty');
  mkdirSync(dir, { recursive: true });
  const chain = loadClaudeMdChain(dir);
  assert('无文件-空数组', chain.length === 0);
}

// Test 2: 当前目录有 CLAUDE.md
{
  const dir = join(tmpDir, 'proj');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'CLAUDE.md'), '# Project Rules\nUse TypeScript');
  const chain = loadClaudeMdChain(dir);
  assert('当前目录-找到', chain.length >= 1);
  assert('当前目录-内容正确', chain[chain.length - 1].includes('Project Rules'));
}

// Test 3: 父目录链
{
  const parent = join(tmpDir, 'parent');
  const child  = join(parent, 'child');
  mkdirSync(child, { recursive: true });
  writeFileSync(join(parent, 'CLAUDE.md'), 'Parent rules');
  writeFileSync(join(child, 'CLAUDE.md'), 'Child rules');
  const chain = loadClaudeMdChain(child);
  assert('父子链-至少2个', chain.length >= 2);
  // 父在前，子在后
  const parentIdx = chain.findIndex(c => c.includes('Parent'));
  const childIdx  = chain.findIndex(c => c.includes('Child'));
  assert('父子链-父在前', parentIdx < childIdx);
}

// Test 4: buildClaudeMdPrompt 组装
{
  const dir = join(tmpDir, 'proj');
  const prompt = buildClaudeMdPrompt(dir);
  assert('组装-含标记', prompt.includes('CLAUDE.md'));
  assert('组装-含内容', prompt.includes('Project Rules'));
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
