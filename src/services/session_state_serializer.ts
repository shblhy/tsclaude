/**
 * SessionStateSerializer - 会话状态序列化器
 *
 * 对应 Claude Code 中持久化/恢复会话状态的功能。
 * 将任意会话状态对象序列化为 JSON 字符串，并在字符串中嵌入版本标记；
 * 反序列化时还原原始对象，并移除内部版本字段。
 */

const CURRENT_VERSION = 1;
const VERSION_KEY = '_version';

export class SessionStateSerializer {
  /**
   * 将状态对象序列化为 JSON 字符串，并附加版本号字段
   */
  serialize(state: Record<string, unknown>): string {
    const payload = { ...state, [VERSION_KEY]: CURRENT_VERSION };
    return JSON.stringify(payload);
  }

  /**
   * 将 JSON 字符串反序列化为状态对象，并移除版本号字段
   * @throws SyntaxError 如果输入不是有效的 JSON
   */
  deserialize(json: string): Record<string, unknown> {
    const parsed = JSON.parse(json) as Record<string, unknown>;
    const { [VERSION_KEY]: _ignored, ...rest } = parsed;
    return rest;
  }

  /**
   * 检查字符串是否是合法的会话状态 JSON（必须是 JSON 对象，非数组）
   */
  isValid(json: string): boolean {
    if (!json) return false;
    try {
      const parsed = JSON.parse(json);
      return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed);
    } catch {
      return false;
    }
  }
}
