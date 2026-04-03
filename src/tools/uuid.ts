/**
 * 第4层：工具层 - UUID 生成器
 *
 * 对应 Claude Code 的 src/tools/uuid.ts
 *
 * 功能：
 * - 生成 UUID v4
 * - 验证 UUID 格式
 * - 返回 nil UUID
 */

export class UUID {
  v4(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  validate(uuid: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uuid);
  }

  nil(): string {
    return '00000000-0000-0000-0000-000000000000';
  }
}
