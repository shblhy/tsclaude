/**
 * 测试：FileWatcher - 文件变化监听器
 *
 * Cycle 47：fs.watch 封装、事件回调、多文件/目录、停止监听
 */

import { FileWatcher, type WatchEvent } from '../src/services/file_watcher.js';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

async function runTests() {

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'watcher-test-'));

// ── 基本监听 ──

console.log('基本监听');

{
  const testFile = path.join(tmpDir, 'test1.txt');
  fs.writeFileSync(testFile, 'initial');

  const events: WatchEvent[] = [];
  const watcher = new FileWatcher();
  watcher.watch(testFile, (event) => { events.push(event); });

  assertEq(watcher.watchCount, 1, '监听 1 个文件');

  // 等待 watcher 就绪
  await new Promise(r => setTimeout(r, 100));

  // 修改文件
  fs.writeFileSync(testFile, 'changed');
  await new Promise(r => setTimeout(r, 500));

  assert(events.length > 0, '收到变化事件');
  if (events.length > 0) {
    assertEq(events[0].filePath, testFile, '事件路径正确');
    assert(events[0].type === 'change' || events[0].type === 'rename', '事件类型合理');
  }

  watcher.unwatchAll();
}

// ── 停止监听 ──

console.log('停止监听');

{
  const testFile = path.join(tmpDir, 'test2.txt');
  fs.writeFileSync(testFile, 'initial');

  const events: WatchEvent[] = [];
  const watcher = new FileWatcher();
  watcher.watch(testFile, (event) => { events.push(event); });

  watcher.unwatch(testFile);
  assertEq(watcher.watchCount, 0, '停止后无监听');

  fs.writeFileSync(testFile, 'after-unwatch');
  await new Promise(r => setTimeout(r, 200));

  assertEq(events.length, 0, '停止后无事件');
}

// ── 多文件监听 ──

console.log('多文件监听');

{
  const file1 = path.join(tmpDir, 'multi1.txt');
  const file2 = path.join(tmpDir, 'multi2.txt');
  fs.writeFileSync(file1, 'a');
  fs.writeFileSync(file2, 'b');

  const events: WatchEvent[] = [];
  const watcher = new FileWatcher();
  watcher.watch(file1, (e) => { events.push(e); });
  watcher.watch(file2, (e) => { events.push(e); });

  assertEq(watcher.watchCount, 2, '监听 2 个文件');

  await new Promise(r => setTimeout(r, 100));
  fs.writeFileSync(file1, 'a2');
  await new Promise(r => setTimeout(r, 500));

  assert(events.some(e => e.filePath === file1), '文件1事件');

  watcher.unwatchAll();
  assertEq(watcher.watchCount, 0, '全部停止');
}

// ── watchedPaths ──

console.log('watchedPaths');

{
  const file1 = path.join(tmpDir, 'paths1.txt');
  const file2 = path.join(tmpDir, 'paths2.txt');
  fs.writeFileSync(file1, 'x');
  fs.writeFileSync(file2, 'y');

  const watcher = new FileWatcher();
  watcher.watch(file1, () => {});
  watcher.watch(file2, () => {});

  const paths = watcher.watchedPaths;
  assertEq(paths.length, 2, '2 个路径');
  assert(paths.includes(file1), '包含 file1');
  assert(paths.includes(file2), '包含 file2');

  watcher.unwatchAll();
}

// ── 重复 watch 同文件 ──

console.log('重复 watch');

{
  const testFile = path.join(tmpDir, 'dup.txt');
  fs.writeFileSync(testFile, 'initial');

  const events1: WatchEvent[] = [];
  const events2: WatchEvent[] = [];
  const watcher = new FileWatcher();
  watcher.watch(testFile, (e) => { events1.push(e); });
  // 第二次 watch 应替换回调
  watcher.watch(testFile, (e) => { events2.push(e); });

  assertEq(watcher.watchCount, 1, '不重复计数');

  await new Promise(r => setTimeout(r, 100));
  fs.writeFileSync(testFile, 'changed');
  await new Promise(r => setTimeout(r, 500));

  // 新回调应收到事件
  assert(events2.length > 0, '新回调收到事件');

  watcher.unwatchAll();
}

// ── 不存在的文件 ──

console.log('不存在的文件');

{
  const watcher = new FileWatcher();
  let errorCaught = false;
  try {
    watcher.watch('/nonexistent/path/file.txt', () => {});
  } catch {
    errorCaught = true;
  }
  assert(errorCaught, '不存在的文件抛出错误');
  assertEq(watcher.watchCount, 0, '错误后无监听');
  watcher.unwatchAll();
}

// ── formatStatus ──

console.log('formatStatus');

{
  const testFile = path.join(tmpDir, 'status.txt');
  fs.writeFileSync(testFile, 'x');

  const watcher = new FileWatcher();
  watcher.watch(testFile, () => {});

  const status = watcher.formatStatus();
  assert(typeof status === 'string', '返回字符串');
  assert(status.includes('1') || status.includes('status'), '包含数量');

  watcher.unwatchAll();
}

{
  const watcher = new FileWatcher();
  const status = watcher.formatStatus();
  assert(status.includes('0') || status.includes('无'), '空监听状态');
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

} // end runTests

runTests().then(() => {
  console.log(`\n结果: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}).catch(e => {
  console.error('测试异常:', e);
  process.exit(1);
});
