/**
 * 测试 ReadTool 的图片读取功能
 *
 * 对应 Claude Code 的 Read 工具读取图片文件的能力
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';
import { describe, it, beforeEach, afterEach } from 'node:test';

function tmpDir(): string {
  const d = path.join(os.tmpdir(), `tsclaude-readimg-${crypto.randomUUID().slice(0, 8)}`);
  fs.mkdirSync(d, { recursive: true });
  return d;
}

// ── 图片扩展名检测 ──────────────────────────────────────────────

describe('isImageFile', () => {
  it('should detect PNG files', async () => {
    const { isImageFile } = await import('../src/tools/read_tool.js');
    assert.strictEqual(isImageFile('screenshot.png'), true);
    assert.strictEqual(isImageFile('PHOTO.PNG'), true);
  });

  it('should detect JPG/JPEG files', async () => {
    const { isImageFile } = await import('../src/tools/read_tool.js');
    assert.strictEqual(isImageFile('photo.jpg'), true);
    assert.strictEqual(isImageFile('photo.jpeg'), true);
  });

  it('should detect GIF and WebP files', async () => {
    const { isImageFile } = await import('../src/tools/read_tool.js');
    assert.strictEqual(isImageFile('animation.gif'), true);
    assert.strictEqual(isImageFile('modern.webp'), true);
  });

  it('should not detect non-image files', async () => {
    const { isImageFile } = await import('../src/tools/read_tool.js');
    assert.strictEqual(isImageFile('code.ts'), false);
    assert.strictEqual(isImageFile('data.json'), false);
    assert.strictEqual(isImageFile('readme.md'), false);
  });

  it('should handle paths with directories', async () => {
    const { isImageFile } = await import('../src/tools/read_tool.js');
    assert.strictEqual(isImageFile('/tmp/screenshots/test.png'), true);
    assert.strictEqual(isImageFile('src/assets/logo.svg'), false);
  });
});

// ── 图片读取 base64 ─────────────────────────────────────────────

describe('ReadTool image reading', () => {
  let dir: string;

  beforeEach(() => {
    dir = tmpDir();
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('should read PNG file and return base64', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    // Create a minimal 1x1 PNG (smallest valid PNG)
    const pngData = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    const pngPath = path.join(dir, 'test.png');
    fs.writeFileSync(pngPath, pngData);

    const tool = new ReadTool();
    const result = tool.execute({ file_path: pngPath });
    assert.strictEqual(result.isError, false);
    // Should contain base64 data
    assert.ok(result.content.includes('base64'));
    // Should mention image type
    assert.ok(result.content.includes('png') || result.content.includes('image'));
  });

  it('should read JPEG file', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    // Minimal JPEG (just the header bytes + end marker)
    const jpgData = Buffer.from([
      0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01,
      0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xFF, 0xD9,
    ]);
    const jpgPath = path.join(dir, 'test.jpg');
    fs.writeFileSync(jpgPath, jpgData);

    const tool = new ReadTool();
    const result = tool.execute({ file_path: jpgPath });
    assert.strictEqual(result.isError, false);
    assert.ok(result.content.includes('base64'));
  });

  it('should include file size in image result', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const pngData = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    const pngPath = path.join(dir, 'sized.png');
    fs.writeFileSync(pngPath, pngData);

    const tool = new ReadTool();
    const result = tool.execute({ file_path: pngPath });
    // Should mention file size
    assert.ok(result.content.includes('字节') || result.content.includes('bytes') || result.content.includes('B'));
  });

  it('should reject oversized images', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    // Create a 20MB file (over typical limit)
    const bigPath = path.join(dir, 'big.png');
    const buf = Buffer.alloc(20 * 1024 * 1024, 0);
    // PNG header
    buf[0] = 0x89; buf[1] = 0x50; buf[2] = 0x4E; buf[3] = 0x47;
    fs.writeFileSync(bigPath, buf);

    const tool = new ReadTool();
    const result = tool.execute({ file_path: bigPath });
    // Should indicate the file is too large
    assert.ok(result.isError || result.content.includes('大') || result.content.includes('large') || result.content.includes('超'));
  });

  it('should still read text files normally', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const txtPath = path.join(dir, 'hello.txt');
    fs.writeFileSync(txtPath, 'Hello World\nLine 2\n');

    const tool = new ReadTool();
    const result = tool.execute({ file_path: txtPath });
    assert.strictEqual(result.isError, false);
    assert.ok(result.content.includes('Hello World'));
    // Should have line numbers
    assert.ok(result.content.includes('1\t'));
  });

  it('should return contentBlocks for images', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const pngData = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    const pngPath = path.join(dir, 'blocks.png');
    fs.writeFileSync(pngPath, pngData);

    const tool = new ReadTool();
    const result = tool.execute({ file_path: pngPath });
    // contentBlocks should be present for image results
    assert.ok((result as any).contentBlocks);
    assert.ok(Array.isArray((result as any).contentBlocks));
    const imgBlock = (result as any).contentBlocks.find((b: any) => b.type === 'image');
    assert.ok(imgBlock, 'should have an image content block');
    assert.strictEqual(imgBlock.source.type, 'base64');
  });
});

// ── getMediaType ─────────────────────────────────────────────────

describe('getMediaType', () => {
  it('should return correct media types', async () => {
    const { getMediaType } = await import('../src/tools/read_tool.js');
    assert.strictEqual(getMediaType('.png'), 'image/png');
    assert.strictEqual(getMediaType('.jpg'), 'image/jpeg');
    assert.strictEqual(getMediaType('.jpeg'), 'image/jpeg');
    assert.strictEqual(getMediaType('.gif'), 'image/gif');
    assert.strictEqual(getMediaType('.webp'), 'image/webp');
  });
});
