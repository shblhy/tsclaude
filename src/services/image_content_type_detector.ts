const EXT_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

export class ImageContentTypeDetector {
  /**
   * Detect MIME type from buffer magic bytes.
   * Returns null if the buffer is too short or unrecognised.
   */
  detect(buf: Buffer): string | null {
    if (buf.length < 4) return null;

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (buf.length >= 8 &&
        buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
        buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a) {
      return "image/png";
    }

    // JPEG: FF D8 FF
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
      return "image/jpeg";
    }

    // GIF: GIF87a or GIF89a
    if (buf.length >= 6) {
      const sig = buf.slice(0, 6).toString("ascii");
      if (sig === "GIF89a" || sig === "GIF87a") {
        return "image/gif";
      }
    }

    // WebP: RIFF????WEBP
    if (buf.length >= 12 &&
        buf.slice(0, 4).toString("ascii") === "RIFF" &&
        buf.slice(8, 12).toString("ascii") === "WEBP") {
      return "image/webp";
    }

    return null;
  }

  detectFromPath(filePath: string, buf: Buffer): string | null {
    // Magic bytes take priority
    const fromMagic = this.detect(buf);
    if (fromMagic) return fromMagic;

    // Fall back to extension
    const ext = filePath.slice(filePath.lastIndexOf(".")).toLowerCase();
    return EXT_TYPES[ext] ?? null;
  }

  isImage(buf: Buffer): boolean {
    return this.detect(buf) !== null;
  }
}
