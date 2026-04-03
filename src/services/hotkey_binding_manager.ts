/**
 * HotkeyBindingManager - 快捷键绑定管理器
 *
 * 对应 Claude Code 的 keybindings/ 模块：
 * 默认绑定 + 用户绑定（优先级高），保留键不可覆盖
 */

export type HotkeyAction = string;

const RESERVED_KEYS = new Set(['ctrl+c', 'ctrl+d']);

export class HotkeyBindingManager {
  private readonly _defaults = new Map<string, HotkeyAction>();
  private readonly _user = new Map<string, HotkeyAction>();

  private _normalize(key: string): string {
    return key.toLowerCase();
  }

  /** 通用绑定（等同 bindDefault） */
  bind(key: string, action: HotkeyAction): void {
    this.bindDefault(key, action);
  }

  bindDefault(key: string, action: HotkeyAction): void {
    this._defaults.set(this._normalize(key), action);
  }

  bindUser(key: string, action: HotkeyAction): void {
    const normalized = this._normalize(key);
    if (RESERVED_KEYS.has(normalized)) {
      throw new Error(`Key '${key}' is reserved and cannot be rebound`);
    }
    this._user.set(normalized, action);
  }

  unbindUser(key: string): void {
    this._user.delete(this._normalize(key));
  }

  resolve(key: string): HotkeyAction | null {
    const normalized = this._normalize(key);
    return this._user.get(normalized) ?? this._defaults.get(normalized) ?? null;
  }

  listResolved(): Record<string, HotkeyAction> {
    const result: Record<string, HotkeyAction> = {};
    for (const [k, v] of this._defaults) result[k] = v;
    // User overrides
    for (const [k, v] of this._user) result[k] = v;
    return result;
  }

  keysFor(action: HotkeyAction): string[] {
    const resolved = this.listResolved();
    return Object.entries(resolved)
      .filter(([, a]) => a === action)
      .map(([k]) => k);
  }

  loadDefaults(bindings: Record<string, HotkeyAction>): void {
    for (const [key, action] of Object.entries(bindings)) {
      this._defaults.set(this._normalize(key), action);
    }
  }

  isReserved(key: string): boolean {
    return RESERVED_KEYS.has(this._normalize(key));
  }
}
