import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SessionJsonlWriter, type SessionRecord } from './session_jsonl_writer';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

describe('SessionJsonlWriter', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'session-jsonl-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('writes a session record as a JSON line', () => {
    const filePath = path.join(tmpDir, 'session.jsonl');
    const writer = new SessionJsonlWriter(filePath);
    const record: SessionRecord = { type: 'message', role: 'user', content: 'hello', timestamp: 1000 };
    writer.write(record);
    const lines = fs.readFileSync(filePath, 'utf-8').trim().split('\n');
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0])).toMatchObject({ type: 'message', role: 'user', content: 'hello' });
  });

  it('appends multiple records as separate lines', () => {
    const filePath = path.join(tmpDir, 'session.jsonl');
    const writer = new SessionJsonlWriter(filePath);
    writer.write({ type: 'message', role: 'user', content: 'hi', timestamp: 1 });
    writer.write({ type: 'message', role: 'assistant', content: 'hello', timestamp: 2 });
    const lines = fs.readFileSync(filePath, 'utf-8').trim().split('\n');
    expect(lines).toHaveLength(2);
    expect(JSON.parse(lines[1]).role).toBe('assistant');
  });

  it('creates parent directories if they do not exist', () => {
    const filePath = path.join(tmpDir, 'deep', 'nested', 'session.jsonl');
    const writer = new SessionJsonlWriter(filePath);
    writer.write({ type: 'init', timestamp: 1 });
    expect(fs.existsSync(filePath)).toBe(true);
  });

  it('reads all records back from file', () => {
    const filePath = path.join(tmpDir, 'session.jsonl');
    const writer = new SessionJsonlWriter(filePath);
    writer.write({ type: 'message', role: 'user', content: 'a', timestamp: 1 });
    writer.write({ type: 'message', role: 'assistant', content: 'b', timestamp: 2 });
    const records = writer.readAll();
    expect(records).toHaveLength(2);
    expect(records[0].role).toBe('user');
    expect(records[1].role).toBe('assistant');
  });

  it('returns empty array when reading non-existent file', () => {
    const filePath = path.join(tmpDir, 'missing.jsonl');
    const writer = new SessionJsonlWriter(filePath);
    expect(writer.readAll()).toEqual([]);
  });

  it('tracks lineCount after writes', () => {
    const filePath = path.join(tmpDir, 'session.jsonl');
    const writer = new SessionJsonlWriter(filePath);
    expect(writer.lineCount).toBe(0);
    writer.write({ type: 'init', timestamp: 1 });
    writer.write({ type: 'init', timestamp: 2 });
    expect(writer.lineCount).toBe(2);
  });

  it('skips blank or malformed lines when reading', () => {
    const filePath = path.join(tmpDir, 'session.jsonl');
    fs.writeFileSync(filePath, '{"type":"ok"}\nnot-json\n\n{"type":"ok2"}\n');
    const writer = new SessionJsonlWriter(filePath);
    const records = writer.readAll();
    expect(records).toHaveLength(2);
  });
});
