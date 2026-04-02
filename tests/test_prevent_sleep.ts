// 防休眠服务测试
// 运行方式：npx tsx tests/test_prevent_sleep.ts
//
// 测试 PreventSleep 模块

import {
  PreventSleep,
} from '../src/services/prevent_sleep.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

async function runAsyncTests() {
  // Test 1: 创建实例
  {
    const ps = new PreventSleep();
    assert('创建-实例', ps !== null);
  }

  // Test 2: 初始引用计数为 0
  {
    const ps = new PreventSleep();
    assert('初始-refCount=0', ps.getRefCount() === 0);
  }

  // Test 3: 初始未激活
  {
    const ps = new PreventSleep();
    assert('初始-未激活', !ps.isActive());
  }

  // Test 4: start 增加引用计数
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    assert('start-refCount=1', ps.getRefCount() === 1);
    ps.forceStop();
  }

  // Test 5: 多次 start 累积
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    ps.start();
    ps.start();
    assert('多次start-refCount=3', ps.getRefCount() === 3);
    ps.forceStop();
  }

  // Test 6: stop 减少引用计数
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    ps.start();
    ps.stop();
    assert('stop-refCount=1', ps.getRefCount() === 1);
    ps.forceStop();
  }

  // Test 7: stop 不会低于 0
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.stop();
    ps.stop();
    assert('stop-不低于0', ps.getRefCount() === 0);
  }

  // Test 8: start 后激活
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    assert('start-激活', ps.isActive());
    ps.forceStop();
  }

  // Test 9: start/stop 平衡后非激活
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    ps.stop();
    assert('平衡-非激活', !ps.isActive());
  }

  // Test 10: forceStop 重置所有
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    ps.start();
    ps.start();
    ps.forceStop();
    assert('forceStop-refCount=0', ps.getRefCount() === 0);
    assert('forceStop-非激活', !ps.isActive());
  }

  // Test 11: getCaffeinateArgs 返回正确参数
  {
    const ps = new PreventSleep();
    const args = ps.getCaffeinateArgs();
    assert('args-包含-i', args.includes('-i'));
    assert('args-包含-t', args.includes('-t'));
    assert('args-有超时值', args.some(a => /^\d+$/.test(a)));
  }

  // Test 12: 自定义超时
  {
    const ps = new PreventSleep({ timeoutSeconds: 600 });
    const args = ps.getCaffeinateArgs();
    assert('自定义超时-600', args.includes('600'));
  }

  // Test 13: 默认超时 300 秒
  {
    const ps = new PreventSleep();
    const args = ps.getCaffeinateArgs();
    assert('默认超时-300', args.includes('300'));
  }

  // Test 14: dryRun 模式不 spawn 进程
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    assert('dryRun-无进程', ps.getProcessPid() === null);
    ps.forceStop();
  }

  // Test 15: dryRun 模式引用计数仍可用
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    assert('dryRun-isActive', ps.isActive());
    ps.forceStop();
  }

  // Test 16: 事件记录
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    ps.stop();
    const events = ps.getEvents();
    assert('事件-有start', events.some(e => e.type === 'start'));
    assert('事件-有stop', events.some(e => e.type === 'stop'));
  }

  // Test 17: forceStop 事件
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    ps.forceStop();
    const events = ps.getEvents();
    assert('事件-有forceStop', events.some(e => e.type === 'force_stop'));
  }

  // Test 18: 重复 stop 只记录有效的
  {
    const ps = new PreventSleep({ dryRun: true });
    ps.start();
    ps.stop();
    ps.stop(); // 无效
    const stopEvents = ps.getEvents().filter(e => e.type === 'stop');
    assert('重复stop-只有1个有效', stopEvents.length === 1);
  }

  // Test 19: 真正的 caffeinate（仅 macOS）
  if (process.platform === 'darwin') {
    const ps = new PreventSleep();
    ps.start();
    const pid = ps.getProcessPid();
    assert('真实-有进程', pid !== null && pid > 0);
    ps.forceStop();
    await new Promise(r => setTimeout(r, 100));
    assert('真实-停止后无进程', ps.getProcessPid() === null);
  } else {
    assert('非macOS-跳过真实测试', true);
    assert('非macOS-跳过停止测试', true);
  }
}

runAsyncTests().then(() => {
  console.log(`\nprevent_sleep tests: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
});
