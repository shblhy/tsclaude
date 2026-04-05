/**
 * 第4层：工具层 - ExitPlanMode 工具
 *
 * 对应 Claude Code 的 ExitPlanModeV2Tool
 * 退出规划模式，提交计划供用户审批，并指定实现阶段需要的权限
 */

import type { Tool, ToolResult } from './base.js';
import { PlanModeManager, type AllowedPrompt } from '../services/plan_mode_manager.js';

export interface ExitPlanModeInput {
  allowedPrompts?: Array<{
    tool: 'Bash';
    prompt: string;
  }>;
}

export class ExitPlanModeTool implements Tool {
  readonly name = 'ExitPlanMode';
  readonly description =
    'Exit plan mode and submit the plan for user approval. Specify allowedPrompts for Bash operations needed in implementation (e.g., "run tests", "install dependencies"). ONLY use this after writing the plan to a plan file.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      allowedPrompts: {
        type: 'array',
        description:
          'Prompt-based permissions needed to implement the plan. Describes categories of actions rather than specific commands.',
        items: {
          type: 'object',
          properties: {
            tool: {
              type: 'string',
              enum: ['Bash'],
              description: 'The tool this prompt applies to',
            },
            prompt: {
              type: 'string',
              description: 'Semantic description of the action, e.g. "run tests", "install dependencies"',
            },
          },
          required: ['tool', 'prompt'],
        },
      },
    },
    required: [],
  };

  private readonly manager: PlanModeManager;

  constructor(manager?: PlanModeManager) {
    this.manager = manager ?? new PlanModeManager();
  }

  async execute(input: ExitPlanModeInput): Promise<ToolResult> {
    if (!this.manager.isActive()) {
      return { content: 'Not currently in plan mode.' };
    }

    // 保存 allowedPrompts
    if (input.allowedPrompts && input.allowedPrompts.length > 0) {
      this.manager.setAllowedPrompts(input.allowedPrompts as AllowedPrompt[]);
    }

    // 退出 plan mode（恢复原始权限模式）
    const restoredMode = this.manager.exit();

    const promptsSummary = (input.allowedPrompts ?? []).length > 0
      ? `\n\nRequested permissions:\n${(input.allowedPrompts ?? []).map(p => `  - ${p.tool}: ${p.prompt}`).join('\n')}`
      : '';

    return {
      content: `Plan mode exited. Implementation can now proceed (restored mode: ${restoredMode}).${promptsSummary}\n\nThe user should review and approve the plan before proceeding.`,
    };
  }
}
