/**
 * 测试：/todo 命令 - 待办管理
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

interface TodoItem {
  text: string;
  done: boolean;
  createdAt: number;
}

class TodoStore {
  private items: TodoItem[] = [];
  private filePath: string;

  constructor(filePath: string) {
    this.filePath = filePath;
    this.load();
  }

  private load(): void {
    try {
      this.items = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    } catch { /* ignore */ }
  }

  private persist(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.items, null, 2), 'utf-8');
  }

  add(text: string): void {
    this.items.push({ text, done: false, createdAt: Date.now() });
    this.persist();
  }

  list(): TodoItem[] {
    return [...this.items];
  }

  markDone(index: number): boolean {
    if (index < 0 || index >= this.items.length) return false;
    this.items[index].done = true;
    this.persist();
    return true;
  }

  remove(index: number): boolean {
    if (index < 0 || index >= this.items.length) return false;
    this.items.splice(index, 1);
    this.persist();
    return true;
  }

  size(): number {
    return this.items.length;
  }

  pending(): number {
    return this.items.filter(i => !i.done).length;
  }
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-todo-'));
const storePath = path.join(tmpDir, 'todos.json');

// --- 测试 1：添加 ---
{
  const store = new TodoStore(storePath);
  store.add('修复登录 bug');
  store.add('写单元测试');
  test('添加 2 项', store.size() === 2);
}

// --- 测试 2：持久化 ---
{
  const store = new TodoStore(storePath);
  test('持久化加载', store.size() === 2);
  test('内容正确', store.list()[0].text === '修复登录 bug');
}

// --- 测试 3：完成 ---
{
  const store = new TodoStore(storePath);
  test('标记完成', store.markDone(0));
  test('已完成状态', store.list()[0].done === true);
  test('待办数', store.pending() === 1);
}

// --- 测试 4：删除 ---
{
  const store = new TodoStore(storePath);
  test('删除成功', store.remove(0));
  test('删除后数量', store.size() === 1);
  test('删除越界', !store.remove(10));
}

// --- 测试 5：时间戳 ---
{
  const store = new TodoStore(storePath);
  store.add('new task');
  const items = store.list();
  const last = items[items.length - 1];
  test('有时间戳', last.createdAt > 0);
  test('时间戳近似当前', Math.abs(last.createdAt - Date.now()) < 1000);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /todo 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
