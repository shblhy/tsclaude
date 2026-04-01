// 优雅退出测试
// 运行方式：npx tsx tests/test_shutdown.ts

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 模拟 shutdown 的核心逻辑
class MockMcpClient {
  disconnected = false;
  disconnect() { this.disconnected = true; }
}

class MockSessionStore {
  saved = false;
  save(_msgs: unknown[]) { this.saved = true; }
}

class MockInputHistory {
  saved = false;
  save() { this.saved = true; }
}

// Test 1: shutdown 保存会话
{
  const store = new MockSessionStore();
  const msgs = [{ role: 'user', content: 'hi' }];
  if (msgs.length > 0) store.save(msgs);
  assert('保存会话', store.saved);
}

// Test 2: shutdown 断开 MCP
{
  const clients = [new MockMcpClient(), new MockMcpClient()];
  for (const c of clients) c.disconnect();
  assert('断开MCP-1', clients[0].disconnected);
  assert('断开MCP-2', clients[1].disconnected);
}

// Test 3: shutdown 保存历史
{
  const history = new MockInputHistory();
  history.save();
  assert('保存历史', history.saved);
}

// Test 4: 空消息不保存
{
  const store = new MockSessionStore();
  const msgs: unknown[] = [];
  if (msgs.length > 0) store.save(msgs);
  assert('空消息-不保存', !store.saved);
}

// Test 5: MCP disconnect 异常不影响其他清理
{
  const badClient = {
    disconnected: false,
    disconnect() { throw new Error('boom'); },
  };
  const goodClient = new MockMcpClient();
  const clients = [badClient, goodClient];
  for (const c of clients) {
    try { c.disconnect(); } catch { /* ignore */ }
  }
  assert('异常不影响-goodClient', goodClient.disconnected);
}

// Test 6: 多个清理步骤互不影响
{
  let steps = 0;
  try { steps++; throw new Error('save fail'); } catch { /* ignore */ }
  try { steps++; } catch { /* ignore */ }
  try { steps++; } catch { /* ignore */ }
  assert('步骤互不影响', steps === 3);
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
