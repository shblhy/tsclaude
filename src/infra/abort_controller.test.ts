/**
 * AbortController 工具测试
 *
 * 核心场景：
 * 1. 创建 AbortController
 * 2. 父子级联中止
 * 3. 监听器限制
 * 4. 内存安全（WeakRef）
 */

async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

import { createAbortController, createChildAbortController } from './abort_controller.js';

(async () => {
  await test('应该创建 AbortController', async () => {
    const controller = createAbortController();
    assert(controller instanceof AbortController, '应该是 AbortController 实例');
    assert(!controller.signal.aborted, '初始状态应该未中止');
  });

  await test('应该支持中止', async () => {
    const controller = createAbortController();
    controller.abort();
    assert(controller.signal.aborted, '应该已中止');
  });

  await test('应该支持中止原因', async () => {
    const controller = createAbortController();
    const reason = new Error('test abort');
    controller.abort(reason);
    assert(controller.signal.aborted, '应该已中止');
    assert(controller.signal.reason === reason, '应该保留中止原因');
  });

  await test('应该支持父子级联中止', async () => {
    const parent = createAbortController();
    const child = createChildAbortController(parent);

    assert(!child.signal.aborted, '子控制器初始未中止');

    parent.abort();

    // 等待事件传播
    await new Promise(r => setTimeout(r, 10));

    assert(child.signal.aborted, '父中止时子应该自动中止');
  });

  await test('子中止不应影响父', async () => {
    const parent = createAbortController();
    const child = createChildAbortController(parent);

    child.abort();

    assert(child.signal.aborted, '子应该已中止');
    assert(!parent.signal.aborted, '父不应该中止');
  });

  await test('父已中止时创建子应立即中止', async () => {
    const parent = createAbortController();
    parent.abort();

    const child = createChildAbortController(parent);

    assert(child.signal.aborted, '子应该立即中止');
  });

  await test('应该支持多个子控制器', async () => {
    const parent = createAbortController();
    const child1 = createChildAbortController(parent);
    const child2 = createChildAbortController(parent);
    const child3 = createChildAbortController(parent);

    parent.abort();

    await new Promise(r => setTimeout(r, 10));

    assert(child1.signal.aborted, '子1应该中止');
    assert(child2.signal.aborted, '子2应该中止');
    assert(child3.signal.aborted, '子3应该中止');
  });

  await test('应该支持监听器', async () => {
    const controller = createAbortController();
    let called = false;

    controller.signal.addEventListener('abort', () => {
      called = true;
    });

    controller.abort();

    assert(called, '监听器应该被调用');
  });

  console.log('\n所有测试通过！');
})();
