// SessionStore 测试（JSONL 多会话版）
// 运行方式：npx tsx tests/test_session_store.ts

import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { SessionStore } from '../src/services/session_store.js';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-session-test-'));
const sessDir = join(tmpDir, 'sessions');

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

const messages: MessageParam[] = [
  { role: 'user', content: 'hello' },
  { role: 'assistant', content: 'hi there' },
];

// Test 1: 空会话加载返回 null
{
  const store = new SessionStore(tmpDir, undefined, sessDir);
  assert('空加载-null', store.load() === null);
  assert('空信息-null', store.info() === null);
}

// Test 2: 保存和加载
{
  const store = new SessionStore(tmpDir, 'test-01', sessDir);
  store.save(messages);
  const loaded = store.load();
  assert('保存加载-非空', loaded !== null);
  assert('保存加载-数量', loaded!.length === 2);
  assert('保存加载-内容', (loaded![0] as any).content === 'hello');
}

// Test 3: info 返回 SessionMeta
{
  const store = new SessionStore(tmpDir, 'test-01', sessDir);
  const info = store.info();
  assert('info-非空', info !== null);
  assert('info-数量', info!.messageCount === 2);
  assert('info-id', info!.id === 'test-01');
  assert('info-firstUser', info!.firstUserMessage === 'hello');
}

// Test 4: 空消息不保存
{
  const store = new SessionStore(tmpDir, 'test-empty', sessDir);
  store.save([]);
  assert('空消息-不保存', store.load() === null);
}

// Test 5: listAll 列出多个会话
{
  const store2 = new SessionStore(tmpDir, 'test-02', sessDir);
  store2.save([{ role: 'user', content: 'second session' }, { role: 'assistant', content: 'ok' }]);
  const all = store2.listAll();
  assert('列表-至少2个', all.length >= 2);
  assert('列表-含test-01', all.some(s => s.id === 'test-01'));
  assert('列表-含test-02', all.some(s => s.id === 'test-02'));
}

// Test 6: loadLatest 恢复最近会话
{
  const store = new SessionStore(tmpDir, 'new-session', sessDir);
  const latest = store.loadLatest();
  assert('最近-非空', latest !== null);
  assert('最近-有消息', latest!.messages.length > 0);
}

// Test 7: loadById 跨会话加载
{
  const store = new SessionStore(tmpDir, 'any', sessDir);
  const msgs = store.loadById('test-01');
  assert('跨会话加载-非空', msgs !== null);
  assert('跨会话加载-内容', (msgs![0] as any).content === 'hello');
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
