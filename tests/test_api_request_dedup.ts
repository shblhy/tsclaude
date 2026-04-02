/**
 * API 请求去重缓存测试
 * 防止短时间内重复发送完全相同的请求
 *
 * 运行方式：npx tsx tests/test_api_request_dedup.ts
 */
import {
  ApiRequestDedup,
  type DedupStats,
} from '../src/services/api_request_dedup.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

async function runTests() {
  // 测试 1：相同请求在窗口内只执行一次
  {
    const dedup = new ApiRequestDedup({ windowMs: 1000 });
    let callCount = 0;
    const fn = async () => { callCount++; return 'result-' + callCount; };

    const r1 = await dedup.call('key-a', fn);
    const r2 = await dedup.call('key-a', fn);

    assert('去重-相同key只调用一次', callCount === 1, `callCount=${callCount}`);
    assert('去重-两次返回相同结果', r1 === r2, `r1=${r1}, r2=${r2}`);
  }

  // 测试 2：不同请求各自执行
  {
    const dedup = new ApiRequestDedup({ windowMs: 1000 });
    let callCount = 0;
    const fn = async () => { callCount++; return 'r' + callCount; };

    const r1 = await dedup.call('key-a', fn);
    const r2 = await dedup.call('key-b', fn);

    assert('不同key-各自执行', callCount === 2, `callCount=${callCount}`);
    assert('不同key-结果不同', r1 !== r2, `r1=${r1}, r2=${r2}`);
  }

  // 测试 3：窗口过期后重新执行
  {
    const dedup = new ApiRequestDedup({ windowMs: 50 });
    let callCount = 0;
    const fn = async () => { callCount++; return callCount; };

    await dedup.call('key-x', fn);
    // 等窗口过期
    await new Promise(r => setTimeout(r, 100));
    await dedup.call('key-x', fn);

    assert('过期后-重新执行', callCount === 2, `callCount=${callCount}`);
  }

  // 测试 4：并发相同请求只执行一次（飞行中去重）
  {
    const dedup = new ApiRequestDedup({ windowMs: 1000 });
    let callCount = 0;
    const slowFn = async () => {
      callCount++;
      await new Promise(r => setTimeout(r, 30));
      return 'concurrent-result';
    };

    const [r1, r2] = await Promise.all([
      dedup.call('concurrent-key', slowFn),
      dedup.call('concurrent-key', slowFn),
    ]);

    assert('并发去重-只执行一次', callCount === 1, `callCount=${callCount}`);
    assert('并发去重-结果一致', r1 === r2, `r1=${r1}, r2=${r2}`);
  }

  // 测试 5：stats 统计正确
  {
    const dedup = new ApiRequestDedup({ windowMs: 1000 });
    let callCount = 0;
    const fn = async () => { callCount++; return 'ok'; };

    await dedup.call('s1', fn);
    await dedup.call('s1', fn); // dedup
    await dedup.call('s2', fn);

    const stats: DedupStats = dedup.getStats();
    assert('统计-总请求数', stats.totalRequests === 3, `total=${stats.totalRequests}`);
    assert('统计-去重命中数', stats.dedupHits === 1, `hits=${stats.dedupHits}`);
    assert('统计-实际执行数', stats.actualCalls === 2, `actual=${stats.actualCalls}`);
  }

  // 测试 6：异常时不缓存结果
  {
    const dedup = new ApiRequestDedup({ windowMs: 1000 });
    let callCount = 0;
    const failFn = async () => {
      callCount++;
      if (callCount === 1) throw new Error('临时错误');
      return 'recovered';
    };

    let err: Error | undefined;
    try { await dedup.call('fail-key', failFn); } catch (e) { err = e as Error; }

    const r2 = await dedup.call('fail-key', failFn);
    assert('异常-首次抛错', err !== undefined, `err=${err}`);
    assert('异常-不缓存失败结果', r2 === 'recovered', `r2=${r2}`);
    assert('异常-共执行两次', callCount === 2, `callCount=${callCount}`);
  }

  // 测试 7：clear 清空所有缓存
  {
    const dedup = new ApiRequestDedup({ windowMs: 5000 });
    let callCount = 0;
    const fn = async () => { callCount++; return callCount; };

    await dedup.call('c1', fn);
    await dedup.call('c2', fn);
    dedup.clear();
    await dedup.call('c1', fn);
    await dedup.call('c2', fn);

    assert('clear-清空后重新执行', callCount === 4, `callCount=${callCount}`);
  }

  // 测试 8：invalidate 单独失效一个 key
  {
    const dedup = new ApiRequestDedup({ windowMs: 5000 });
    let callCount = 0;
    const fn = async () => { callCount++; return callCount; };

    await dedup.call('inv1', fn);
    await dedup.call('inv2', fn);
    dedup.invalidate('inv1');

    await dedup.call('inv1', fn); // 重新执行
    await dedup.call('inv2', fn); // 仍使用缓存

    assert('invalidate-指定key重新执行', callCount === 3, `callCount=${callCount}`);
  }

  // 测试 9：最大缓存条目限制（LRU 驱逐）
  {
    const dedup = new ApiRequestDedup({ windowMs: 5000, maxEntries: 3 });
    let callCount = 0;
    const fn = async () => { callCount++; return callCount; };

    await dedup.call('e1', fn);
    await dedup.call('e2', fn);
    await dedup.call('e3', fn);
    await dedup.call('e4', fn); // 触发驱逐 e1

    const countBefore = callCount;
    await dedup.call('e1', fn); // e1 被驱逐，需重新执行
    await dedup.call('e2', fn); // e2 可能仍在（取决于驱逐策略）

    assert('maxEntries-超限后驱逐旧条目', callCount > countBefore, `callCount=${callCount}`);
  }

  // 测试 10：自定义 key 生成（对象参数哈希）
  {
    const dedup = new ApiRequestDedup({ windowMs: 1000 });
    let callCount = 0;
    const fn = async () => { callCount++; return 'obj-result'; };

    // 使用 JSON.stringify 生成 key
    const params = { model: 'claude-3', prompt: 'hello' };
    const key = JSON.stringify(params);
    await dedup.call(key, fn);
    await dedup.call(key, fn);

    assert('对象key-去重', callCount === 1, `callCount=${callCount}`);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
