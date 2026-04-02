/**
 * 第1层：基础设施层 - JSON 流式解析器
 *
 * 从连续的字节流中提取完整的 JSON 对象：
 * - 跟踪花括号深度（处理字符串内花括号和转义引号）
 * - 增量输入（分块 feed）
 * - 多个 JSON 对象连续解析
 * - 无效 JSON 错误回调
 */

export class JSONStreamParser {
  private buffer = '';
  private depth = 0;
  private inString = false;
  private escaped = false;
  private objectStart = -1;
  private onObject: (obj: any) => void;
  private onError?: (msg: string) => void;

  constructor(
    onObject: (obj: any) => void,
    onError?: (msg: string) => void,
  ) {
    this.onObject = onObject;
    this.onError = onError;
  }

  /** 增量输入数据 */
  feed(chunk: string): void {
    for (let i = 0; i < chunk.length; i++) {
      const ch = chunk[i];
      this.buffer += ch;

      if (this.escaped) {
        this.escaped = false;
        continue;
      }

      if (ch === '\\' && this.inString) {
        this.escaped = true;
        continue;
      }

      if (ch === '"' && !this.escaped) {
        this.inString = !this.inString;
        continue;
      }

      if (this.inString) continue;

      if (ch === '{') {
        if (this.depth === 0) {
          this.objectStart = this.buffer.length - 1;
        }
        this.depth++;
      } else if (ch === '}') {
        this.depth--;
        if (this.depth === 0 && this.objectStart >= 0) {
          const jsonStr = this.buffer.slice(this.objectStart);
          this.tryParse(jsonStr);
          // 重置 buffer，保留 objectStart 之后的部分已被消费
          this.buffer = '';
          this.objectStart = -1;
        }
      }
    }
  }

  /** 重置解析器状态 */
  reset(): void {
    this.buffer = '';
    this.depth = 0;
    this.inString = false;
    this.escaped = false;
    this.objectStart = -1;
  }

  private tryParse(jsonStr: string): void {
    try {
      const obj = JSON.parse(jsonStr);
      this.onObject(obj);
    } catch (e: any) {
      this.onError?.(e.message || 'Invalid JSON');
    }
  }
}
