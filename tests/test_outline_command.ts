/**
 * 测试：/outline 命令 - 文件结构大纲
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 提取文件大纲（核心逻辑） */
function extractOutline(content: string, ext: string): Array<{ line: number; kind: string; name: string; indent: number }> {
  const items: Array<{ line: number; kind: string; name: string; indent: number }> = [];
  const lines = content.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const indent = l.length - l.trimStart().length;
    const trimmed = l.trimStart();

    if (ext === '.ts' || ext === '.tsx' || ext === '.js' || ext === '.jsx') {
      // export class / class
      let m = trimmed.match(/^(?:export\s+)?(?:abstract\s+)?class\s+(\w+)/);
      if (m) { items.push({ line: i + 1, kind: 'class', name: m[1], indent }); continue; }
      // export interface
      m = trimmed.match(/^(?:export\s+)?interface\s+(\w+)/);
      if (m) { items.push({ line: i + 1, kind: 'interface', name: m[1], indent }); continue; }
      // export type
      m = trimmed.match(/^(?:export\s+)?type\s+(\w+)\s*=/);
      if (m) { items.push({ line: i + 1, kind: 'type', name: m[1], indent }); continue; }
      // export function / function / async function
      m = trimmed.match(/^(?:export\s+)?(?:async\s+)?function\s+(\w+)/);
      if (m) { items.push({ line: i + 1, kind: 'function', name: m[1], indent }); continue; }
      // method (indented, name followed by parens)
      m = trimmed.match(/^(?:private\s+|protected\s+|public\s+|static\s+|async\s+)*(\w+)\s*\(/);
      if (m && indent > 0 && !['if', 'for', 'while', 'switch', 'catch', 'return', 'new', 'throw'].includes(m[1])) {
        items.push({ line: i + 1, kind: 'method', name: m[1], indent });
        continue;
      }
      // export const / const (top-level)
      m = trimmed.match(/^(?:export\s+)?const\s+(\w+)\s*=/);
      if (m && indent === 0) { items.push({ line: i + 1, kind: 'const', name: m[1], indent }); continue; }
    }

    if (ext === '.py') {
      let m = trimmed.match(/^class\s+(\w+)/);
      if (m) { items.push({ line: i + 1, kind: 'class', name: m[1], indent }); continue; }
      m = trimmed.match(/^(?:async\s+)?def\s+(\w+)/);
      if (m) { items.push({ line: i + 1, kind: 'function', name: m[1], indent }); continue; }
    }
  }

  return items;
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-outline-'));

// --- 测试 1：TypeScript class + methods ---
{
  const code = `export class QueryEngine {
  private config: Config;

  constructor(config: Config) {
    this.config = config;
  }

  async submit(prompt: string): AsyncGenerator<string> {
    // ...
  }

  private buildSystemPrompt(): string {
    return '';
  }
}`;
  const items = extractOutline(code, '.ts');
  test('提取 class', items.some(i => i.kind === 'class' && i.name === 'QueryEngine'));
  test('提取 constructor', items.some(i => i.kind === 'method' && i.name === 'constructor'));
  test('提取 submit', items.some(i => i.kind === 'method' && i.name === 'submit'));
  test('提取 buildSystemPrompt', items.some(i => i.kind === 'method' && i.name === 'buildSystemPrompt'));
}

// --- 测试 2：export function + const ---
{
  const code = `export const MAX_TOKENS = 8000;

export function truncateOutput(content: string): string {
  return content;
}

export async function processChunk(chunk: string): Promise<void> {
  // ...
}`;
  const items = extractOutline(code, '.ts');
  test('提取 export const', items.some(i => i.kind === 'const' && i.name === 'MAX_TOKENS'));
  test('提取 export function', items.some(i => i.kind === 'function' && i.name === 'truncateOutput'));
  test('提取 async function', items.some(i => i.kind === 'function' && i.name === 'processChunk'));
}

// --- 测试 3：interface + type ---
{
  const code = `export interface Config {
  model: string;
}

export type QueryChunk = string | UsageInfo;`;
  const items = extractOutline(code, '.ts');
  test('提取 interface', items.some(i => i.kind === 'interface' && i.name === 'Config'));
  test('提取 type', items.some(i => i.kind === 'type' && i.name === 'QueryChunk'));
}

// --- 测试 4：Python ---
{
  const code = `class MyClass:
    def __init__(self):
        pass

    async def process(self, data):
        pass

def helper():
    pass`;
  const items = extractOutline(code, '.py');
  test('Python class', items.some(i => i.kind === 'class' && i.name === 'MyClass'));
  test('Python __init__', items.some(i => i.kind === 'function' && i.name === '__init__'));
  test('Python async def', items.some(i => i.kind === 'function' && i.name === 'process'));
  test('Python top-level def', items.some(i => i.kind === 'function' && i.name === 'helper'));
}

// --- 测试 5：行号正确 ---
{
  const code = `const A = 1;\n\nfunction foo() {}\n\nclass Bar {}`;
  const items = extractOutline(code, '.ts');
  const foo = items.find(i => i.name === 'foo');
  const bar = items.find(i => i.name === 'Bar');
  test('foo 在第3行', foo?.line === 3);
  test('Bar 在第5行', bar?.line === 5);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /outline 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
