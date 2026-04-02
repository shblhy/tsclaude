/**
 * 工具执行超时管理器测试
 * 为工具调用设置超时限制，防止长时间阻塞
 *
 * 运行方式：npx tsx tests/test_tool_timeout_manager.ts
 */
import {
  ToolTimeoutManager,
  type TimeoutConfig,
  type ExecutionResult,
} from '../src/services/tool_timeout_manager.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

async function runTests() {
  // 测试 1：正常执行（未超时）
  {
    const mgr = new ToolTimeoutManager({ defaultTimeout: 1000 });
    const result = await mgr.execute('test', async () => {
      await new Promise(r => setTimeout(r, 10));
      return 'success';
    });
    assert('正常执行-成功', result.success === true, `success=${result.success}`);
    assert('正常执行-返回值', result.value === 'success', `value=${result.value}`);
    assert('正常执行-未超时', result.timedOut === false);
  }

  // 测试 2：超时中断
  {
    const mgr = new ToolTimeoutManager({ defaultTimeout: 50 });
    const result = await mgr.execute('slow', async () => {
      await new Promise(r => setTimeout(r, 200));
      return 'should not reach';
    });
    assert('超时-失败', result.success === false, `success=${result.success}`);
    assert('超时-标记', result.timedOut === true, `timedOut=${result.timedOut}`);
    assert('超时-有错误', result.error !== undefined);
  }

  // 测试 3：自定义工具超时覆盖默认值
  {
    const mgr = new ToolTimeoutManager({ defaultTimeout: 1000 });
    mgr.setToolTimeout('fast', 30);
    const result = await mgr.execute('fast', async () => {
      await new Promise(r => setTimeout(r, 100));
      return 'done';
    });
    assert('自定义超时-触发', result.timedOut === true, `timedOut=${result.timedOut}`);
  }

  // 测试 4：工具抛出异常
  {
    const mgr = new ToolTimeoutManager({ defaultTimeout: 1000 });
    const result = await mgr.execute('error', async () => {
      throw new Error('tool error');
    });
    assert('异常-失败', result.success === false);
    assert('异常-未超时', result.timedOut === false);
    assert('异常-有错误', result.error !== undefined && result.error.message.includes('tool error'));
  }

  // 测试 5：getStats 统计信息
  {
    const mgr = new ToolTimeoutManager({ defaultTimeout: 1000 });
    await mgr.execute('t1', async () => 'ok');
    await mgr.execute('t2', async () => { throw new Error('err'); });
    await mgr.execute('t3', async () => {
      await new Promise(r => setTimeout(r, 50));
      return 'ok';
    });
    const stats = mgr.getStats();
    assert('统计-总执行3', stats.totalExecutions === 3, `total=${stats.totalExecutions}`);
    assert('统计-成功2', stats.successCount === 2, `success=${stats.successCount}`);
    assert('统计-失败1', stats.errorCount === 1, `error=${stats.errorCount}`);
  }

  // 测试 6：记录执行时长
  {
    const mgr = new ToolTimeoutManager({ defaultTimeout: 1000 });
    const result = await mgr.execute('timed', async () => {
      await new Promise(r => setTimeout(r, 50));
      return 'done';
    });
    assert('时长-大于0', (result.durationMs ?? 0) > 0, `duration=${result.durationMs}`);
    assert('时长-合理范围', (result.durationMs ?? 0) >= 50, `duration=${result.durationMs}`);
  }

  // 测试 7：resetStats 清空统计
  {
    const mgr = new ToolTimeoutManager({ defaultTimeout: 1000 });
    await mgr.execute('t1', async () => 'ok');
    mgr.resetStats();
    const stats = mgr.getStats();
    assert('reset-总执行0', stats.totalExecutions === 0, `total=${stats.totalExecutions}`);
  }

  // 测试 8：无限超时（timeout=0）
  {
    const mgr = new ToolTimeoutManager({ defaultTimeout: 0 });
    const result = await mgr.execute('infinite', async () => {
      await new Promise(r => setTimeout(r, 100));
      return 'done';
    });
    assert('无限超时-成功', result.success === true, `success=${result.success}`);
    assert('无限超时-未超时', result.timedOut === false);
  }

  // 测试 9：getToolTimeout 查询配置
  {
    const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
    mgr.setToolTimeout('custom', 3000);
    assert('查询-默认5000', mgr.getToolTimeout('unknown') === 5000);
    assert('查询-自定义3000', mgr.getToolTimeout('custom') === 3000);
  }

  // 测试 10：并发执行多个工具
  {
    const mgr = new ToolTimeoutManager({ defaultTimeout: 1000 });
    const results = await Promise.all([
      mgr.execute('t1', async () => 'r1'),
      mgr.execute('t2', async () => 'r2'),
      mgr.execute('t3', async () => 'r3'),
    ]);
    assert('并发-全部成功', results.every(r => r.success), `success=${results.map(r => r.success)}`);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
