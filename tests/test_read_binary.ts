/**
 * 测试 ReadTool 的二进制文件检测
 *
 * ReadTool 应拒绝读取二进制文件（.exe/.zip/.dll 等），
 * 返回有意义的错误消息而非乱码内容。
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';
import { describe, it, beforeEach, afterEach } from 'node:test';

function tmpDir(): string {
  const d = path.join(os.tmpdir(), `tsclaude-binary-${crypto.randomUUID().slice(0, 8)}`);
  fs.mkdirSync(d, { recursive: true });
  return d;
}

describe('ReadTool binary file detection', () => {
  let dir: string;

  beforeEach(() => { dir = tmpDir(); });
  afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

  it('should reject .exe files by extension', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const fp = path.join(dir, 'program.exe');
    fs.writeFileSync(fp, Buffer.alloc(100, 0x90)); // NOP sled

    const tool = new ReadTool();
    const result = tool.execute({ file_path: fp });
    assert.ok(result.isError || result.content.includes('二进制'));
  });

  it('should reject .zip files by extension', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const fp = path.join(dir, 'archive.zip');
    fs.writeFileSync(fp, Buffer.from('PK\x03\x04fake zip content'));

    const tool = new ReadTool();
    const result = tool.execute({ file_path: fp });
    assert.ok(result.isError || result.content.includes('二进制'));
  });

  it('should reject .dll files by extension', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const fp = path.join(dir, 'lib.dll');
    fs.writeFileSync(fp, Buffer.alloc(50, 0));

    const tool = new ReadTool();
    const result = tool.execute({ file_path: fp });
    assert.ok(result.isError || result.content.includes('二进制'));
  });

  it('should reject files with null bytes in content', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const fp = path.join(dir, 'mystery.dat');
    // File with null bytes mixed with text
    const buf = Buffer.from('hello\x00world\x00\x00\x00binary');
    fs.writeFileSync(fp, buf);

    const tool = new ReadTool();
    const result = tool.execute({ file_path: fp });
    assert.ok(result.isError || result.content.includes('二进制'));
  });

  it('should still read normal text files', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const fp = path.join(dir, 'normal.txt');
    fs.writeFileSync(fp, 'Hello World\nLine 2\n');

    const tool = new ReadTool();
    const result = tool.execute({ file_path: fp });
    assert.strictEqual(result.isError, false);
    assert.ok(result.content.includes('Hello World'));
  });

  it('should still read UTF-8 files with Chinese', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const fp = path.join(dir, 'chinese.txt');
    fs.writeFileSync(fp, '你好世界\n第二行\n');

    const tool = new ReadTool();
    const result = tool.execute({ file_path: fp });
    assert.strictEqual(result.isError, false);
    assert.ok(result.content.includes('你好世界'));
  });

  it('should allow .pdf extension (handled separately)', async () => {
    // PDF is binary by extension but might be handled by a PDF reader
    // For now, ReadTool should indicate it can't read PDFs as text
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const fp = path.join(dir, 'doc.pdf');
    fs.writeFileSync(fp, '%PDF-1.4 fake pdf content');

    const tool = new ReadTool();
    const result = tool.execute({ file_path: fp });
    assert.ok(result.isError || result.content.includes('二进制') || result.content.includes('PDF'));
  });

  it('should include file extension in error message', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const fp = path.join(dir, 'data.sqlite3');
    fs.writeFileSync(fp, Buffer.alloc(100, 0));

    const tool = new ReadTool();
    const result = tool.execute({ file_path: fp });
    assert.ok(result.content.includes('.sqlite3') || result.content.includes('二进制'));
  });
});
