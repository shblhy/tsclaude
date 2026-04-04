// Free List Memory Allocator
// Manages a fixed-size memory pool using explicit free list
// Supports first-fit allocation and immediate coalescing of adjacent free blocks
// Each block has a header: [size: number, isFree: boolean, prev: number, next: number]

interface Block {
  offset: number; // byte offset in pool
  size: number;   // usable bytes (excludes header)
  free: boolean;
  prev: number;   // offset of previous block (-1 if first)
  next: number;   // offset of next block (-1 if last)
}

const HEADER_SIZE = 0; // We track metadata externally in a Map

export class FreeListAllocator {
  private totalSize: number;
  private blocks: Map<number, Block>; // offset -> Block
  private freeHead: number; // offset of first free block

  constructor(size: number) {
    this.totalSize = size;
    this.blocks = new Map();
    // Initialize single large free block
    const initial: Block = { offset: 0, size, free: true, prev: -1, next: -1 };
    this.blocks.set(0, initial);
    this.freeHead = 0;
  }

  /** Allocate `size` bytes, returns offset or null if OOM */
  alloc(size: number): number | null {
    // First-fit: scan free list
    for (const [offset, block] of this.blocks) {
      if (!block.free || block.size < size) continue;

      if (block.size >= size + 1) {
        // Split block
        const remainOffset = offset + size;
        const remainBlock: Block = {
          offset: remainOffset,
          size: block.size - size,
          free: true,
          prev: offset,
          next: block.next,
        };
        if (block.next >= 0) {
          this.blocks.get(block.next)!.prev = remainOffset;
        }
        block.size = size;
        block.next = remainOffset;
        this.blocks.set(remainOffset, remainBlock);
      }

      block.free = false;
      return offset;
    }
    return null;
  }

  /** Free a previously allocated block at `offset` */
  free(offset: number): void {
    const block = this.blocks.get(offset);
    if (!block || block.free) return;
    block.free = true;

    // Coalesce with next block
    if (block.next >= 0) {
      const nextBlock = this.blocks.get(block.next);
      if (nextBlock && nextBlock.free) {
        block.size += nextBlock.size;
        block.next = nextBlock.next;
        if (nextBlock.next >= 0) {
          this.blocks.get(nextBlock.next)!.prev = offset;
        }
        this.blocks.delete(nextBlock.offset);
      }
    }

    // Coalesce with previous block
    if (block.prev >= 0) {
      const prevBlock = this.blocks.get(block.prev);
      if (prevBlock && prevBlock.free) {
        prevBlock.size += block.size;
        prevBlock.next = block.next;
        if (block.next >= 0) {
          this.blocks.get(block.next)!.prev = block.prev;
        }
        this.blocks.delete(offset);
      }
    }
  }

  freeBytes(): number {
    let total = 0;
    for (const block of this.blocks.values()) {
      if (block.free) total += block.size;
    }
    return total;
  }

  usedBytes(): number {
    return this.totalSize - this.freeBytes();
  }
}
