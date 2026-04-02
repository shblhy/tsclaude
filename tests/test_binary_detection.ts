/**
 * 测试：二进制文件检测工具
 *
 * 对应 Claude Code 的 constants/files.ts
 *
 * 运行方式：npx tsx tests/test_binary_detection.ts
 */
import {
  BINARY_EXTENSIONS,
  hasBinaryExtension,
  isBinaryContent,
} from '../src/infra/binary_detection.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// BINARY_EXTENSIONS 集合基本属性
// ============================================================
{
  test('集合非空', BINARY_EXTENSIONS.size > 0);
  test('包含常见图片扩展名', BINARY_EXTENSIONS.has('.png'));
  test('包含 .jpg', BINARY_EXTENSIONS.has('.jpg'));
  test('包含 .gif', BINARY_EXTENSIONS.has('.gif'));
  test('包含 .webp', BINARY_EXTENSIONS.has('.webp'));
}

// ============================================================
// BINARY_EXTENSIONS 各类别覆盖
// ============================================================
{
  // 视频
  test('视频 .mp4', BINARY_EXTENSIONS.has('.mp4'));
  test('视频 .mov', BINARY_EXTENSIONS.has('.mov'));
  // 音频
  test('音频 .mp3', BINARY_EXTENSIONS.has('.mp3'));
  test('音频 .wav', BINARY_EXTENSIONS.has('.wav'));
  // 压缩包
  test('压缩 .zip', BINARY_EXTENSIONS.has('.zip'));
  test('压缩 .tar', BINARY_EXTENSIONS.has('.tar'));
  test('压缩 .gz', BINARY_EXTENSIONS.has('.gz'));
  // 可执行文件
  test('可执行 .exe', BINARY_EXTENSIONS.has('.exe'));
  test('可执行 .dll', BINARY_EXTENSIONS.has('.dll'));
  test('可执行 .so', BINARY_EXTENSIONS.has('.so'));
  // 文档
  test('文档 .pdf', BINARY_EXTENSIONS.has('.pdf'));
  test('文档 .docx', BINARY_EXTENSIONS.has('.docx'));
  // 字体
  test('字体 .ttf', BINARY_EXTENSIONS.has('.ttf'));
  test('字体 .woff2', BINARY_EXTENSIONS.has('.woff2'));
  // 字节码
  test('字节码 .pyc', BINARY_EXTENSIONS.has('.pyc'));
  test('字节码 .class', BINARY_EXTENSIONS.has('.class'));
  test('字节码 .wasm', BINARY_EXTENSIONS.has('.wasm'));
  // 数据库
  test('数据库 .sqlite', BINARY_EXTENSIONS.has('.sqlite'));
  test('数据库 .db', BINARY_EXTENSIONS.has('.db'));
}

// ============================================================
// BINARY_EXTENSIONS 不包含文本文件扩展名
// ============================================================
{
  test('不含 .ts', !BINARY_EXTENSIONS.has('.ts'));
  test('不含 .js', !BINARY_EXTENSIONS.has('.js'));
  test('不含 .py', !BINARY_EXTENSIONS.has('.py'));
  test('不含 .md', !BINARY_EXTENSIONS.has('.md'));
  test('不含 .json', !BINARY_EXTENSIONS.has('.json'));
  test('不含 .html', !BINARY_EXTENSIONS.has('.html'));
  test('不含 .css', !BINARY_EXTENSIONS.has('.css'));
  test('不含 .txt', !BINARY_EXTENSIONS.has('.txt'));
}

// ============================================================
// hasBinaryExtension 基本检测
// ============================================================
{
  test('检测 .png 文件', hasBinaryExtension('image.png') === true);
  test('检测 .jpg 文件', hasBinaryExtension('photo.jpg') === true);
  test('检测 .exe 文件', hasBinaryExtension('app.exe') === true);
  test('检测 .zip 文件', hasBinaryExtension('archive.zip') === true);
}

