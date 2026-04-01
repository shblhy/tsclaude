/**
 * 测试：/snippet 命令 - 代码片段管理
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

interface Snippet {
  name: string;
  content: string;
  language: string;
  createdAt: number;
}

class SnippetStore {
  private items: Snippet[] = [];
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

  save(name: string, content: string, language: string = ''): boolean {
    const idx = this.items.findIndex(s => s.name === name);
    if (idx >= 0) {
      this.items[idx].content = content;
      this.items[idx].language = language;
    } else {
      this.items.push({ name, content, language, createdAt: Date.now() });
    }
    this.persist();
    return true;
  }

  get(name: string): Snippet | undefined {
    return this.items.find(s => s.name === name);
  }

  list(): Snippet[] {
    return [...this.items];
  }

  remove(name: string): boolean {
    const idx = this.items.findIndex(s => s.name === name);
    if (idx < 0) return false;
    this.items.splice(idx, 1);
    this.persist();
    return true;
  }

  size(): number {
    return this.items.length;
  }
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-snippet-'));
const storePath = path.join(tmpDir, 'snippets.json');

// --- 测试 1：保存片段 ---
{
  const store = new SnippetStore(storePath);
  test('保存成功', store.save('hello', 'console.log("hello")', 'ts'));
  test('保存第二个', store.save('greet', 'def greet(): pass', 'py'));
  test('数量 = 2', store.size() === 2);
}

// --- 测试 2：获取片段 ---
{
  const store = new SnippetStore(storePath);
  const s = store.get('hello');
  test('获取到', s !== undefined);
  test('内容正确', s?.content === 'console.log("hello")');
  test('语言正确', s?.language === 'ts');
  test('获取不存在', store.get('none') === undefined);
}

// --- 测试 3：覆盖同名 ---
{
  const store = new SnippetStore(storePath);
  store.save('hello', 'console.log("updated")', 'js');
  test('覆盖后内容', store.get('hello')?.content === 'console.log("updated")');
  test('覆盖后语言', store.get('hello')?.language === 'js');
  test('数量不变', store.size() === 2);
}

// --- 测试 4：持久化 ---
{
  const store = new SnippetStore(storePath);
  test('持久化加载', store.size() === 2);
  test('持久化内容', store.get('hello')?.content === 'console.log("updated")');
}

// --- 测试 5：删除 ---
{
  const store = new SnippetStore(storePath);
  test('删除成功', store.remove('hello'));
  test('删除后数量', store.size() === 1);
  test('删除不存在', !store.remove('hello'));
}

// --- 测试 6：列表和时间戳 ---
{
  const store = new SnippetStore(storePath);
  const items = store.list();
  test('列表长度', items.length === 1);
  test('剩余项', items[0].name === 'greet');
  test('有时间戳', items[0].createdAt > 0);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /snippet 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
