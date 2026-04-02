/**
 * 测试 Mailbox 消息邮箱
 *
 * 对应 Claude Code 的 src/utils/mailbox.ts
 * 基于 Signal 的异步消息队列，支持 send/poll/receive
 *
 * 运行方式：npx tsx tests/test_mailbox.ts
 */

// ── 测试辅助 ─────────────────────────────────────────────────
let passed = 0;
let failed = 0;
function assert(cond: boolean, msg: string) {
  if (cond) { passed++; }
  else { failed++; console.error(`  FAIL: ${msg}`); }
}

// ── 导入模块 ────────────────────────────────────────────────
async function runTests() {
  const { Mailbox } = await import('../src/infra/mailbox.js');
  type Message = import('../src/infra/mailbox.js').Message;

  function makeMsg(id: string, source: 'user' | 'teammate' | 'system' = 'user', content = 'hello'): Message {
    return { id, source, content, timestamp: new Date().toISOString() };
  }

  // Test 1: 基本 send 和 length
  console.log('Test 1: send 和 length');
  {
    const mb = new Mailbox();
    assert(mb.length === 0, '初始为空');
    mb.send(makeMsg('1'));
    assert(mb.length === 1, 'send 后 length=1');
    mb.send(makeMsg('2'));
    assert(mb.length === 2, 'send 两次后 length=2');
  }

  // Test 2: poll 无过滤
  console.log('Test 2: poll 无过滤');
  {
    const mb = new Mailbox();
    mb.send(makeMsg('1', 'user', 'first'));
    mb.send(makeMsg('2', 'teammate', 'second'));
    const msg = mb.poll();
    assert(msg !== undefined && msg.id === '1', 'poll 返回第一条');
    assert(mb.length === 1, 'poll 后 length=1');
  }

  // Test 3: poll 带过滤
  console.log('Test 3: poll 带过滤');
  {
    const mb = new Mailbox();
    mb.send(makeMsg('1', 'user', 'first'));
    mb.send(makeMsg('2', 'teammate', 'second'));
    const msg = mb.poll(m => m.source === 'teammate');
    assert(msg !== undefined && msg.id === '2', 'poll 按条件找到 teammate');
    assert(mb.length === 1, '剩余 1 条');
    const remaining = mb.poll();
    assert(remaining !== undefined && remaining.id === '1', '剩余的是 user 消息');
  }

  // Test 4: poll 空队列
  console.log('Test 4: poll 空队列');
  {
    const mb = new Mailbox();
    assert(mb.poll() === undefined, '空队列返回 undefined');
  }

  // Test 5: poll 无匹配
  console.log('Test 5: poll 无匹配');
  {
    const mb = new Mailbox();
    mb.send(makeMsg('1', 'user'));
    assert(mb.poll(m => m.source === 'system') === undefined, '无匹配返回 undefined');
    assert(mb.length === 1, '队列不变');
  }

  // Test 6: receive 立即返回（队列中已有消息）
  console.log('Test 6: receive 立即返回');
  {
    const mb = new Mailbox();
    mb.send(makeMsg('1', 'user', 'immediate'));
    const msg = await mb.receive();
    assert(msg.id === '1', 'receive 立即返回已有消息');
    assert(mb.length === 0, 'receive 后队列为空');
  }

  // Test 7: receive 带过滤立即返回
  console.log('Test 7: receive 带过滤立即返回');
  {
    const mb = new Mailbox();
    mb.send(makeMsg('1', 'user'));
    mb.send(makeMsg('2', 'teammate'));
    const msg = await mb.receive(m => m.source === 'teammate');
    assert(msg.id === '2', 'receive 过滤后找到 teammate');
    assert(mb.length === 1, '剩余 1 条');
  }

  // Test 8: receive 异步等待
  console.log('Test 8: receive 异步等待');
  {
    const mb = new Mailbox();
    let resolved = false;
    const promise = mb.receive().then(msg => {
      resolved = true;
      return msg;
    });
    // 尚未 send，不应该 resolve
    await new Promise(r => setTimeout(r, 10));
    assert(!resolved, 'receive 在 send 前不会 resolve');
    mb.send(makeMsg('delayed', 'system', 'async'));
    const msg = await promise;
    assert(resolved, 'send 后 resolve');
    assert(msg.id === 'delayed', '收到正确的消息');
    assert(mb.length === 0, '消息被 waiter 直接消费');
  }

  // Test 9: receive 异步等待带过滤
  console.log('Test 9: receive 异步等待带过滤');
  {
    const mb = new Mailbox();
    const promise = mb.receive(m => m.source === 'teammate');
    // send 一条不匹配的
    mb.send(makeMsg('1', 'user'));
    await new Promise(r => setTimeout(r, 10));
    assert(mb.length === 1, '不匹配的消息留在队列');
    // send 一条匹配的
    mb.send(makeMsg('2', 'teammate'));
    const msg = await promise;
    assert(msg.id === '2', '只有匹配的消息触发 resolve');
    assert(mb.length === 1, '不匹配的消息仍在队列');
  }

  // Test 10: revision 递增
  console.log('Test 10: revision 递增');
  {
    const mb = new Mailbox();
    const r0 = mb.revision;
    mb.send(makeMsg('1'));
    assert(mb.revision === r0 + 1, 'send 后 revision +1');
    mb.send(makeMsg('2'));
    assert(mb.revision === r0 + 2, '再 send 后 revision +2');
  }

  // Test 11: subscribe 通知
  console.log('Test 11: subscribe 通知');
  {
    const mb = new Mailbox();
    let notified = 0;
    const unsub = mb.subscribe(() => notified++);
    mb.send(makeMsg('1'));
    assert(notified === 1, 'send 触发 subscribe');
    mb.send(makeMsg('2'));
    assert(notified === 2, '再 send 再触发');
    unsub();
    mb.send(makeMsg('3'));
    assert(notified === 2, 'unsub 后不再触发');
  }

  // Test 12: send 直接交给 waiter（不入队列）
  console.log('Test 12: send 直接交给 waiter');
  {
    const mb = new Mailbox();
    const promise = mb.receive();
    mb.send(makeMsg('direct'));
    const msg = await promise;
    assert(msg.id === 'direct', 'waiter 直接收到');
    assert(mb.length === 0, '不入队列');
  }

  // Test 13: 多个 waiter 按顺序匹配
  console.log('Test 13: 多个 waiter');
  {
    const mb = new Mailbox();
    const p1 = mb.receive(m => m.source === 'user');
    const p2 = mb.receive(m => m.source === 'teammate');
    mb.send(makeMsg('t', 'teammate'));
    const msg2 = await p2;
    assert(msg2.id === 't', 'teammate waiter 先匹配');
    mb.send(makeMsg('u', 'user'));
    const msg1 = await p1;
    assert(msg1.id === 'u', 'user waiter 后匹配');
  }

  // Test 14: from 和 color 可选字段
  console.log('Test 14: 可选字段');
  {
    const mb = new Mailbox();
    const msg: Message = { id: 'x', source: 'teammate', content: 'hi', from: 'agent-1', color: 'blue', timestamp: '2024-01-01' };
    mb.send(msg);
    const received = mb.poll()!;
    assert(received.from === 'agent-1', 'from 字段保留');
    assert(received.color === 'blue', 'color 字段保留');
  }

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
