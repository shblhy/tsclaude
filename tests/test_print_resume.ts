/**
 * 测试 --print 模式的 --continue/--resume 会话恢复功能
 *
 * 对应 Claude Code 的 headless session resume：
 * `claude -p "follow up question" --continue` 恢复最近会话
 * `claude -p "follow up question" --resume <session-id>` 恢复指定会话
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';
import { describe, it, beforeEach, afterEach } from 'node:test';

// ── 辅助函数 ─────────────────────────────────────────────────────

function createTempDir(): string {
  const dir = path.join(os.tmpdir(), `tsclaude-test-${crypto.randomUUID().slice(0, 8)}`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function removeTempDir(dir: string): void {
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
}

/** 创建一个模拟的会话文件 */
function createSessionFile(dir: string, id: string, messages: Array<{ role: string; content: string }>, updatedAt?: string): void {
  const meta = {
    id,
    cwd: '/tmp',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: updatedAt || new Date().toISOString(),
    messageCount: messages.length,
    firstUserMessage: messages.find(m => m.role === 'user')?.content?.slice(0, 80) || '',
  };
  const lines = [JSON.stringify(meta)];
  for (const msg of messages) {
    lines.push(JSON.stringify(msg));
  }
  fs.writeFileSync(path.join(dir, `${id}.jsonl`), lines.join('\n') + '\n', 'utf-8');
}

// ── 测试 ─────────────────────────────────────────────────────────

describe('SessionStore - loadLatest 用于 --print --continue', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    removeTempDir(tempDir);
  });

  it('应加载最近的会话', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');

    // 创建两个会话，第二个更新时间更新
    createSessionFile(tempDir, 'old-sess', [
      { role: 'user', content: 'old question' },
      { role: 'assistant', content: 'old answer' },
    ], '2026-01-01T00:00:00Z');

    createSessionFile(tempDir, 'new-sess', [
      { role: 'user', content: 'new question' },
      { role: 'assistant', content: 'new answer' },
    ], '2026-04-01T00:00:00Z');

    const store = new SessionStore('/tmp', undefined, tempDir);
    const result = store.loadLatest();

    assert.ok(result, '应找到最近会话');
    assert.strictEqual(result!.meta.id, 'new-sess');
    assert.strictEqual(result!.messages.length, 2);
    assert.strictEqual(result!.messages[0].role, 'user');
  });

  it('空目录应返回 null', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');
    const store = new SessionStore('/tmp', undefined, tempDir);
    const result = store.loadLatest();
    assert.strictEqual(result, null);
  });

  it('应按 ID 加载指定会话', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');

    createSessionFile(tempDir, 'target-sess', [
      { role: 'user', content: 'specific question' },
      { role: 'assistant', content: 'specific answer' },
    ]);

    const store = new SessionStore('/tmp', undefined, tempDir);
    const messages = store.loadById('target-sess');

    assert.ok(messages, '应找到指定会话');
    assert.strictEqual(messages!.length, 2);
  });

  it('不存在的 ID 应返回 null', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');
    const store = new SessionStore('/tmp', undefined, tempDir);
    const messages = store.loadById('nonexistent');
    assert.strictEqual(messages, null);
  });
});

