const VALID_MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] as const;
type MediaType = typeof VALID_MEDIA_TYPES[number];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

interface ValidationResult {
  valid: boolean;
  mediaType?: MediaType;
  error?: string;
}

export class MultimodalImageValidator {
  isValidMediaType(type: string): type is MediaType {
    return (VALID_MEDIA_TYPES as readonly string[]).includes(type);
  }

  detectMediaType(buf: Buffer): MediaType | null {
    if (buf.length < 4) return null;
    if (buf[0] === 0xFF && buf[1] === 0xD8) return 'image/jpeg';
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) return 'image/png';
    if (buf.toString('ascii', 0, 3) === 'GIF') return 'image/gif';
    if (buf.length >= 12 && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
    return null;
  }

  validateSize(bytes: number): boolean {
    return bytes <= MAX_SIZE_BYTES;
  }

  estimateDimensions(buf: Buffer): { width: number; height: number } | null {
    if (buf.length < 4) return null;
    // PNG: read from IHDR
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf.length >= 24) {
      const width = buf.readUInt32BE(16);
      const height = buf.readUInt32BE(20);
      return { width, height };
    }
    return null;
  }

  validate(buf: Buffer): ValidationResult {
    const mediaType = this.detectMediaType(buf);
    if (!mediaType) return { valid: false, error: 'Unknown or unsupported image format' };
    if (!this.validateSize(buf.length)) return { valid: false, error: 'Image exceeds maximum size of 5MB' };
    return { valid: true, mediaType };
  }
}
