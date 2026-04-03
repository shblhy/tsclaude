/**
 * ConfigFileIO - 配置文件读写层
 *
 * 对应 Claude Code 配置文件 I/O：~/.claude/config.json 等
 * 提供 JSON 解析、序列化、嵌套 key 访问、深度合并
 */

export class ConfigFileIO {
  parse(content: string): Record<string, unknown> {
    if (!content || content.trim() === '' || content.trim() === '{}') return {};
    try {
      const parsed = JSON.parse(content);
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
      return {};
    } catch {
      return {};
    }
  }

  serialize(config: Record<string, unknown>): string {
    return JSON.stringify(config, null, 2);
  }

  get(config: Record<string, unknown>, dotPath: string): unknown {
    const parts = dotPath.split('.');
    let current: unknown = config;
    for (const part of parts) {
      if (typeof current !== 'object' || current === null) return undefined;
      current = (current as Record<string, unknown>)[part];
    }
    return current;
  }

  set(config: Record<string, unknown>, dotPath: string, value: unknown): void {
    const parts = dotPath.split('.');
    let current = config;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i]!;
      if (typeof current[part] !== 'object' || current[part] === null) {
        current[part] = {};
      }
      current = current[part] as Record<string, unknown>;
    }
    current[parts[parts.length - 1]!] = value;
  }

  delete(config: Record<string, unknown>, dotPath: string): void {
    const parts = dotPath.split('.');
    let current = config;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i]!;
      if (typeof current[part] !== 'object' || current[part] === null) return;
      current = current[part] as Record<string, unknown>;
    }
    delete current[parts[parts.length - 1]!];
  }

  merge(
    base: Record<string, unknown>,
    override: Record<string, unknown>,
  ): Record<string, unknown> {
    const result: Record<string, unknown> = { ...base };
    for (const [key, val] of Object.entries(override)) {
      if (
        typeof val === 'object' &&
        val !== null &&
        !Array.isArray(val) &&
        typeof result[key] === 'object' &&
        result[key] !== null &&
        !Array.isArray(result[key])
      ) {
        result[key] = this.merge(
          result[key] as Record<string, unknown>,
          val as Record<string, unknown>,
        );
      } else {
        result[key] = val;
      }
    }
    return result;
  }

  keys(config: Record<string, unknown>): string[] {
    return Object.keys(config);
  }
}
