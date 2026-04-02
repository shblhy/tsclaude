/**
 * FileSystem 测试
 *
 * 运行: npx tsx src/tools/file_system.test.ts
 */

import { FileSystem } from './file_system.js';
import { mkdtempSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testReadWrite() {
  const fs = new FileSystem();
  const tmpDir = mkdtempSync(join(tmpdir(), 'test-'));
  const filePath = join(tmpDir, 'test.txt');

  await fs.write(filePath, 'hello world');
  const content = await fs.read(filePath);

  assert(content === 'hello world', 'should read written content');

  rmSync(tmpDir, { recursive: true });
  console.log('✓ testReadWrite');
}

async function testExists() {
  const fs = new FileSystem();
  const tmpDir = mkdtempSync(join(tmpdir(), 'test-'));
  const filePath = join(tmpDir, 'test.txt');

  assert(await fs.exists(filePath) === false, 'should not exist initially');

  await fs.write(filePath, 'test');
  assert(await fs.exists(filePath) === true, 'should exist after write');

  rmSync(tmpDir, { recursive: true });
  console.log('✓ testExists');
}

async function testDelete() {
  const fs = new FileSystem();
  const tmpDir = mkdtempSync(join(tmpdir(), 'test-'));
  const filePath = join(tmpDir, 'test.txt');

  await fs.write(filePath, 'test');
  await fs.delete(filePath);

  assert(await fs.exists(filePath) === false, 'should not exist after delete');

  rmSync(tmpDir, { recursive: true });
  console.log('✓ testDelete');
}

async function testList() {
  const fs = new FileSystem();
  const tmpDir = mkdtempSync(join(tmpdir(), 'test-'));

  await fs.write(join(tmpDir, 'file1.txt'), 'test');
  await fs.write(join(tmpDir, 'file2.txt'), 'test');

  const files = await fs.list(tmpDir);

  assert(files.length === 2, 'should list all files');
  assert(files.includes('file1.txt'), 'should include file1');
  assert(files.includes('file2.txt'), 'should include file2');

  rmSync(tmpDir, { recursive: true });
  console.log('✓ testList');
}

async function testMkdir() {
  const fs = new FileSystem();
  const tmpDir = mkdtempSync(join(tmpdir(), 'test-'));
  const dirPath = join(tmpDir, 'subdir');

  await fs.mkdir(dirPath);
  assert(await fs.exists(dirPath) === true, 'should create directory');

  rmSync(tmpDir, { recursive: true });
  console.log('✓ testMkdir');
}

async function testCopy() {
  const fs = new FileSystem();
  const tmpDir = mkdtempSync(join(tmpdir(), 'test-'));
  const src = join(tmpDir, 'src.txt');
  const dest = join(tmpDir, 'dest.txt');

  await fs.write(src, 'content');
  await fs.copy(src, dest);

  const content = await fs.read(dest);
  assert(content === 'content', 'should copy file content');

  rmSync(tmpDir, { recursive: true });
  console.log('✓ testCopy');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testReadWrite();
    await testExists();
    await testDelete();
    await testList();
    await testMkdir();
    await testCopy();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
