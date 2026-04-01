/**
 * 测试：/macro 命令 - 命令宏
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

interface Macro {
  name: string;
  commands: string[];
  createdAt: number;
}

class MacroStore {
  private items: Macro[] = [];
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

  define(name: string, commands: string[]): boolean {
    const idx = this.items.findIndex(m => m.name === name);
    if (idx >= 0) {
      this.items[idx].commands = commands;
    } else {
      this.items.push({ name, commands, createdAt: Date.now() });
    }
    this.persist();
    return true;
  }

  get(name: string): Macro | undefined {
    return this.items.find(m => m.name === name);
  }

  list(): Macro[] {
    return [...this.items];
  }

  remove(name: string): boolean {
    const idx = this.items.findIndex(m => m.name === name);
    if (idx < 0) return false;
    this.items.splice(idx, 1);
    this.persist();
    return true;
  }

  size(): number {
    return this.items.length;
  }
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-macro-'));
const storePath = path.join(tmpDir, 'macros.json');

// --- 测试 1：定义宏 ---
{
  const store = new MacroStore(storePath);
  test('定义成功', store.define('setup', ['/cd ~/proj', '/stats', '/git status']));
  test('数量 = 1', store.size() === 1);
}

// --- 测试 2：获取宏 ---
{
  const store = new MacroStore(storePath);
  const m = store.get('setup');
  test('获取到', m !== undefined);
  test('命令数', m?.commands.length === 3);
  test('第一条', m?.commands[0] === '/cd ~/proj');
  test('获取不存在', store.get('none') === undefined);
}

// --- 测试 3：覆盖宏 ---
{
  const store = new MacroStore(storePath);
  store.define('setup', ['/cd /tmp', '/stats']);
  test('覆盖后命令数', store.get('setup')?.commands.length === 2);
  test('数量不变', store.size() === 1);
}

// --- 测试 4：持久化 ---
{
  const store = new MacroStore(storePath);
  test('持久化加载', store.size() === 1);
  test('持久化内容', store.get('setup')?.commands[0] === '/cd /tmp');
}

// --- 测试 5：删除 ---
{
  const store = new MacroStore(storePath);
  store.define('temp', ['/help']);
  test('删除成功', store.remove('temp'));
  test('删除后', store.size() === 1);
  test('删除不存在', !store.remove('nope'));
}

// --- 测试 6：分号解析 ---
{
  const input = '/cd ~/proj;/stats;/git status';
  const commands = input.split(';').map(s => s.trim());
  test('分号解析', commands.length === 3);
  test('解析第一条', commands[0] === '/cd ~/proj');
  test('解析最后', commands[2] === '/git status');
}

// --- 测试 7：列表 ---
{
  const store = new MacroStore(storePath);
  const items = store.list();
  test('列表长度', items.length === 1);
  test('有时间戳', items[0].createdAt > 0);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /macro 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
