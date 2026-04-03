import { describe, it } from 'node:test';
import * as assert from 'node:assert';
import { SessionPersistence } from './session_persistence.js';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('SessionPersistence', () => {
  const testDir = path.join(os.tmpdir(), 'tsclaude-test-sessions');

  it('should create session file', async () => {
    const persistence = new SessionPersistence(testDir);
    const sessionId = await persistence.createSession();

    assert.ok(sessionId);
    assert.ok(sessionId.length > 0);

    const sessionPath = path.join(testDir, `${sessionId}.jsonl`);
    assert.ok(fs.existsSync(sessionPath));

    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('should append messages to session', async () => {
    const persistence = new SessionPersistence(testDir);
    const sessionId = await persistence.createSession();

    await persistence.appendMessage(sessionId, { role: 'user', content: 'Hello' });
    await persistence.appendMessage(sessionId, { role: 'assistant', content: 'Hi' });

    const messages = await persistence.loadSession(sessionId);
    assert.strictEqual(messages.length, 2);
    assert.strictEqual(messages[0].role, 'user');
    assert.strictEqual(messages[1].role, 'assistant');

    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('should load existing session', async () => {
    const persistence = new SessionPersistence(testDir);
    const sessionId = await persistence.createSession();

    await persistence.appendMessage(sessionId, { role: 'user', content: 'Test' });

    const messages = await persistence.loadSession(sessionId);
    assert.strictEqual(messages.length, 1);
    assert.strictEqual(messages[0].content, 'Test');

    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('should list all sessions', async () => {
    const persistence = new SessionPersistence(testDir);

    const id1 = await persistence.createSession();
    const id2 = await persistence.createSession();

    const sessions = await persistence.listSessions();
    assert.ok(sessions.includes(id1));
    assert.ok(sessions.includes(id2));

    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('should delete session', async () => {
    const persistence = new SessionPersistence(testDir);
    const sessionId = await persistence.createSession();

    await persistence.deleteSession(sessionId);

    const sessions = await persistence.listSessions();
    assert.ok(!sessions.includes(sessionId));

    fs.rmSync(testDir, { recursive: true, force: true });
  });
});
