/**
 * 测试：清理注册表与优雅关闭（Cleanup Registry + Graceful Shutdown）
 *
 * 对应 Claude Code 的 cleanupRegistry.ts + gracefulShutdown.ts
 * 注册清理回调、优雅关闭流程、超时保护
 *
 * 运行方式：npx tsx tests/test_cleanup_registry.ts
 */
import {
  CleanupRegistry,
  GracefulShutdown,
} from '../src/infra/cleanup_registry.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

async function run() {
  // ============================================================
  // Test 1: CleanupRegistry 基本创建
  // ============================================================
  {
    const registry = new CleanupRegistry();
    test('创建成功', registry instanceof CleanupRegistry);
    test('初始大小为 0', registry.size === 0);
  }

  // ============================================================
  // Test 2: 注册和取消清理函数
  // ============================================================
  {
    const registry = new CleanupRegistry();
    const unregister = registry.register(async () => {});
    test('注册后大小为 1', registry.size === 1);

    unregister();
    test('取消后大小为 0', registry.size === 0);
  }

  // ============================================================
  // Test 3: 注册多个清理函数
  // ============================================================
  {
    const registry = new CleanupRegistry();
    const u1 = registry.register(async () => {});
    const u2 = registry.register(async () => {});
    const u3 = registry.register(async () => {});
    test('3 个注册', registry.size === 3);

    u2();
    test('取消 1 个后为 2', registry.size === 2);
  }

  // ============================================================
  // Test 4: 执行所有清理函数
  // ============================================================
  {
    const registry = new CleanupRegistry();
    const order: number[] = [];

    registry.register(async () => { order.push(1); });
    registry.register(async () => { order.push(2); });
    registry.register(async () => { order.push(3); });

    await registry.runAll();
    test('全部执行', order.length === 3);
    test('包含所有', order.includes(1) && order.includes(2) && order.includes(3));
  }

  // ============================================================
  // Test 5: 清理函数抛异常不影响其他
  // ============================================================
  {
    const registry = new CleanupRegistry();
    const executed: number[] = [];

    registry.register(async () => { executed.push(1); });
    registry.register(async () => { throw new Error('fail!'); });
    registry.register(async () => { executed.push(3); });

    await registry.runAll();
    test('异常不阻止其他', executed.includes(1) && executed.includes(3));
  }

  // ============================================================
  // Test 6: 重复取消注册无害
  // ============================================================
  {
    const registry = new CleanupRegistry();
    const unregister = registry.register(async () => {});
    unregister();
    unregister(); // 第二次调用不应报错
    test('重复取消无害', registry.size === 0);
  }

  // ============================================================
  // Test 7: runAll 带超时
  // ============================================================
  {
    const registry = new CleanupRegistry();
    registry.register(async () => {
      await new Promise(resolve => setTimeout(resolve, 5000)); // 模拟卡住
    });

    const start = Date.now();
    await registry.runAll(100); // 100ms 超时
    const elapsed = Date.now() - start;
    test('超时保护生效', elapsed < 500);
  }

  // ============================================================
  // Test 8: GracefulShutdown 基本创建
  // ============================================================
  {
    const gs = new GracefulShutdown();
    test('GS 创建成功', gs instanceof GracefulShutdown);
    test('初始未关闭', !gs.isShuttingDown);
  }

  // ============================================================
  // Test 9: GracefulShutdown 注册清理
  // ============================================================
  {
    const gs = new GracefulShutdown();
    const executed: string[] = [];
    gs.registerCleanup(async () => { executed.push('a'); });
    gs.registerCleanup(async () => { executed.push('b'); });

    await gs.shutdown();
    test('GS 执行清理', executed.includes('a') && executed.includes('b'));
    test('GS 标记为关闭中', gs.isShuttingDown);
  }

  // ============================================================
  // Test 10: GracefulShutdown 重复关闭幂等
  // ============================================================
  {
    const gs = new GracefulShutdown();
    let count = 0;
    gs.registerCleanup(async () => { count++; });

    await gs.shutdown();
    await gs.shutdown(); // 第二次应跳过
    test('重复关闭只执行一次', count === 1);
  }

  // ============================================================
  // Test 11: GracefulShutdown onShutdown 回调
  // ============================================================
  {
    const gs = new GracefulShutdown();
    let notified = false;
    gs.onShutdown(() => { notified = true; });

    await gs.shutdown();
    test('onShutdown 通知', notified);
  }

  // ============================================================
  // Test 12: GracefulShutdown 多个 onShutdown 回调
  // ============================================================
  {
    const gs = new GracefulShutdown();
    const notifications: number[] = [];
    gs.onShutdown(() => { notifications.push(1); });
    gs.onShutdown(() => { notifications.push(2); });

    await gs.shutdown();
    test('多个 onShutdown', notifications.length === 2);
  }

  // ============================================================
  // Test 13: GracefulShutdown 超时保护
  // ============================================================
  {
    const gs = new GracefulShutdown({ timeoutMs: 100 });
    gs.registerCleanup(async () => {
      await new Promise(resolve => setTimeout(resolve, 5000));
    });

    const start = Date.now();
    await gs.shutdown();
    const elapsed = Date.now() - start;
    test('GS 超时保护', elapsed < 500);
  }

  // ============================================================
  // Test 14: GracefulShutdown exitCode
  // ============================================================
  {
    const gs = new GracefulShutdown();
    await gs.shutdown(42);
    test('exitCode 正确', gs.exitCode === 42);
  }

  // ============================================================
  // Test 15: GracefulShutdown 默认 exitCode
  // ============================================================
  {
    const gs = new GracefulShutdown();
    await gs.shutdown();
    test('默认 exitCode 为 0', gs.exitCode === 0);
  }

  // ============================================================
  // Test 16: CleanupRegistry 清空
  // ============================================================
  {
    const registry = new CleanupRegistry();
    registry.register(async () => {});
    registry.register(async () => {});
    registry.clear();
    test('清空后大小为 0', registry.size === 0);
  }

  // ============================================================
  // 汇总
  // ============================================================
  console.log(`\nCleanup registry tests: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
