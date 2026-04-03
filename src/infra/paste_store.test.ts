import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { PasteStore } from './paste_store';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

describe('PasteStore', () => {
  let tempDir: string;
  let store: PasteStore;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'paste-store-'));
    store = new PasteStore(tempDir);
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('should hash content', () => {
    const hash1 = store.hash('test content');
    const hash2 = store.hash('test content');
    const hash3 = store.hash('different content');

    assert.strictEqual(hash1, hash2);
    assert.notStrictEqual(hash1, hash3);
    assert.strictEqual(hash1.length, 16);
  });

  it('should store and retrieve content', async () => {
    const content = 'Hello, World!';
    const hash = store.hash(content);

    await store.store(hash, content);
    const retrieved = await store.retrieve(hash);

    assert.strictEqual(retrieved, content);
  });

  it('should return null for non-existent hash', async () => {
    const retrieved = await store.retrieve('nonexistent');
    assert.strictEqual(retrieved, null);
  });

  it('should handle large content', async () => {
    const largeContent = 'x'.repeat(100000);
    const hash = store.hash(largeContent);

    await store.store(hash, largeContent);
    const retrieved = await store.retrieve(hash);

    assert.strictEqual(retrieved, largeContent);
  });

  it('should cleanup old files', async () => {
    const content1 = 'old content';
    const hash1 = store.hash(content1);
    await store.store(hash1, content1);

    const filePath = path.join(tempDir, 'paste-cache', `${hash1}.txt`);
    const oldTime = Date.now() - 10 * 24 * 60 * 60 * 1000; // 10 days ago
    fs.utimesSync(filePath, new Date(oldTime), new Date(oldTime));

    const cutoffDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days ago
    await store.cleanup(cutoffDate);

    const retrieved = await store.retrieve(hash1);
    assert.strictEqual(retrieved, null);
  });

  it('should not cleanup recent files', async () => {
    const content = 'recent content';
    const hash = store.hash(content);
    await store.store(hash, content);

    const cutoffDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await store.cleanup(cutoffDate);

    const retrieved = await store.retrieve(hash);
    assert.strictEqual(retrieved, content);
  });
});
