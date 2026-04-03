export type SupportedMediaType = "image/png" | "image/jpeg" | "image/gif" | "image/webp";

export interface InlineImageBlock {
  type: "image";
  source: {
    type: "base64";
    media_type: SupportedMediaType;
    data: string;
  };
  byteSize: number;
  estimatedTokens: number;
}

const EXT_TO_MEDIA_TYPE: Record<string, SupportedMediaType> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

const SUPPORTED: Set<string> = new Set(Object.values(EXT_TO_MEDIA_TYPE));

// Claude charges ~1000 tokens per image regardless of size; approximate here
const TOKENS_PER_IMAGE = 1000;

export class InlineImageEncoder {
  isSupported(mediaType: string): boolean {
    return SUPPORTED.has(mediaType);
  }

  encodeBuffer(buf: Buffer, mediaType: SupportedMediaType): InlineImageBlock {
    return {
      type: "image",
      source: {
        type: "base64",
        media_type: mediaType,
        data: buf.toString("base64"),
      },
      byteSize: buf.length,
      estimatedTokens: TOKENS_PER_IMAGE,
    };
  }

  encodeFromPath(filePath: string, buf: Buffer): InlineImageBlock {
    const ext = filePath.slice(filePath.lastIndexOf(".")).toLowerCase();
    const mediaType: SupportedMediaType = EXT_TO_MEDIA_TYPE[ext] ?? "image/png";
    return this.encodeBuffer(buf, mediaType);
  }

  toContentBlock(buf: Buffer, mediaType: SupportedMediaType): { type: "image"; source: { type: "base64"; media_type: SupportedMediaType; data: string } } {
    const block = this.encodeBuffer(buf, mediaType);
    return { type: block.type, source: block.source };
  }
}
