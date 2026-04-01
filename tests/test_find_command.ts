/**
 * 测试：/find 命令 - 文件搜索
 */
import * as assert from 'node:assert';
import * as child_process from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-find-'));

function setup() {
  fs.writeFileSync(path.join(tmpDir, 'hello.ts'), 'export const x = 1;');
  fs.writeFileSync(path.join(tmpDir, 'world.ts'), 'export const y = 2;');
  fs.writeFileSync(path.join(tmpDir, 'readme.md'), '# Test');
  fs.mkdirSync(path.join(tmpDir, 'src'));
  fs.writeFileSync(path.join(tmpDir, 'src', 'main.ts'), 'console.log("main")');
  fs.writeFileSync(path.join(tmpDir, 'src', 'util.ts'), 'export function util() {}');
  fs.mkdirSync(path.join(tmpDir, 'src', 'sub'));
  fs.writeFileSync(path.join(tmpDir, 'src', 'sub', 'deep.tsx'), '<div/>');
  // node_modules 应被忽略
  fs.mkdirSync(path.join(tmpDir, 'node_modules'));
  fs.writeFileSync(path.join(tmpDir, 'node_modules', 'ignore.ts'), '');
  console.log('  ✓ 测试文件准备');
}

/** 查找文件（模拟 /find 命令逻辑） */
function findFiles(pattern: string, searchPath: string, maxResults: number = 30): string[] {
  try {
    // 使用 find 命令，排除 node_modules 和 .git
    const result = child_process.execSync(
      `find ${JSON.stringify(searchPath)} -type f -name ${JSON.stringify(pattern)} ` +
      `-not -path "*/node_modules/*" -not -path "*/.git/*" -not -path "*/dist/*" 2>/dev/null | head -n ${maxResults}`,
      { encoding: 'utf-8', maxBuffer: 1024 * 1024 },
    );
    return result.trim().split('\n').filter(Boolean);
  } catch {
    return [];
  }
}

/** 格式化为相对路径 */
function formatFindResults(files: string[], basePath: string): string[] {
  return files.map(f => {
    if (f.startsWith(basePath + '/')) return f.slice(basePath.length + 1);
    return f;
  });
}

// --- 测试 1：搜索所有 .ts 文件 ---
function testFindTs() {
  const files = findFiles('*.ts', tmpDir);
  const relative = formatFindResults(files, tmpDir);
  // 不包含 node_modules 中的文件
  assert.ok(!relative.some(f => f.includes('node_modules')));
  assert.ok(relative.includes('hello.ts'));
  assert.ok(relative.includes('world.ts'));
  assert.ok(relative.some(f => f.includes('main.ts')));
  console.log('  ✓ 搜索 .ts 文件');
}

// --- 测试 2：精确搜索 ---
function testExactSearch() {
  const files = findFiles('main.ts', tmpDir);
  assert.strictEqual(files.length, 1);
  assert.ok(files[0].includes('main.ts'));
  console.log('  ✓ 精确搜索');
}

// --- 测试 3：搜索 .tsx ---
function testFindTsx() {
  const files = findFiles('*.tsx', tmpDir);
  assert.strictEqual(files.length, 1);
  assert.ok(files[0].includes('deep.tsx'));
  console.log('  ✓ 搜索 .tsx 文件');
}

// --- 测试 4：无匹配 ---
function testNoMatch() {
  const files = findFiles('nonexistent.xyz', tmpDir);
  assert.strictEqual(files.length, 0);
  console.log('  ✓ 无匹配返回空');
}

// --- 测试 5：格式化相对路径 ---
function testFormatRelative() {
  const abs = [`${tmpDir}/src/main.ts`, `${tmpDir}/hello.ts`];
  const rel = formatFindResults(abs, tmpDir);
  assert.deepStrictEqual(rel, ['src/main.ts', 'hello.ts']);
  console.log('  ✓ 格式化相对路径');
}

// --- 测试 6：排除 node_modules ---
function testExcludeNodeModules() {
  const files = findFiles('*.ts', tmpDir);
  const relative = formatFindResults(files, tmpDir);
  assert.ok(!relative.some(f => f.includes('node_modules')));
  console.log('  ✓ 排除 node_modules');
}

// --- 测试 7：搜索 .md 文件 ---
function testFindMd() {
  const files = findFiles('*.md', tmpDir);
  assert.strictEqual(files.length, 1);
  assert.ok(files[0].includes('readme.md'));
  console.log('  ✓ 搜索 .md 文件');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('\n=== /find 命令测试 ===');
setup();
testFindTs();
testExactSearch();
testFindTsx();
testNoMatch();
testFormatRelative();
testExcludeNodeModules();
testFindMd();
cleanup();
console.log('全部通过 ✓\n');
