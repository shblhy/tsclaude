export interface ImageBlock {
  type: "image";
  source: {
    type: "base64";
    media_type: string;
    data: string;
  };
}

type ContentBlock = { type: string; [key: string]: unknown };

function isImageBlock(block: ContentBlock): block is ImageBlock {
  return block.type === "image" && typeof (block as { source?: unknown }).source === "object";
}

function contentBlocks(toolResult: Record<string, unknown>): ContentBlock[] {
  const content = toolResult["content"];
  if (!Array.isArray(content)) return [];
  return content as ContentBlock[];
}

export class ToolResultImageExtractor {
  extract(toolResult: Record<string, unknown>): ImageBlock[] {
    return contentBlocks(toolResult).filter(isImageBlock);
  }

  hasImages(toolResult: Record<string, unknown>): boolean {
    return this.extract(toolResult).length > 0;
  }

  imageCount(toolResult: Record<string, unknown>): number {
    return this.extract(toolResult).length;
  }

  stripImages(toolResult: Record<string, unknown>): Record<string, unknown> {
    const blocks = contentBlocks(toolResult).filter((b) => !isImageBlock(b));
    return { ...toolResult, content: blocks };
  }

  totalImageBytes(toolResult: Record<string, unknown>): number {
    return this.extract(toolResult).reduce((sum, img) => {
      const decoded = Buffer.from(img.source.data, "base64");
      return sum + decoded.length;
    }, 0);
  }
}
