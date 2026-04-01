/**
 * 测试：/bookmark 命令 - 对话书签
 */
import * as assert from 'node:assert';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/** 书签管理器 */
class BookmarkManager {
  private bookmarks = new Map<string, { index: number; timestamp: number }>();

  save(name: string, messageCount: number): void {
    this.bookmarks.set(name, { index: messageCount, timestamp: Date.now() });
  }

  get(name: string): { index: number; timestamp: number } | undefined {
    return this.bookmarks.get(name);
  }

  remove(name: string): boolean {
    return this.bookmarks.delete(name);
  }

  list(): Array<[string, { index: number; timestamp: number }]> {
    return [...this.bookmarks.entries()];
  }

  size(): number {
    return this.bookmarks.size;
  }
}

// --- 测试 1：保存书签 ---
function testSaveBookmark() {
  const bm = new BookmarkManager();
  bm.save('before-refactor', 10);
  const saved = bm.get('before-refactor');
  assert.ok(saved);
  assert.strictEqual(saved!.index, 10);
  assert.ok(saved!.timestamp > 0);
  console.log('  ✓ 保存书签');
}

// --- 测试 2：列出书签 ---
function testListBookmarks() {
  const bm = new BookmarkManager();
  bm.save('point-a', 5);
  bm.save('point-b', 12);
  const list = bm.list();
  assert.strictEqual(list.length, 2);
  assert.strictEqual(list[0][0], 'point-a');
  assert.strictEqual(list[1][0], 'point-b');
  console.log('  ✓ 列出书签');
}

// --- 测试 3：删除书签 ---
function testRemoveBookmark() {
  const bm = new BookmarkManager();
  bm.save('temp', 3);
  assert.ok(bm.remove('temp'));
  assert.strictEqual(bm.get('temp'), undefined);
  assert.ok(!bm.remove('nonexistent'));
  console.log('  ✓ 删除书签');
}

// --- 测试 4：覆盖同名书签 ---
function testOverwrite() {
  const bm = new BookmarkManager();
  bm.save('x', 5);
  bm.save('x', 10);
  assert.strictEqual(bm.get('x')!.index, 10);
  assert.strictEqual(bm.size(), 1);
  console.log('  ✓ 覆盖同名书签');
}

// --- 测试 5：回滚模拟 ---
function testRollback() {
  const messages: Message[] = [
    { role: 'user', content: 'msg1' },
    { role: 'assistant', content: 'reply1' },
    { role: 'user', content: 'msg2' },
    { role: 'assistant', content: 'reply2' },
    { role: 'user', content: 'msg3' },
    { role: 'assistant', content: 'reply3' },
  ];
  const bm = new BookmarkManager();
  // 在第2轮后保存
  bm.save('after-round2', 4);
  // 模拟回滚
  const bookmark = bm.get('after-round2')!;
  const rolled = messages.slice(0, bookmark.index);
  assert.strictEqual(rolled.length, 4);
  assert.strictEqual(rolled[3].content, 'reply2');
  console.log('  ✓ 回滚到书签位置');
}

// --- 测试 6：空书签列表 ---
function testEmptyList() {
  const bm = new BookmarkManager();
  assert.strictEqual(bm.list().length, 0);
  assert.strictEqual(bm.size(), 0);
  console.log('  ✓ 空书签列表');
}

console.log('\n=== /bookmark 命令测试 ===');
testSaveBookmark();
testListBookmarks();
testRemoveBookmark();
testOverwrite();
testRollback();
testEmptyList();
console.log('全部通过 ✓\n');
