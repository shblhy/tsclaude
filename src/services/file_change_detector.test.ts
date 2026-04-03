/**
 * FileChangeDetector TDD 测试
 * 文件变更检测：markAccessed/hasChanged/getChangedFiles/untrack/clear
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FileChangeDetector } from './file_change_detector.js';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

function makeTempFile(content = 'hello'): string {
  const tmp = path.join(os.tmpdir(), `fcd-test-${Date.now()}-${Math.random().toString(36).slice(2)}.txt`);
  fs.writeFileSync(tmp, content);
  return tmp;
}

describe('FileChangeDetector', () => {
  it('hasChanged returns false for untracked file', () => {
    const det = new FileChangeDetector();
    assert.equal(det.hasChanged('/nonexistent/file.txt'), false);
  });

  it('hasChanged returns false immediately after markAccessed', () => {
    const det = new FileChangeDetector();
    const tmp = makeTempFile();
    try {
      det.markAccessed(tmp);
      assert.equal(det.hasChanged(tmp), false);
    } finally {
      fs.unlinkSync(tmp);
    }
  });

  it('hasChanged returns true after file content changes mtime', (_, done) => {
    const det = new FileChangeDetector();
    const tmp = makeTempFile('original');
    det.markAccessed(tmp);
    // Simulate mtime change via re-write after 10ms
    setTimeout(() => {
      fs.writeFileSync(tmp, 'modified');
      // Touch mtime explicitly by setting it 1 sec in the future
      const now = new Date(Date.now() + 1000);
      fs.utimesSync(tmp, now, now);
      assert.equal(det.hasChanged(tmp), true);
      fs.unlinkSync(tmp);
      done();
    }, 20);
  });

  it('hasChanged returns true when file is deleted', () => {
    const det = new FileChangeDetector();
    const tmp = makeTempFile();
    det.markAccessed(tmp);
    fs.unlinkSync(tmp);
    assert.equal(det.hasChanged(tmp), true);
  });

  it('isTracked returns true after markAccessed', () => {
    const det = new FileChangeDetector();
    const tmp = makeTempFile();
    try {
      det.markAccessed(tmp);
      assert.equal(det.isTracked(tmp), true);
    } finally {
      fs.unlinkSync(tmp);
    }
  });

  it('isTracked returns false for unknown file', () => {
    const det = new FileChangeDetector();
    assert.equal(det.isTracked('/no/such/file'), false);
  });

  it('trackedCount reflects current tracking count', () => {
    const det = new FileChangeDetector();
    const t1 = makeTempFile();
    const t2 = makeTempFile();
    try {
      det.markAccessed(t1);
      det.markAccessed(t2);
      assert.equal(det.trackedCount(), 2);
    } finally {
      fs.unlinkSync(t1);
      fs.unlinkSync(t2);
    }
  });

  it('trackedFiles returns all tracked paths', () => {
    const det = new FileChangeDetector();
    const tmp = makeTempFile();
    try {
      det.markAccessed(tmp);
      assert.ok(det.trackedFiles().includes(tmp));
    } finally {
      fs.unlinkSync(tmp);
    }
  });

  it('untrack removes file from tracking', () => {
    const det = new FileChangeDetector();
    const tmp = makeTempFile();
    try {
      det.markAccessed(tmp);
      det.untrack(tmp);
      assert.equal(det.isTracked(tmp), false);
      assert.equal(det.trackedCount(), 0);
    } finally {
      fs.unlinkSync(tmp);
    }
  });

  it('clear removes all tracked files', () => {
    const det = new FileChangeDetector();
    const t1 = makeTempFile();
    const t2 = makeTempFile();
    try {
      det.markAccessed(t1);
      det.markAccessed(t2);
      det.clear();
      assert.equal(det.trackedCount(), 0);
      assert.deepEqual(det.trackedFiles(), []);
    } finally {
      fs.unlinkSync(t1);
      fs.unlinkSync(t2);
    }
  });

  it('getChangedFiles returns files that changed', (_, done) => {
    const det = new FileChangeDetector();
    const t1 = makeTempFile('a');
    const t2 = makeTempFile('b');
    det.markAccessed(t1);
    det.markAccessed(t2);
    setTimeout(() => {
      // Modify t1 mtime
      const future = new Date(Date.now() + 2000);
      fs.utimesSync(t1, future, future);
      const changed = det.getChangedFiles();
      assert.ok(changed.includes(t1));
      assert.ok(!changed.includes(t2));
      fs.unlinkSync(t1);
      fs.unlinkSync(t2);
      done();
    }, 20);
  });
});
