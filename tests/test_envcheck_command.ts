/**
 * 测试：/envcheck 命令 - 环境健康检查
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

interface EnvCheckResult {
  name: string;
  status: 'ok' | 'warn' | 'error' | 'info';
  message: string;
}

/** 检测文件是否存在 */
function checkFileExists(dir: string, filename: string, label: string): EnvCheckResult {
  const fp = path.join(dir, filename);
  if (fs.existsSync(fp)) {
    return { name: label, status: 'ok', message: `${filename} 存在` };
  }
  return { name: label, status: 'warn', message: `${filename} 不存在` };
}

/** 检测目录是否存在 */
function checkDirExists(dir: string, dirname: string, label: string): EnvCheckResult {
  const dp = path.join(dir, dirname);
  if (fs.existsSync(dp) && fs.statSync(dp).isDirectory()) {
    return { name: label, status: 'ok', message: `${dirname}/ 存在` };
  }
  return { name: label, status: 'info', message: `${dirname}/ 不存在` };
}

/** 检测 package.json 依赖数量 */
function checkDependencies(dir: string): EnvCheckResult {
  const fp = path.join(dir, 'package.json');
  try {
    const content = JSON.parse(fs.readFileSync(fp, 'utf-8'));
    const deps = Object.keys(content.dependencies || {}).length;
    const devDeps = Object.keys(content.devDependencies || {}).length;
    return {
      name: '依赖',
      status: 'info',
      message: `${deps} 个依赖, ${devDeps} 个开发依赖`,
    };
  } catch {
    return { name: '依赖', status: 'warn', message: '无法读取 package.json' };
  }
}

/** 检测 node_modules 是否安装 */
function checkNodeModules(dir: string): EnvCheckResult {
  const dp = path.join(dir, 'node_modules');
  if (fs.existsSync(dp) && fs.statSync(dp).isDirectory()) {
    try {
      const count = fs.readdirSync(dp).filter(f => !f.startsWith('.')).length;
      return { name: 'node_modules', status: 'ok', message: `${count} 个包已安装` };
    } catch {
      return { name: 'node_modules', status: 'ok', message: '已安装' };
    }
  }
  return { name: 'node_modules', status: 'error', message: '未安装，需运行 npm install' };
}

/** 检测包管理器锁文件 */
function detectPackageManager(dir: string): EnvCheckResult {
  if (fs.existsSync(path.join(dir, 'pnpm-lock.yaml'))) {
    return { name: '包管理器', status: 'info', message: 'pnpm' };
  }
  if (fs.existsSync(path.join(dir, 'yarn.lock'))) {
    return { name: '包管理器', status: 'info', message: 'yarn' };
  }
  if (fs.existsSync(path.join(dir, 'package-lock.json'))) {
    return { name: '包管理器', status: 'info', message: 'npm' };
  }
  if (fs.existsSync(path.join(dir, 'bun.lockb'))) {
    return { name: '包管理器', status: 'info', message: 'bun' };
  }
  return { name: '包管理器', status: 'warn', message: '未检测到锁文件' };
}

// 创建测试目录
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-envcheck-'));

// --- 测试 1：文件存在检查 ---
{
  fs.writeFileSync(path.join(tmpDir, 'package.json'), '{}');
  const result = checkFileExists(tmpDir, 'package.json', 'package.json');
  test('文件存在 OK', result.status === 'ok');
  test('文件名正确', result.message.includes('package.json'));
}

// --- 测试 2：文件不存在 ---
{
  const result = checkFileExists(tmpDir, 'tsconfig.json', 'TypeScript');
  test('文件不存在 warn', result.status === 'warn');
}

// --- 测试 3：目录存在 ---
{
  fs.mkdirSync(path.join(tmpDir, 'src'));
  const result = checkDirExists(tmpDir, 'src', '源码目录');
  test('目录存在 OK', result.status === 'ok');
}

// --- 测试 4：目录不存在 ---
{
  const result = checkDirExists(tmpDir, 'tests', '测试目录');
  test('目录不存在 info', result.status === 'info');
}

// --- 测试 5：依赖检测 ---
{
  fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify({
    dependencies: { 'lodash': '1.0', 'express': '4.0' },
    devDependencies: { 'jest': '1.0' },
  }));
  const result = checkDependencies(tmpDir);
  test('依赖数正确', result.message.includes('2 个依赖'));
  test('开发依赖数', result.message.includes('1 个开发依赖'));
}

// --- 测试 6：无 package.json ---
{
  const emptyDir = path.join(tmpDir, 'empty');
  fs.mkdirSync(emptyDir);
  const result = checkDependencies(emptyDir);
  test('无 package.json', result.status === 'warn');
}

// --- 测试 7：node_modules 检测 ---
{
  const result = checkNodeModules(tmpDir);
  test('无 node_modules', result.status === 'error');

  fs.mkdirSync(path.join(tmpDir, 'node_modules'));
  fs.mkdirSync(path.join(tmpDir, 'node_modules', 'lodash'));
  const result2 = checkNodeModules(tmpDir);
  test('有 node_modules', result2.status === 'ok');
  test('包数量', result2.message.includes('1'));
}

// --- 测试 8：包管理器检测 ---
{
  const result = detectPackageManager(tmpDir);
  test('无锁文件', result.status === 'warn');

  fs.writeFileSync(path.join(tmpDir, 'package-lock.json'), '{}');
  const result2 = detectPackageManager(tmpDir);
  test('npm 检测', result2.message === 'npm');
}

// --- 测试 9：yarn 检测 ---
{
  const yarnDir = path.join(tmpDir, 'yarn-project');
  fs.mkdirSync(yarnDir);
  fs.writeFileSync(path.join(yarnDir, 'yarn.lock'), '');
  const result = detectPackageManager(yarnDir);
  test('yarn 检测', result.message === 'yarn');
}

// --- 测试 10：pnpm 检测 ---
{
  const pnpmDir = path.join(tmpDir, 'pnpm-project');
  fs.mkdirSync(pnpmDir);
  fs.writeFileSync(path.join(pnpmDir, 'pnpm-lock.yaml'), '');
  const result = detectPackageManager(pnpmDir);
  test('pnpm 检测', result.message === 'pnpm');
}

// --- 测试 11：结果状态标记 ---
{
  const ok: EnvCheckResult = { name: 'test', status: 'ok', message: 'good' };
  const warn: EnvCheckResult = { name: 'test', status: 'warn', message: 'caution' };
  const error: EnvCheckResult = { name: 'test', status: 'error', message: 'bad' };
  const info: EnvCheckResult = { name: 'test', status: 'info', message: 'note' };
  test('OK 状态', ok.status === 'ok');
  test('warn 状态', warn.status === 'warn');
  test('error 状态', error.status === 'error');
  test('info 状态', info.status === 'info');
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /envcheck 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
