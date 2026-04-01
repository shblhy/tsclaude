/**
 * 测试：/tag 命令 - 会话标签
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 标签管理器（内存版） */
class TagManager {
  private tags: Set<string> = new Set();

  add(tag: string): boolean {
    if (this.tags.has(tag)) return false;
    this.tags.add(tag);
    return true;
  }

  remove(tag: string): boolean {
    return this.tags.delete(tag);
  }

  list(): string[] {
    return [...this.tags];
  }

  has(tag: string): boolean {
    return this.tags.has(tag);
  }

  size(): number {
    return this.tags.size;
  }

  clear(): void {
    this.tags.clear();
  }
}

/** 标签过滤 */
function filterByTags(
  sessions: Array<{ id: string; tags?: string[] }>,
  filterTag: string,
): Array<{ id: string; tags?: string[] }> {
  return sessions.filter(s => s.tags?.includes(filterTag));
}

// --- 测试 1：添加标签 ---
{
  const tm = new TagManager();
  test('添加成功', tm.add('bug-fix'));
  test('添加第二个', tm.add('feature'));
  test('数量 = 2', tm.size() === 2);
}

// --- 测试 2：重复添加 ---
{
  const tm = new TagManager();
  tm.add('test');
  test('重复失败', !tm.add('test'));
  test('数量不变', tm.size() === 1);
}

// --- 测试 3：检查存在 ---
{
  const tm = new TagManager();
  tm.add('important');
  test('存在', tm.has('important'));
  test('不存在', !tm.has('other'));
}

// --- 测试 4：删除 ---
{
  const tm = new TagManager();
  tm.add('temp');
  test('删除成功', tm.remove('temp'));
  test('删除后不存在', !tm.has('temp'));
  test('删除不存在', !tm.remove('nope'));
}

// --- 测试 5：列表 ---
{
  const tm = new TagManager();
  tm.add('a');
  tm.add('b');
  tm.add('c');
  const list = tm.list();
  test('列表长度', list.length === 3);
  test('包含 a', list.includes('a'));
}

// --- 测试 6：清空 ---
{
  const tm = new TagManager();
  tm.add('x');
  tm.add('y');
  tm.clear();
  test('清空后', tm.size() === 0);
}

// --- 测试 7：过滤会话 ---
{
  const sessions = [
    { id: '1', tags: ['bug', 'urgent'] },
    { id: '2', tags: ['feature'] },
    { id: '3', tags: ['bug'] },
    { id: '4' },
  ];
  const bugs = filterByTags(sessions, 'bug');
  test('过滤 bug', bugs.length === 2);
  test('过滤 feature', filterByTags(sessions, 'feature').length === 1);
  test('过滤 none', filterByTags(sessions, 'none').length === 0);
}

console.log(`\n=== /tag 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
