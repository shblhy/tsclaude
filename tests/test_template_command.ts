/**
 * 测试：/template 命令 - 提示词模板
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

/** 模板存储（对应实际实现） */
class TemplateStore {
  private templates = new Map<string, string>();
  private filePath: string;

  constructor(filePath: string) {
    this.filePath = filePath;
    this.load();
  }

  save(name: string, text: string): void {
    this.templates.set(name, text);
    this.persist();
  }

  get(name: string): string | undefined {
    return this.templates.get(name);
  }

  remove(name: string): boolean {
    const ok = this.templates.delete(name);
    if (ok) this.persist();
    return ok;
  }

  list(): Array<[string, string]> {
    return [...this.templates.entries()];
  }

  size(): number {
    return this.templates.size;
  }

  /** 应用模板：$1 $2 ... 替换为参数 */
  apply(name: string, args: string[]): string | undefined {
    const tmpl = this.templates.get(name);
    if (!tmpl) return undefined;
    let result = tmpl;
    for (let i = 0; i < args.length; i++) {
      result = result.replaceAll(`$${i + 1}`, args[i]);
    }
    return result;
  }

  private persist(): void {
    const obj: Record<string, string> = {};
    for (const [k, v] of this.templates) obj[k] = v;
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(obj, null, 2), 'utf-8');
  }

  private load(): void {
    try {
      const data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
      for (const [k, v] of Object.entries(data)) {
        if (typeof v === 'string') this.templates.set(k, v);
      }
    } catch { /* ignore */ }
  }
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-template-'));
const storePath = path.join(tmpDir, 'templates.json');

// --- 测试 1：保存模板 ---
{
  const store = new TemplateStore(storePath);
  store.save('review', '请 review 这段代码，关注 $1');
  test('保存模板', store.size() === 1);
  test('获取模板', store.get('review') === '请 review 这段代码，关注 $1');
}

// --- 测试 2：持久化 ---
{
  const store = new TemplateStore(storePath);
  test('持久化加载', store.get('review') === '请 review 这段代码，关注 $1');
}

// --- 测试 3：参数替换 ---
{
  const store = new TemplateStore(storePath);
  store.save('fix', '修复 $1 中的 $2 问题');
  const result = store.apply('fix', ['main.ts', '类型错误']);
  test('参数替换', result === '修复 main.ts 中的 类型错误 问题');
}

// --- 测试 4：多个模板 ---
{
  const store = new TemplateStore(storePath);
  store.save('explain', '解释 $1 的工作原理');
  test('多个模板', store.size() === 3);
}

// --- 测试 5：列出 ---
{
  const store = new TemplateStore(storePath);
  const list = store.list();
  test('列出模板', list.length === 3);
  test('列出包含 review', list.some(([k]) => k === 'review'));
}

// --- 测试 6：删除 ---
{
  const store = new TemplateStore(storePath);
  test('删除成功', store.remove('explain'));
  test('删除后数量', store.size() === 2);
  test('删除不存在', !store.remove('nonexistent'));
}

// --- 测试 7：无参数 apply ---
{
  const store = new TemplateStore(storePath);
  store.save('hello', '你好世界');
  const result = store.apply('hello', []);
  test('无参数模板', result === '你好世界');
}

// --- 测试 8：不存在的模板 ---
{
  const store = new TemplateStore(storePath);
  test('不存在返回 undefined', store.apply('nope', []) === undefined);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /template 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
