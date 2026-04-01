/**
 * 测试：/pin 命令 - 固定上下文
 */
import * as assert from 'node:assert';

/** Pin 管理器 */
class PinManager {
  private pins: string[] = [];

  add(text: string): void {
    this.pins.push(text);
  }

  list(): string[] {
    return [...this.pins];
  }

  clear(): void {
    this.pins = [];
  }

  remove(index: number): boolean {
    if (index < 0 || index >= this.pins.length) return false;
    this.pins.splice(index, 1);
    return true;
  }

  /** 生成追加到系统提示的文本 */
  toSystemPrompt(): string {
    if (this.pins.length === 0) return '';
    return '\n\n<pinned-context>\n' + this.pins.join('\n') + '\n</pinned-context>';
  }

  size(): number {
    return this.pins.length;
  }
}

// --- 测试 1：添加 pin ---
function testAdd() {
  const pm = new PinManager();
  pm.add('语言：中文');
  assert.strictEqual(pm.size(), 1);
  assert.deepStrictEqual(pm.list(), ['语言：中文']);
  console.log('  ✓ 添加 pin');
}

// --- 测试 2：多个 pin ---
function testMultiple() {
  const pm = new PinManager();
  pm.add('语言：中文');
  pm.add('风格：简洁');
  pm.add('格式：markdown');
  assert.strictEqual(pm.size(), 3);
  console.log('  ✓ 多个 pin');
}

// --- 测试 3：清空 ---
function testClear() {
  const pm = new PinManager();
  pm.add('test');
  pm.clear();
  assert.strictEqual(pm.size(), 0);
  console.log('  ✓ 清空 pin');
}

// --- 测试 4：删除指定 ---
function testRemove() {
  const pm = new PinManager();
  pm.add('a');
  pm.add('b');
  pm.add('c');
  assert.ok(pm.remove(1));
  assert.deepStrictEqual(pm.list(), ['a', 'c']);
  assert.ok(!pm.remove(10));
  console.log('  ✓ 删除指定 pin');
}

// --- 测试 5：生成系统提示 ---
function testSystemPrompt() {
  const pm = new PinManager();
  pm.add('语言：中文');
  pm.add('风格：简洁');
  const prompt = pm.toSystemPrompt();
  assert.ok(prompt.includes('<pinned-context>'));
  assert.ok(prompt.includes('语言：中文'));
  assert.ok(prompt.includes('风格：简洁'));
  assert.ok(prompt.includes('</pinned-context>'));
  console.log('  ✓ 生成系统提示');
}

// --- 测试 6：空 pin 不生成提示 ---
function testEmptyPrompt() {
  const pm = new PinManager();
  assert.strictEqual(pm.toSystemPrompt(), '');
  console.log('  ✓ 空 pin 不生成提示');
}

// --- 测试 7：buildSystemPrompt 集成 ---
function testBuildIntegration() {
  const pm = new PinManager();
  pm.add('输出 JSON 格式');
  const base = '你是一个有用的助手。';
  const full = base + pm.toSystemPrompt();
  assert.ok(full.startsWith('你是一个有用的助手。'));
  assert.ok(full.includes('输出 JSON 格式'));
  console.log('  ✓ buildSystemPrompt 集成');
}

console.log('\n=== /pin 命令测试 ===');
testAdd();
testMultiple();
testClear();
testRemove();
testSystemPrompt();
testEmptyPrompt();
testBuildIntegration();
console.log('全部通过 ✓\n');
