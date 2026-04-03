import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { SessionManager } from './session_manager.js';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

describe('SessionManager', () => {
  let tempDir: string;
  let manager: SessionManager;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'session-test-'));
    manager = new SessionManager(tempDir);
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('creates new session with unique ID', () => {
    const id1 = manager.createSession();
    const id2 = manager.createSession();
    expect(id1).not.toBe(id2);
    expect(id1.length).toBeGreaterThan(0);
  });

  it('returns current session ID', () => {
    const id = manager.createSession();
    expect(manager.getCurrentSessionId()).toBe(id);
  });

  it('switches to existing session', () => {
    const id1 = manager.createSession();
    const id2 = manager.createSession();
    manager.switchSession(id1);
    expect(manager.getCurrentSessionId()).toBe(id1);
  });

  it('lists all sessions', () => {
    manager.createSession();
    manager.createSession();
    const sessions = manager.listSessions();
    expect(sessions.length).toBe(2);
  });

  it('deletes session', () => {
    const id = manager.createSession();
    manager.deleteSession(id);
    expect(manager.listSessions()).not.toContain(id);
  });
});
