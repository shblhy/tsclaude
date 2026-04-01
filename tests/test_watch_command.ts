/**
 * 测试：/watch 命令 - 文件变化监视
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 文件监视管理器 */
class FileWatcher {
  private watchers = new Map<string, { watcher: fs.FSWatcher; startedAt: number }>();

  watch(filePath: string, callback: (event: string) => void): boolean {
    if (this.watchers.has(filePath)) return false;
    if (!fs.existsSync(filePath)) return false;
    const watcher = fs.watch(filePath, (event) => {
      callback(event);
    });
    this.watchers.set(filePath, { watcher, startedAt: Date.now() });
    return true;
  }

  unwatch(filePath: string): boolean {
    const entry = this.watchers.get(filePath);
    if (!entry) return false;
    entry.watcher.close();
    this.watchers.delete(filePath);
    return true;
  }

  unwatchAll(): number {
    let count = 0;
    for (const [, entry] of this.watchers) {
      entry.watcher.close();
      count++;
    }
    this.watchers.clear();
    return count;
  }

  list(): Array<{ path: string; startedAt: number }> {
    return [...this.watchers.entries()].map(([p, e]) => ({
      path: p,
      startedAt: e.startedAt,
    }));
  }

  isWatching(filePath: string): boolean {
    return this.watchers.has(filePath);
  }

  size(): number {
    return this.watchers.size;
  }
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-watch-'));
const testFile = path.join(tmpDir, 'test.txt');
fs.writeFileSync(testFile, 'initial');

// --- 测试 1：开始监视 ---
{
  const fw = new FileWatcher();
  test('开始监视', fw.watch(testFile, () => {}));
  test('正在监视', fw.isWatching(testFile));
  test('数量 = 1', fw.size() === 1);
  fw.unwatchAll();
}

// --- 测试 2：重复监视 ---
{
  const fw = new FileWatcher();
  fw.watch(testFile, () => {});
  test('重复失败', !fw.watch(testFile, () => {}));
  test('数量不变', fw.size() === 1);
  fw.unwatchAll();
}

// --- 测试 3：监视不存在的文件 ---
{
  const fw = new FileWatcher();
  test('不存在文件', !fw.watch('/nonexistent/file.txt', () => {}));
  test('数量 = 0', fw.size() === 0);
}

// --- 测试 4：停止监视 ---
{
  const fw = new FileWatcher();
  fw.watch(testFile, () => {});
  test('停止成功', fw.unwatch(testFile));
  test('已停止', !fw.isWatching(testFile));
  test('停止不存在', !fw.unwatch('/not/watched'));
}

// --- 测试 5：全部停止 ---
{
  const fw = new FileWatcher();
  const file2 = path.join(tmpDir, 'test2.txt');
  fs.writeFileSync(file2, 'data');
  fw.watch(testFile, () => {});
  fw.watch(file2, () => {});
  test('全部停止数', fw.unwatchAll() === 2);
  test('停止后为空', fw.size() === 0);
}

// --- 测试 6：列表 ---
{
  const fw = new FileWatcher();
  fw.watch(testFile, () => {});
  const items = fw.list();
  test('列表长度', items.length === 1);
  test('列表路径', items[0].path === testFile);
  test('有开始时间', items[0].startedAt > 0);
  fw.unwatchAll();
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /watch 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
