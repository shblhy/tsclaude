/**
 * 第1层：基础设施层 - 缓冲写入器
 *
 * 对应 Claude Code 的 src/utils/bufferedWriter.ts
 *
 * 核心职责：
 * - 缓冲写入操作，减少系统调用频率
 * - 定时自动刷新（flushIntervalMs）
 * - 缓冲区大小/字节数溢出触发延迟写入
 * - 支持即时模式（immediateMode）绕过缓冲
 */

type WriteFn = (content: string) => void;

export interface BufferedWriter {
  write: (content: string) => void;
  flush: () => void;
  dispose: () => void;
}

export function createBufferedWriter({
  writeFn,
  flushIntervalMs = 1000,
  maxBufferSize = 100,
  maxBufferBytes = Infinity,
  immediateMode = false,
}: {
  writeFn: WriteFn;
  flushIntervalMs?: number;
  maxBufferSize?: number;
  maxBufferBytes?: number;
  immediateMode?: boolean;
}): BufferedWriter {
  let buffer: string[] = [];
  let bufferBytes = 0;
  let flushTimer: ReturnType<typeof setTimeout> | null = null;
  let pendingOverflow: string[] | null = null;

  function clearTimer(): void {
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
  }

  function flush(): void {
    if (pendingOverflow) {
      writeFn(pendingOverflow.join(''));
      pendingOverflow = null;
    }
    if (buffer.length === 0) return;
    writeFn(buffer.join(''));
    buffer = [];
    bufferBytes = 0;
    clearTimer();
  }

  function scheduleFlush(): void {
    if (!flushTimer) {
      flushTimer = setTimeout(flush, flushIntervalMs);
    }
  }

  function flushDeferred(): void {
    if (pendingOverflow) {
      pendingOverflow.push(...buffer);
      buffer = [];
      bufferBytes = 0;
      clearTimer();
      return;
    }
    const detached = buffer;
    buffer = [];
    bufferBytes = 0;
    clearTimer();
    pendingOverflow = detached;
    setImmediate(() => {
      const toWrite = pendingOverflow;
      pendingOverflow = null;
      if (toWrite) writeFn(toWrite.join(''));
    });
  }

  return {
    write(content: string): void {
      if (immediateMode) {
        writeFn(content);
        return;
      }
      buffer.push(content);
      bufferBytes += content.length;
      scheduleFlush();
      if (buffer.length >= maxBufferSize || bufferBytes >= maxBufferBytes) {
        flushDeferred();
      }
    },
    flush,
    dispose(): void {
      flush();
    },
  };
}
