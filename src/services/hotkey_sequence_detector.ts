/**
 * 第2层：UI 层 - 热键序列检测器
 *
 * 检测终端输入流中的热键序列（单键或多键），触发已注册的回调。
 * 支持多个热键并行匹配，序列不匹配时自动回退。
 *
 * 对应 Claude Code 中 hotkeyBindingManager.ts 的按键序列检测逻辑。
 */

export interface HotkeyEvent {
  /** 热键唯一标识 */
  id: string;
  /** 组成序列的键数组（每项为单个字符或转义序列） */
  keys: string[];
  /** 序列匹配完成时的回调 */
  onMatch: () => void;
}

interface HotkeyState {
  event: HotkeyEvent;
  /** 当前已匹配到的键索引 */
  progress: number;
}

export class HotkeySequenceDetector {
  private readonly states = new Map<string, HotkeyState>();
  private _matchCount: number = 0;

  /** 注册热键序列 */
  register(event: HotkeyEvent): void {
    this.states.set(event.id, { event, progress: 0 });
  }

  /** 注销热键 */
  unregister(id: string): void {
    this.states.delete(id);
  }

  /** 推入一个输入字符，触发序列匹配 */
  push(ch: string): void {
    for (const state of this.states.values()) {
      const { event } = state;
      if (event.keys[state.progress] === ch) {
        state.progress++;
        if (state.progress === event.keys.length) {
          // 完整匹配
          state.progress = 0;
          this._matchCount++;
          event.onMatch();
        }
      } else {
        // 序列中断：从头检查当前字符是否是序列起点
        state.progress = event.keys[0] === ch ? 1 : 0;
        // 如果只有一个键且匹配，立即触发
        if (state.progress === event.keys.length) {
          state.progress = 0;
          this._matchCount++;
          event.onMatch();
        }
      }
    }
  }

  /** 累计触发次数 */
  get matchCount(): number {
    return this._matchCount;
  }
}
