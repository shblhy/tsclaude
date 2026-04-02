/**
 * 第1层：基础设施层 - 二进制文件检测
 *
 * 对应 Claude Code 的 constants/files.ts
 *
 * 核心职责：
 * - 二进制文件扩展名集合（图片、视频、音频、压缩包、可执行文件等）
 * - 按扩展名判断是否为二进制文件
 * - 按内容判断是否为二进制（null 字节检测 + 不可打印字符比例）
 */

/**
 * 二进制文件扩展名集合
 * 这些文件无法作为文本有效处理，且通常体积较大
 */
export const BINARY_EXTENSIONS = new Set([
  // 图片
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.bmp',
  '.ico',
  '.webp',
  '.tiff',
  '.tif',
  // 视频
  '.mp4',
  '.mov',
  '.avi',
  '.mkv',
  '.webm',
  '.wmv',
  '.flv',
  '.m4v',
  '.mpeg',
  '.mpg',
  // 音频
  '.mp3',
  '.wav',
  '.ogg',
  '.flac',
  '.aac',
  '.m4a',
  '.wma',
  '.aiff',
  '.opus',
  // 压缩包
  '.zip',
  '.tar',
  '.gz',
  '.bz2',
  '.7z',
  '.rar',
  '.xz',
  '.z',
  '.tgz',
  '.iso',
  // 可执行文件/二进制
  '.exe',
  '.dll',
  '.so',
  '.dylib',
  '.bin',
  '.o',
  '.a',
  '.obj',
  '.lib',
  '.app',
  '.msi',
  '.deb',
  '.rpm',
  // 文档（PDF 在此；FileReadTool 在调用处排除）
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.odt',
  '.ods',
  '.odp',
  // 字体
  '.ttf',
  '.otf',
  '.woff',
  '.woff2',
  '.eot',
  // 字节码/VM 产物
  '.pyc',
  '.pyo',
  '.class',
  '.jar',
  '.war',
  '.ear',
  '.node',
  '.wasm',
  '.rlib',
  // 数据库文件
  '.sqlite',
  '.sqlite3',
  '.db',
  '.mdb',
  '.idx',
  // 设计/3D
  '.psd',
  '.ai',
  '.eps',
  '.sketch',
  '.fig',
  '.xd',
  '.blend',
  '.3ds',
  '.max',
  // Flash
  '.swf',
  '.fla',
  // 锁文件/性能数据
  '.lockb',
  '.dat',
  '.data',
]);

/**
 * 根据文件路径的扩展名判断是否为二进制文件
 */
export function hasBinaryExtension(filePath: string): boolean {
  const ext = filePath.slice(filePath.lastIndexOf('.')).toLowerCase();
  return BINARY_EXTENSIONS.has(ext);
}

// 内容检测读取的字节数
const BINARY_CHECK_SIZE = 8192;

/**
 * 根据 Buffer 内容判断是否为二进制
 * 检测 null 字节和不可打印字符比例（>10% 视为二进制）
 */
export function isBinaryContent(buffer: Buffer): boolean {
  const checkSize = Math.min(buffer.length, BINARY_CHECK_SIZE);
  if (checkSize === 0) return false;

  let nonPrintable = 0;
  for (let i = 0; i < checkSize; i++) {
    const byte = buffer[i]!;
    // null 字节是二进制的强信号
    if (byte === 0) {
      return true;
    }
    // 统计不可打印、非空白字节
    // 可打印 ASCII: 32-126，加常见空白 (9=tab, 10=LF, 13=CR)
    if (
      byte < 32 &&
      byte !== 9 &&
      byte !== 10 &&
      byte !== 13
    ) {
      nonPrintable++;
    }
  }

  // 超过 10% 不可打印字符视为二进制
  return nonPrintable / checkSize > 0.1;
}
