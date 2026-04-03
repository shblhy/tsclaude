import path from "node:path";

const BINARY_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".ico", ".webp", ".svg",
  ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
  ".zip", ".tar", ".gz", ".bz2", ".7z", ".rar",
  ".exe", ".dll", ".so", ".dylib", ".bin", ".obj",
  ".mp3", ".mp4", ".avi", ".mov", ".wav", ".flac",
  ".woff", ".woff2", ".ttf", ".otf", ".eot",
  ".class", ".pyc", ".pyo",
  ".db", ".sqlite", ".sqlite3",
]);

// UTF-8 BOM
const UTF8_BOM = [0xEF, 0xBB, 0xBF];

export class BinaryDetection {
  isBinaryBuffer(buf: Buffer, sampleSize = 512): boolean {
    if (buf.length === 0) return false;

    // Check for UTF-8 BOM
    if (buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) {
      return false;
    }

    const sample = buf.slice(0, sampleSize);

    // Null byte check
    for (let i = 0; i < sample.length; i++) {
      if (sample[i] === 0x00) return true;
    }

    // High ratio of non-text bytes
    let nonText = 0;
    for (let i = 0; i < sample.length; i++) {
      const b = sample[i];
      if (b < 0x08 || (b > 0x0D && b < 0x20 && b !== 0x1B)) nonText++;
    }

    return nonText / sample.length > 0.3;
  }

  isBinaryExtension(ext: string): boolean {
    return BINARY_EXTENSIONS.has(ext.toLowerCase());
  }

  isBinaryPath(filePath: string): boolean {
    const ext = path.extname(filePath);
    if (!ext) return false;
    return this.isBinaryExtension(ext);
  }

  detectFromContent(filePath: string, buf: Buffer): boolean {
    const ext = path.extname(filePath);
    if (ext && BINARY_EXTENSIONS.has(ext.toLowerCase())) return true;
    if (ext && ext !== "") return false; // known text extension
    return this.isBinaryBuffer(buf);
  }
}