describe('--print --continue 集成逻辑', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    removeTempDir(tempDir);
  });

  it('恢复会话后 QueryEngine 应包含历史消息', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');
    const { QueryEngine } = await import('../src/services/query_engine.js');

    // 创建一个有历史消息的会话
    createSessionFile(tempDir, 'resume-sess', [
      { role: 'user', content: 'What is TypeScript?' },
      { role: 'assistant', content: 'TypeScript is a typed superset of JavaScript.' },
    ]);

    const store = new SessionStore('/tmp', undefined, tempDir);
    const result = store.loadLatest();
    assert.ok(result);

    // 模拟 --print --continue 的流程：
    // 1. 加载历史消息到 QueryEngine
    // 这里只验证 restoreMessages + getMessages 的完整性
    const config = {
      model: 'claude-sonnet-4-6',
      cwd: '/tmp',
      maxTurns: 5,
      permissionMode: 'default' as const,
      noTools: false,
      mcpServers: {},
      autoCompactThreshold: 80000,
      verbose: false,
      hooks: {},
    };

    const engine = new QueryEngine(config, 'test-key');
    engine.restoreMessages(result!.messages);

    const msgs = engine.getMessages();
    assert.strictEqual(msgs.length, 2);
    assert.strictEqual(msgs[0].role, 'user');
    assert.strictEqual(msgs[0].content, 'What is TypeScript?');
    assert.strictEqual(msgs[1].role, 'assistant');
  });

  it('恢复后保存应更新会话文件', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');

    createSessionFile(tempDir, 'save-sess', [
      { role: 'user', content: 'hello' },
      { role: 'assistant', content: 'hi' },
    ]);

    const store = new SessionStore('/tmp', undefined, tempDir);
    const result = store.loadLatest();
    assert.ok(result);

    // 模拟添加新对话后保存
    const updatedMessages = [
      ...result!.messages,
      { role: 'user' as const, content: 'follow up' },
      { role: 'assistant' as const, content: 'follow up answer' },
    ];
    store.save(updatedMessages);

    // 重新加载验证
    const reloaded = store.loadById(result!.meta.id);
    assert.ok(reloaded);
    assert.strictEqual(reloaded!.length, 4);
  });
});

describe('--resume <session-id> 指定会话恢复', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    removeTempDir(tempDir);
  });

  it('应能通过 ID 恢复指定会话', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');

    createSessionFile(tempDir, 'sess-abc', [
      { role: 'user', content: 'first conversation' },
      { role: 'assistant', content: 'first response' },
    ]);
    createSessionFile(tempDir, 'sess-xyz', [
      { role: 'user', content: 'second conversation' },
      { role: 'assistant', content: 'second response' },
    ]);

    const store = new SessionStore('/tmp', undefined, tempDir);

    // switchTo 切换到指定会话
    const ok = store.switchTo('sess-abc');
    assert.ok(ok);
    assert.strictEqual(store.id, 'sess-abc');

    const messages = store.load();
    assert.ok(messages);
    assert.strictEqual(messages![0].content, 'first conversation');
  });

  it('无效 ID 应返回 false', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');
    const store = new SessionStore('/tmp', undefined, tempDir);

    const ok = store.switchTo('nonexistent-id');
    assert.strictEqual(ok, false);
  });
});

describe('会话文件格式验证', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    removeTempDir(tempDir);
  });

  it('应正确解析 JSONL 格式', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');

    // 手动写一个 JSONL 文件
    const meta = JSON.stringify({ id: 'manual', cwd: '/tmp', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z', messageCount: 2, firstUserMessage: 'test' });
    const msg1 = JSON.stringify({ role: 'user', content: 'test question' });
    const msg2 = JSON.stringify({ role: 'assistant', content: 'test answer' });
    fs.writeFileSync(path.join(tempDir, 'manual.jsonl'), `${meta}\n${msg1}\n${msg2}\n`);

    const store = new SessionStore('/tmp', undefined, tempDir);
    const messages = store.loadById('manual');

    assert.ok(messages);
    assert.strictEqual(messages!.length, 2);
    assert.strictEqual(messages![0].role, 'user');
    assert.strictEqual((messages![0] as any).content, 'test question');
  });

  it('损坏的文件不应导致崩溃', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');

    fs.writeFileSync(path.join(tempDir, 'corrupt.jsonl'), 'not valid json\n');

    const store = new SessionStore('/tmp', undefined, tempDir);
    const messages = store.loadById('corrupt');
    assert.strictEqual(messages, null);
  });

  it('只有元数据行的文件应返回 null', async () => {
    const { SessionStore } = await import('../src/services/session_store.js');

    const meta = JSON.stringify({ id: 'empty', cwd: '/tmp', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z', messageCount: 0, firstUserMessage: '' });
    fs.writeFileSync(path.join(tempDir, 'empty.jsonl'), `${meta}\n`);

    const store = new SessionStore('/tmp', undefined, tempDir);
    const messages = store.loadById('empty');
    assert.strictEqual(messages, null);
  });
});
