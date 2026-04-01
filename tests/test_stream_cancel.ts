/**
 * 测试：Ctrl+C 取消流式响应
 */
import * as assert from 'node:assert';

// 模拟流式响应的取消逻辑
class MockStream {
  private cancelled = false;
  private abortController = new AbortController();

  async *generate(): AsyncGenerator<string> {
    for (let i = 0; i < 100; i++) {
      if (this.abortController.signal.aborted) {
        throw new Error('Cancelled');
      }
      yield `chunk ${i}`;
      await new Promise(r => setTimeout(r, 10));
    }
  }

  cancel(): void {
    this.abortController.abort();
    this.cancelled = true;
  }

  isCancelled(): boolean {
    return this.cancelled;
  }
}

// --- 测试 1：正常完成 ---
async function testNormalCompletion() {
  const stream = new MockStream();
  let count = 0;
  try {
    for await (const chunk of stream.generate()) {
      count++;
      if (count >= 5) break; // 提前结束
    }
  } catch (e: any) {
    assert.fail('不应抛出错误');
  }
  assert.strictEqual(count, 5);
  assert.strictEqual(stream.isCancelled(), false);
  console.log('  ✓ 正常完成不触发取消');
}

// --- 测试 2：中途取消 ---
async function testCancellation() {
  const stream = new MockStream();
  let count = 0;
  let cancelled = false;

  setTimeout(() => stream.cancel(), 30); // 30ms 后取消

  try {
    for await (const chunk of stream.generate()) {
      count++;
    }
  } catch (e: any) {
    cancelled = true;
    assert.ok(e.message.includes('Cancelled'));
  }

  assert.ok(cancelled, '应该抛出取消错误');
  assert.ok(count < 100, '应该在完成前取消');
  assert.strictEqual(stream.isCancelled(), true);
  console.log('  ✓ 中途取消正确抛出错误');
}

// --- 测试 3：AbortController 信号传递 ---
async function testAbortSignal() {
  const controller = new AbortController();
  const signal = controller.signal;

  let aborted = false;
  signal.addEventListener('abort', () => {
    aborted = true;
  });

  assert.strictEqual(signal.aborted, false);
  controller.abort();
  assert.strictEqual(signal.aborted, true);
  assert.strictEqual(aborted, true);
  console.log('  ✓ AbortController 信号传递正确');
}

// --- 测试 4：取消状态检测 ---
async function testCancelState() {
  const stream = new MockStream();
  assert.strictEqual(stream.isCancelled(), false);
  stream.cancel();
  assert.strictEqual(stream.isCancelled(), true);
  console.log('  ✓ 取消状态检测正确');
}

// --- 运行所有测试 ---
(async () => {
  console.log('\n=== Ctrl+C 取消流式响应测试 ===');
  await testNormalCompletion();
  await testCancellation();
  await testAbortSignal();
  await testCancelState();
  console.log('全部通过 ✓\n');
})();
