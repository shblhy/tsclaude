/**
 * 快捷键注册表
 *
 * 注册、查找、触发键盘快捷键。
 * 功能：
 * - register / unregister 快捷键
 * - trigger(key) 触发并隔离异常
 * - disabled 状态（静态注册 + setDisabled 动态切换）
 * - 大小写不敏感 key 归一化
 * - getAll() 返回所有快捷键
 * - search(keyword) 按描述关键词查找
 */

/** 快捷键定义 */
export interface Shortcut {
  /** 快捷键字符串，如 "ctrl+c"、"ctrl+shift+p" */
  key: string;
  /** 描述（用于帮助信息和 search） */
  description: string;
  /** 触发时执行的函数 */
  handler: () => void;
  /** 是否禁用，默认 false */
  disabled?: boolean;
}

/** 触发结果 */
export interface ShortcutResult {
  /** 是否找到并执行了快捷键 */
  handled: boolean;
  /** 执行时抛出的异常（如有） */
  error?: Error;
}

/** 内部存储条目 */
interface ShortcutEntry extends Shortcut {
  disabled: boolean;
}

/**
 * 快捷键注册表
 */
export class ShortcutRegistry {
  private shortcuts = new Map<string, ShortcutEntry>();

  /**
   * 归一化 key（小写 + 去除多余空格）
   */
  private normalize(key: string): string {
    return key.toLowerCase().replace(/\s+/g, '');
  }

  /**
   * 注册快捷键（重复注册覆盖旧定义）
   */
  register(shortcut: Shortcut): void {
    const normKey = this.normalize(shortcut.key);
    this.shortcuts.set(normKey, {
      ...shortcut,
      key: normKey,
      disabled: shortcut.disabled ?? false,
    });
  }

  /**
   * 注销快捷键
   */
  unregister(key: string): void {
    this.shortcuts.delete(this.normalize(key));
  }

  /**
   * 触发快捷键
   */
  trigger(key: string): ShortcutResult {
    const normKey = this.normalize(key);
    const entry = this.shortcuts.get(normKey);

    if (!entry || entry.disabled) {
      return { handled: false };
    }

    try {
      entry.handler();
      return { handled: true };
    } catch (e) {
      return { handled: true, error: e instanceof Error ? e : new Error(String(e)) };
    }
  }

  /**
   * 动态切换禁用状态
   */
  setDisabled(key: string, disabled: boolean): void {
    const normKey = this.normalize(key);
    const entry = this.shortcuts.get(normKey);
    if (entry) {
      entry.disabled = disabled;
    }
  }

  /**
   * 获取所有注册的快捷键（副本）
   */
  getAll(): Shortcut[] {
    return [...this.shortcuts.values()].map(e => ({ ...e }));
  }

  /**
   * 按描述关键词搜索快捷键
   */
  search(keyword: string): Shortcut[] {
    const lower = keyword.toLowerCase();
    return [...this.shortcuts.values()]
      .filter(e => e.description.toLowerCase().includes(lower))
      .map(e => ({ ...e }));
  }
}
