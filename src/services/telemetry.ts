/**
 * 遥测服务
 *
 * 对应 Claude Code 的遥测/使用统计机制（opt-in 版本）
 *
 * 功能：
 * 1. 通过 TSCLAUDE_TELEMETRY=off/0/false 禁用遥测（大小写不敏感）
 * 2. 禁用时 track() 是空操作，不记录任何数据
 * 3. 启用时记录事件到内存队列（事件名 + 数据 + 时间戳）
 * 4. getEvents() 返回副本，clearEvents() 清空队列
 * 5. 全局单例供应用级别统一使用
 *
 * 隐私保证：
 * - 默认不发送到任何外部服务（仅内存存储）
 * - 用户可随时通过环境变量禁用
 */

/** 遥测事件 */
export interface TelemetryEvent {
  /** 事件名称（如 'command_used', 'api_call_success'） */
  name: string;
  /** 事件数据（任意键值对，不包含敏感信息） */
  data: Record<string, unknown>;
  /** 事件时间戳（Unix 毫秒） */
  timestamp: number;
}

/** 表示遥测禁用的环境变量值 */
const DISABLED_VALUES = new Set(['off', '0', 'false', 'no', 'disabled']);

/**
 * 检查环境变量 TSCLAUDE_TELEMETRY 是否启用遥测
 *
 * 默认启用（opt-in 模式）。
 * 设置 TSCLAUDE_TELEMETRY=off/0/false 禁用。
 */
export function isTelemetryEnabled(): boolean {
  const val = process.env['TSCLAUDE_TELEMETRY'];
  if (!val) return true; // 未设置 → 启用
  return !DISABLED_VALUES.has(val.toLowerCase());
}

/**
 * 遥测服务
 *
 * 用法：
 * ```ts
 * const telemetry = new TelemetryService();
 * telemetry.track('command_used', { command: '/help' });
 * ```
 *
 * 或使用全局单例：
 * ```ts
 * import { globalTelemetry } from './telemetry.js';
 * globalTelemetry.track('session_start', {});
 * ```
 */
export class TelemetryService {
  private events: TelemetryEvent[] = [];
  /** 遥测是否启用（在构造时读取环境变量，运行期不变） */
  readonly isEnabled: boolean;

  constructor() {
    this.isEnabled = isTelemetryEnabled();
  }

  /**
   * 记录一个遥测事件。
   * 若遥测禁用，此方法是空操作。
   *
   * @param name 事件名称
   * @param data 事件数据（不应包含 PII 或敏感信息）
   */
  track(name: string, data: Record<string, unknown>): void {
    if (!this.isEnabled) return;

    this.events.push({
      name,
      data,
      timestamp: Date.now(),
    });
  }

  /**
   * 获取所有记录的事件（返回副本，防止外部修改内部状态）
   */
  getEvents(): TelemetryEvent[] {
    return this.events.map(e => ({ ...e }));
  }

  /**
   * 清空事件队列（通常在事件上报后调用）
   */
  clearEvents(): void {
    this.events = [];
  }

  /**
   * 当前队列中的事件数量
   */
  get eventCount(): number {
    return this.events.length;
  }
}

/**
 * 全局遥测服务单例
 *
 * 在应用启动时初始化一次，读取环境变量状态。
 */
export const globalTelemetry = new TelemetryService();
