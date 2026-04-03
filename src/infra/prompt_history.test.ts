import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { PromptHistory } from './prompt_history';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

describe('PromptHistory', () => {
  let tempDir: string;
  let history: PromptHistory;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-history-'));
    history = new PromptHistory(tempDir);
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('should add entry to history', async () => {
    await history.add('test command', 'session1', 'project1');
    const entries = await history.getRecent(10);

    assert.strictEqual(entries.length, 1);
    assert.strictEqual(entries[0]?.display, 'test command');
    assert.strictEqual(entries[0]?.sessionId, 'session1');
  });

  it('should persist to JSONL file', async () => {
    await history.add('cmd1', 'session1', 'project1');
    await history.flush();

    const historyPath = path.join(tempDir, 'history.jsonl');
    assert.strictEqual(fs.existsSync(historyPath), true);

    const content = fs.readFileSync(historyPath, 'utf-8');
    const lines = content.trim().split('\n');
    assert.strictEqual(lines.length, 1);

    const entry = JSON.parse(lines[0]!);
    assert.strictEqual(entry.display, 'cmd1');
  });

  it('should retrieve recent entries', async () => {
    await history.add('cmd1', 'session1', 'project1');
    await new Promise(r => setTimeout(r, 5));
    await history.add('cmd2', 'session1', 'project1');
    await new Promise(r => setTimeout(r, 5));
    await history.add('cmd3', 'session1', 'project1');

    const entries = await history.getRecent(2);
    assert.strictEqual(entries.length, 2);
    assert.strictEqual(entries[0]?.display, 'cmd3');
    assert.strictEqual(entries[1]?.display, 'cmd2');
  });

  it('should deduplicate by display text', async () => {
    await history.add('duplicate', 'session1', 'project1');
    await history.add('other', 'session1', 'project1');
    await history.add('duplicate', 'session1', 'project1');

    const entries = await history.getRecent(10);
    assert.strictEqual(entries.length, 2);
    assert.strictEqual(entries[0]?.display, 'duplicate');
    assert.strictEqual(entries[1]?.display, 'other');
  });

  it('should limit history size', async () => {
    const limitedHistory = new PromptHistory(tempDir, { maxEntries: 3 });

    await limitedHistory.add('cmd1', 'session1', 'project1');
    await limitedHistory.add('cmd2', 'session1', 'project1');
    await limitedHistory.add('cmd3', 'session1', 'project1');
    await limitedHistory.add('cmd4', 'session1', 'project1');

    const entries = await limitedHistory.getRecent(10);
    assert.ok(entries.length <= 3);
  });
});
