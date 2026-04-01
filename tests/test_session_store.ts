// SessionStore 测试
// 运行方式：npx tsx tests/test_session_store.ts

import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { SessionStore } from '../src/services/session_store.js';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-session-test-'));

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
  const store = new SessionStore(tmpDir);
  assert('空加载-null', store.load() === null);
  assert('空信息-null', store.info() === null);
}

// Test 2: 保存和加载
{
  const store = new SessionStore(tmpDir);
  store.save(messages);
  const loaded = store.load();
  assert('保存加载-非空', loaded !== null);
  assert('保存加载-数量', loaded!.length === 2);
  assert('保存加载-内容', (loaded![0] as any).content === 'hello');
}

// Test 3: info 返回摘要
{
  const store = new SessionStore(tmpDir);
  const info = store.info();
  assert('info-非空', info !== null);
  assert('info-数量', info!.messageCount === 2);
  assert('info-时间戳', info!.timestamp.length > 0);
}

// Test 4: 空消息不保存
{
  const dir2 = mkdtempSync(join(tmpdir(), 'tsclaude-session-test2-'));
  const store = new SessionStore(dir2);
  store.save([]);
  assert('空消息-不保存', store.load() === null);
  rmSync(dir2, { recursive: true, force: true });
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
