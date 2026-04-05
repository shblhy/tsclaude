/**
 * 第4层：工具层 - EnterPlanMode 工具
 *
 * 对应 Claude Code 的 EnterPlanModeTool
 * 切换到规划模式：只允许只读操作，先设计后实现
 */

import type { Tool, ToolResult } from './base.js';
import { PlanModeManager } from '../services/plan_mode_manager.js';

const PLAN_MODE_INSTRUCTIONS = `
You are now in **plan mode** (read-only exploration phase).

In this phase:
- You may ONLY use read-only tools: Read, Glob, Grep, WebFetch, WebSearch, TaskList, TaskGet, CronList
- Do NOT write or edit any files
- Do NOT execute Bash commands that modify state
- Focus on exploring the codebase, understanding requirements, and designing the solution

When you have a complete plan:
- Write the plan to a plan file (the plan itself, not implementation)
- Use ExitPlanMode to present the plan for approval
- You can specify allowedPrompts for any Bash operations you'll need in the implementation phase

The user must approve your plan before you can proceed with implementation.
`.trim();

export class EnterPlanModeTool implements Tool {
  readonly name = 'EnterPlanMode';
  readonly description =
    'Enter plan mode: a read-only exploration and planning phase. Use this before implementing complex features to design the approach first. Must call ExitPlanMode to proceed with implementation.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {},
    required: [],
  };

  private readonly manager: PlanModeManager;

  constructor(manager?: PlanModeManager) {
    this.manager = manager ?? new PlanModeManager();
  }

  isReadOnly(): boolean {
    return true;
  }

  async execute(_input: Record<string, never>): Promise<ToolResult> {
    this.manager.enter();
    return { content: PLAN_MODE_INSTRUCTIONS };
  }
}