// ============================================================
// hasBinaryExtension 文本文件
// ============================================================
{
  test('文本 .ts', hasBinaryExtension('main.ts') === false);
  test('文本 .js', hasBinaryExtension('index.js') === false);
  test('文本 .py', hasBinaryExtension('script.py') === false);
  test('文本 .md', hasBinaryExtension('README.md') === false);
}

// ============================================================
// hasBinaryExtension 路径含目录
// ============================================================
{
  test('路径含目录', hasBinaryExtension('/path/to/image.png') === true);
  test('深层路径', hasBinaryExtension('src/assets/icon.ico') === true);
  test('深层文本路径', hasBinaryExtension('src/utils/helper.ts') === false);
}

// ============================================================
// hasBinaryExtension 大小写不敏感
// ============================================================
{
  test('大写扩展名 .PNG', hasBinaryExtension('image.PNG') === true);
  test('混合大小写 .Jpg', hasBinaryExtension('photo.Jpg') === true);
  test('大写 .EXE', hasBinaryExtension('app.EXE') === true);
}

// ============================================================
// hasBinaryExtension 边界情况
// ============================================================
{
  test('无扩展名', hasBinaryExtension('Makefile') === false);
  test('点开头文件', hasBinaryExtension('.gitignore') === false);
  test('多个点', hasBinaryExtension('file.backup.png') === true);
  test('多个点文本', hasBinaryExtension('file.test.ts') === false);
}

// ============================================================
// isBinaryContent 纯文本
// ============================================================
{
  const textBuf = Buffer.from('Hello, world!\nThis is plain text.\n', 'utf-8');
  test('纯文本非二进制', isBinaryContent(textBuf) === false);
}

// ============================================================
// isBinaryContent 含 null 字节
// ============================================================
{
  const binaryBuf = Buffer.from([0x48, 0x65, 0x6c, 0x00, 0x6f]); // "Hel\0o"
  test('含 null 字节是二进制', isBinaryContent(binaryBuf) === true);
}

// ============================================================
// isBinaryContent 空 buffer
// ============================================================
{
  const emptyBuf = Buffer.alloc(0);
  test('空 buffer 非二进制', isBinaryContent(emptyBuf) === false);
}

// ============================================================
// isBinaryContent 含 tab 和换行（合法空白）
// ============================================================
{
  const whitespaceBuf = Buffer.from('col1\tcol2\ncol3\tcol4\r\n', 'utf-8');
  test('tab 和换行非二进制', isBinaryContent(whitespaceBuf) === false);
}

// ============================================================
// isBinaryContent 高比例不可打印字符
// ============================================================
{
  // 创建一个 100 字节的 buffer，其中 >10% 是不可打印控制字符
  const buf = Buffer.alloc(100, 0x41); // 全部 'A'
  for (let i = 0; i < 15; i++) {
    buf[i] = 0x01; // SOH 控制字符
  }
  test('高比例控制字符是二进制', isBinaryContent(buf) === true);
}

// ============================================================
// isBinaryContent 低比例不可打印字符
// ============================================================
{
  // 100 字节中只有 5 个控制字符 (5%)，低于 10% 阈值
  const buf = Buffer.alloc(100, 0x41); // 全部 'A'
  for (let i = 0; i < 5; i++) {
    buf[i] = 0x02; // STX 控制字符
  }
  test('低比例控制字符非二进制', isBinaryContent(buf) === false);
}

// ============================================================
// isBinaryContent 真实 PNG 头
// ============================================================
{
  // PNG 文件魔数
  const pngHeader = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  test('PNG 头是二进制', isBinaryContent(pngHeader) === true);
}

// ============================================================
// isBinaryContent UTF-8 多字节字符
// ============================================================
{
  const utf8Buf = Buffer.from('你好世界 Hello 日本語', 'utf-8');
  test('UTF-8 文本非二进制', isBinaryContent(utf8Buf) === false);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nBinary Detection tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
