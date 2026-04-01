/**
 * 运行时配置存储 - 持久化到 ~/.tsclaude/config.json
 *
 * 允许用户通过 /config set 在运行时修改配置并持久化，
 * 下次启动自动加载覆盖默认值。
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import type { Config } from './config.js';

/** 允许通过 /config 修改的配置项 */
const CONFIGURABLE_KEYS: Record<string, 'string' | 'number'> = {
  model:                'string',
  maxTurns:             'number',
  autoCompactThreshold: 'number',
  permissionMode:       'string',
  temperature:          'number',
  top_p:                'number',
  max_tokens:           'number',
};

export class ConfigStore {
  private data = new Map<string, unknown>();
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(os.homedir(), '.tsclaude', 'config.json');
    this.load();
  }

  private load(): void {
    try {
      const raw = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
      if (typeof raw === 'object' && raw !== null) {
        for (const [k, v] of Object.entries(raw)) {
          this.data.set(k, v);
        }
      }
    } catch {
      // 文件不存在或格式错误
    }
  }

  private save(): void {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const obj: Record<string, unknown> = {};
      for (const [k, v] of this.data) {
        obj[k] = v;
      }
      fs.writeFileSync(this.filePath, JSON.stringify(obj, null, 2), 'utf-8');
    } catch {
      // 静默失败
    }
  }

  set(key: string, value: unknown): void {
    this.data.set(key, value);
    this.save();
  }

  /** 从字符串输入设置值，自动根据 key 类型转换 */
  setFromString(key: string, value: string): void {
    const type = CONFIGURABLE_KEYS[key];
    if (type === 'number') {
      this.set(key, Number(value));
    } else {
      this.set(key, value);
    }
  }

  get(key: string): unknown {
    return this.data.get(key);
  }

  remove(key: string): boolean {
    const had = this.data.delete(key);
    if (had) this.save();
    return had;
  }

  list(): Array<[string, unknown]> {
    return [...this.data.entries()];
  }

  size(): number {
    return this.data.size;
  }

  /** 返回允许配置的 key 列表 */
  configurableKeys(): string[] {
    return Object.keys(CONFIGURABLE_KEYS);
  }

  /** 将存储的配置应用到 Config 对象（不覆盖 cwd 等不可配置项） */
  applyTo(config: Config): void {
    for (const [key, value] of this.data) {
      if (key in CONFIGURABLE_KEYS && key in config) {
        (config as unknown as Record<string, unknown>)[key] = value;
      }
    }
  }
}
