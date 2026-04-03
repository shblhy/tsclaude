import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { SessionStorage } from './session_storage.js';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

describe('SessionStorage', () => {
  let tempDir: string;
  let storage: SessionStorage;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'storage-test-'));
    storage = new SessionStorage(tempDir);
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('saves and loads messages', () => {
    const messages = [
      { role: 'user', content: 'hello' },
      { role: 'assistant', content: 'hi' },
    ];
    storage.saveMessages('session1', messages);
    const loaded = storage.loadMessages('session1');
    expect(loaded).toEqual(messages);
  });

  it('returns empty array for non-existent session', () => {
    const loaded = storage.loadMessages('nonexistent');
    expect(loaded).toEqual([]);
  });

  it('appends message to existing session', () => {
    storage.saveMessages('s1', [{ role: 'user', content: 'a' }]);
    storage.appendMessage('s1', { role: 'assistant', content: 'b' });
    const loaded = storage.loadMessages('s1');
    expect(loaded.length).toBe(2);
    expect(loaded[1].content).toBe('b');
  });

  it('clears session data', () => {
    storage.saveMessages('s1', [{ role: 'user', content: 'test' }]);
    storage.clearSession('s1');
    expect(storage.loadMessages('s1')).toEqual([]);
  });
});
