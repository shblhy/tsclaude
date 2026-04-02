/**
 * 测试：CLAUDE.md 层次加载（增强版）
 *
 * 对应 Claude Code 的 src/utils/claudemd.ts
 * 支持多层级文件加载：managed → user → project → local
 *
 * 运行方式：npx tsx tests/test_claudemd_hierarchy.ts
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import {
  loadClaudeMdChain,
  buildClaudeMdPrompt,
  type ClaudeMdEntry,
} from '../src/services/claudemd.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// 创建临时目录结构用于测试
const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'claudemd-test-'));

function cleanup() {
  fs.rmSync(tmpBase, { recursive: true, force: true });
}

// ============================================================
// 基本层次加载
// ============================================================
{
  // 创建 /tmp/test/project/sub 目录结构
  const projectDir = path.join(tmpBase, 'basic', 'project');
  const subDir = path.join(projectDir, 'sub');
  fs.mkdirSync(subDir, { recursive: true });

  // 项目根目录 CLAUDE.md
  fs.writeFileSync(path.join(projectDir, 'CLAUDE.md'), '# Project Root\nProject instructions');
  // 子目录 CLAUDE.md
  fs.writeFileSync(path.join(subDir, 'CLAUDE.md'), '# Sub Directory\nSub instructions');

  const chain = loadClaudeMdChain(subDir);

  test('加载多级 CLAUDE.md', chain.length >= 2);
  // 根目录的应该在前面（低优先级），子目录的在后面（高优先级）
  const contents = chain.map(e => e.content);
  const rootIdx = contents.findIndex(c => c.includes('Project Root'));
  const subIdx = contents.findIndex(c => c.includes('Sub Directory'));
  test('根目录在前', rootIdx >= 0 && rootIdx < subIdx);
  test('子目录在后', subIdx > rootIdx);
}

// ============================================================
// CLAUDE.local.md 支持
// ============================================================
{
  const dir = path.join(tmpBase, 'local');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), 'Public instructions');
  fs.writeFileSync(path.join(dir, 'CLAUDE.local.md'), 'Private local instructions');

  const chain = loadClaudeMdChain(dir);
  const contents = chain.map(e => e.content);

  test('加载 CLAUDE.local.md', contents.some(c => c.includes('Private local')));
  test('加载 CLAUDE.md', contents.some(c => c.includes('Public instructions')));

  // local 应该在 CLAUDE.md 之后（更高优先级）
  const mdIdx = contents.findIndex(c => c.includes('Public instructions'));
  const localIdx = contents.findIndex(c => c.includes('Private local'));
  test('local 优先级高于 md', localIdx > mdIdx);
}

// ============================================================
// .claude/rules/*.md 支持
// ============================================================
{
  const dir = path.join(tmpBase, 'rules');
  const rulesDir = path.join(dir, '.claude', 'rules');
  fs.mkdirSync(rulesDir, { recursive: true });

  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), 'Main instructions');
  fs.writeFileSync(path.join(rulesDir, 'style.md'), 'Style rules');
  fs.writeFileSync(path.join(rulesDir, 'testing.md'), 'Testing rules');

  const chain = loadClaudeMdChain(dir);
  const contents = chain.map(e => e.content);

  test('加载 rules/style.md', contents.some(c => c.includes('Style rules')));
  test('加载 rules/testing.md', contents.some(c => c.includes('Testing rules')));
}

// ============================================================
// .claude/CLAUDE.md 支持
// ============================================================
{
  const dir = path.join(tmpBase, 'dotclaude');
  const claudeDir = path.join(dir, '.claude');
  fs.mkdirSync(claudeDir, { recursive: true });

  fs.writeFileSync(path.join(claudeDir, 'CLAUDE.md'), 'Dot-claude instructions');

  const chain = loadClaudeMdChain(dir);
  const contents = chain.map(e => e.content);

  test('加载 .claude/CLAUDE.md', contents.some(c => c.includes('Dot-claude instructions')));
}

// ============================================================
// ClaudeMdEntry 包含来源信息
// ============================================================
{
  const dir = path.join(tmpBase, 'source');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), 'Source test');

  const chain = loadClaudeMdChain(dir);
  const entry = chain.find(e => e.content.includes('Source test'));

  test('entry 有 source', entry !== undefined && typeof entry!.source === 'string');
  test('entry source 包含路径', entry !== undefined && entry!.source.includes('CLAUDE.md'));
  test('entry 有 type', entry !== undefined && typeof entry!.type === 'string');
}

// ============================================================
// 空目录不报错
// ============================================================
{
  const dir = path.join(tmpBase, 'empty');
  fs.mkdirSync(dir, { recursive: true });

  const chain = loadClaudeMdChain(dir);
  // 可能加载到用户级 ~/.claude/CLAUDE.md，但不应报错
  test('空目录不报错', Array.isArray(chain));
}

// ============================================================
// buildClaudeMdPrompt 格式化
// ============================================================
{
  const dir = path.join(tmpBase, 'prompt');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), 'Test prompt content');

  const prompt = buildClaudeMdPrompt(dir);
  test('prompt 包含内容', prompt.includes('Test prompt content'));
  test('prompt 包含来源标记', prompt.includes('CLAUDE.md') || prompt.includes('#'));
}

// ============================================================
// buildClaudeMdPrompt 空目录
// ============================================================
{
  const dir = path.join(tmpBase, 'emptyprompt');
  fs.mkdirSync(dir, { recursive: true });

  const prompt = buildClaudeMdPrompt(dir);
  // 可能有用户级配置，但不应有错误
  test('空目录 prompt 是字符串', typeof prompt === 'string');
}

// ============================================================
// 忽略空文件
// ============================================================
{
  const dir = path.join(tmpBase, 'emptyfile');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '');
  fs.writeFileSync(path.join(dir, 'CLAUDE.local.md'), '   \n   ');

  const chain = loadClaudeMdChain(dir);
  const localEntries = chain.filter(e => e.source.includes(dir));
  test('空文件被忽略', localEntries.length === 0);
}

// ============================================================
// 非 .md 文件被忽略
// ============================================================
{
  const dir = path.join(tmpBase, 'nonmd');
  const rulesDir = path.join(dir, '.claude', 'rules');
  fs.mkdirSync(rulesDir, { recursive: true });
  fs.writeFileSync(path.join(rulesDir, 'valid.md'), 'Valid rule');
  fs.writeFileSync(path.join(rulesDir, 'ignored.txt'), 'Should be ignored');

  const chain = loadClaudeMdChain(dir);
  const contents = chain.map(e => e.content);
  test('加载 .md 文件', contents.some(c => c.includes('Valid rule')));
  test('忽略 .txt 文件', !contents.some(c => c.includes('Should be ignored')));
}

// ============================================================
// 清理
// ============================================================
cleanup();

console.log(`\nCLAUDE.md Hierarchy tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
