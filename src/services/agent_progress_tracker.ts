/**
 * 第3层：业务逻辑层 - Agent 任务进度追踪器
 *
 * 跟踪 Agent 执行的各个阶段，对应 Claude Code 的 AgentProgressLine.tsx 所需状态：
 * - Idle → Thinking → ToolExecuting → Responding → Done
 *
 * 提供工具历史记录、阶段变更监听、已用时间等。
 */

export const enum AgentPhase {
  Idle = 'idle',
  Thinking = 'thinking',
  Responding = 'responding',
  ToolExecuting = 'tool_executing',
  Done = 'done',
}

export interface ToolRecord {
  id: string;
  name: string;
  startedAt: number;
  endedAt: number;
}

export class AgentProgressTracker {
  private _phase: AgentPhase = AgentPhase.Idle;
  private _activeToolId: string | null = null;
  private _activeToolName: string | null = null;
  private _toolHistory: ToolRecord[] = [];
  private _completedToolCount = 0;
  private _startedAt: number | null = null;
  private _phaseListeners: Array<(phase: AgentPhase) => void> = [];
  private _pendingTools = new Map<string, { name: string; startedAt: number }>();

  private _setPhase(phase: AgentPhase): void {
    this._phase = phase;
    for (const fn of this._phaseListeners) fn(phase);
  }

  /** 当前阶段 */
  get phase(): AgentPhase {
    return this._phase;
  }

  /** 当前活跃工具名，未执行时为 null */
  get activeToolName(): string | null {
    return this._activeToolName;
  }

  /** 已完成的工具调用数 */
  get completedToolCount(): number {
    return this._completedToolCount;
  }

  /** 工具执行历史 */
  get toolHistory(): ToolRecord[] {
    return [...this._toolHistory];
  }

  /** 从 thinking/toolStart 到现在的毫秒数 */
  get elapsedMs(): number {
    if (this._startedAt === null) return 0;
    return Date.now() - this._startedAt;
  }

  /** 进入思考阶段 */
  thinking(): void {
    if (this._startedAt === null) this._startedAt = Date.now();
    this._setPhase(AgentPhase.Thinking);
  }

  /** 开始执行工具 */
  toolStart(toolName: string, toolId: string): void {
    if (this._startedAt === null) this._startedAt = Date.now();
    this._pendingTools.set(toolId, { name: toolName, startedAt: Date.now() });
    this._activeToolId = toolId;
    this._activeToolName = toolName;
    this._setPhase(AgentPhase.ToolExecuting);
  }

  /** 工具执行结束 */
  toolEnd(toolId: string): void {
    const pending = this._pendingTools.get(toolId);
    if (pending) {
      this._toolHistory.push({
        id: toolId,
        name: pending.name,
        startedAt: pending.startedAt,
        endedAt: Date.now(),
      });
      this._pendingTools.delete(toolId);
      this._completedToolCount++;
    }
    if (this._activeToolId === toolId) {
      this._activeToolId = null;
      this._activeToolName = null;
    }
    this._setPhase(AgentPhase.Responding);
  }

  /** 标记完成 */
  finish(): void {
    this._setPhase(AgentPhase.Done);
  }

  /** 重置到初始状态 */
  reset(): void {
    this._phase = AgentPhase.Idle;
    this._activeToolId = null;
    this._activeToolName = null;
    this._toolHistory = [];
    this._completedToolCount = 0;
    this._startedAt = null;
    this._pendingTools.clear();
  }

  /** 注册阶段变更监听器 */
  onPhaseChange(fn: (phase: AgentPhase) => void): void {
    this._phaseListeners.push(fn);
  }
}
