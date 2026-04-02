/**
 * 测试：Promise.withResolvers 垫片
 *
 * 对应 Claude Code 的 withResolvers.ts
 * ES2024 Promise.withResolvers() 的 polyfill（兼容 Node 18+）
 *
 * 运行方式：npx tsx tests/test_with_resolvers.ts
 */
import { withResolvers } from '../src/infra/with_resolvers.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

async function run() {
  // ============================================================
  // Test 1: 返回正确结构
  // ============================================================
  {
    const result = withResolvers<number>();
    test('有 promise', result.promise instanceof Promise);
    test('有 resolve', typeof result.resolve === 'function');
    test('有 reject', typeof result.reject === 'function');
  }

  // ============================================================
  // Test 2: resolve 正常工作
  // ============================================================
  {
    const { promise, resolve } = withResolvers<string>();
    resolve('hello');
    const value = await promise;
    test('resolve 值', value === 'hello');
  }

  // ============================================================
  // Test 3: reject 正常工作
  // ============================================================
  {
    const { promise, reject } = withResolvers<string>();
    reject(new Error('test error'));
    try {
      await promise;
      test('reject 应抛错', false);
    } catch (e) {
      test('reject 错误', (e as Error).message === 'test error');
    }
  }

  // ============================================================
  // Test 4: 延迟 resolve
  // ============================================================
  {
    const { promise, resolve } = withResolvers<number>();
    setTimeout(() => resolve(42), 10);
    const value = await promise;
    test('延迟 resolve', value === 42);
  }

  // ============================================================
  // Test 5: resolve 数值类型
  // ============================================================
  {
    const { promise, resolve } = withResolvers<number>();
    resolve(0);
    test('resolve 0', (await promise) === 0);
  }

  // ============================================================
  // Test 6: resolve undefined
  // ============================================================
  {
    const { promise, resolve } = withResolvers<undefined>();
    resolve(undefined);
    test('resolve undefined', (await promise) === undefined);
  }

  // ============================================================
  // Test 7: resolve null
  // ============================================================
  {
    const { promise, resolve } = withResolvers<null>();
    resolve(null);
    test('resolve null', (await promise) === null);
  }

  // ============================================================
  // Test 8: resolve Promise (链式)
  // ============================================================
  {
    const { promise, resolve } = withResolvers<number>();
    resolve(Promise.resolve(99));
    test('resolve Promise', (await promise) === 99);
  }

  // ============================================================
  // Test 9: 多次调用 resolve（第二次无效）
  // ============================================================
  {
    const { promise, resolve } = withResolvers<number>();
    resolve(1);
    resolve(2); // 无效
    test('多次 resolve 取第一次', (await promise) === 1);
  }

  // ============================================================
  // Test 10: reject 后 resolve 无效
  // ============================================================
  {
    const { promise, resolve, reject } = withResolvers<number>();
    reject(new Error('first'));
    resolve(42); // 无效
    try {
      await promise;
      test('reject 优先', false);
    } catch {
      test('reject 优先', true);
    }
  }

  // ============================================================
  // 汇总
  // ============================================================
  console.log(`\nwithResolvers tests: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
