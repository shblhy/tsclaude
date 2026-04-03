export type FileEncoding = "utf-8" | "utf-8-bom" | "utf-16-le" | "utf-16-be" | "latin-1" | "binary";

export class FileEncodingDetector {
  detectFromBom(buf: Buffer): FileEncoding | null {
    if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
      return "utf-8-bom";
    }
    if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
      return "utf-16-le";
    }
    if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
      return "utf-16-be";
    }
    return null;
  }

  isLikelyBinary(buf: Buffer): boolean {
    if (buf.length === 0) return false;
    let nonPrintable = 0;
    const sample = Math.min(buf.length, 512);
    for (let i = 0; i < sample; i++) {
      const b = buf[i];
      if (b === 0x00 || (b < 0x08) || (b >= 0x0e && b < 0x20 && b !== 0x1b)) {
        nonPrintable++;
      }
    }
    return nonPrintable / sample > 0.3;
  }

  detect(buf: Buffer): FileEncoding {
    const bom = this.detectFromBom(buf);
    if (bom) return bom;
    if (this.isLikelyBinary(buf)) return "binary";
    if (this.isValidUtf8(buf)) return "utf-8";
    return "latin-1";
  }

  isValidUtf8(buf: Buffer): boolean {
    let i = 0;
    while (i < buf.length) {
      const b = buf[i];
      if (b <= 0x7f) {
        i++;
      } else if ((b & 0xe0) === 0xc0) {
        if (i + 1 >= buf.length || (buf[i + 1] & 0xc0) !== 0x80) return false;
        i += 2;
      } else if ((b & 0xf0) === 0xe0) {
        if (i + 2 >= buf.length || (buf[i + 1] & 0xc0) !== 0x80 || (buf[i + 2] & 0xc0) !== 0x80) return false;
        i += 3;
      } else if ((b & 0xf8) === 0xf0) {
        if (i + 3 >= buf.length || (buf[i + 1] & 0xc0) !== 0x80 || (buf[i + 2] & 0xc0) !== 0x80 || (buf[i + 3] & 0xc0) !== 0x80) return false;
        i += 4;
      } else {
        return false;
      }
    }
    return true;
  }

  getEncodingLabel(encoding: FileEncoding): string {
    const labels: Record<FileEncoding, string> = {
      "utf-8": "UTF-8",
      "utf-8-bom": "UTF-8 with BOM",
      "utf-16-le": "UTF-16 LE",
      "utf-16-be": "UTF-16 BE",
      "latin-1": "ISO-8859-1",
      "binary": "Binary",
    };
    return labels[encoding];
  }
}
