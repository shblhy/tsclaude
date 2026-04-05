/**
 * TeamDeleteTool - 删除多 Agent 团队
 *
 * 对应 Claude Code 的 TeamDeleteTool
 * 负责清理团队目录、配置文件和任务数据
 */
import type { Tool, ToolResult } from './base.js';
import { promises as fs } from 'fs';
import { join } from 'path';
import type { TeamConfig } from './team_create_tool.js';

export interface TeamDeleteInput {
  team_name: string;
}

export interface TeamDeleteOutput {
  success: boolean;
  message: string;
  team_name?: string;
}

export class TeamDeleteTool implements Tool {
  readonly name = 'TeamDelete';
  readonly description = 'Clean up team and task directories when the swarm is complete. Removes team configuration, task data, and associated resources.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      team_name: {
        type: 'string' as const,
        description: 'Name of the team to delete.',
      },
    },
    required: ['team_name' as const],
  };

  constructor(private teamsDir: string) {}

  isReadOnly(): boolean {
    return false;
  }

  isConcurrencySafe(): boolean {
    return false;
  }

  /**
   * 读取团队配置文件
   */
  private async readTeamConfig(teamName: string): Promise<TeamConfig | null> {
    const configPath = join(this.teamsDir, teamName, 'config.json');
    try {
      const content = await fs.readFile(configPath, 'utf-8');
      return JSON.parse(content) as TeamConfig;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  /**
   * 检查是否有活跃成员（排除 team-lead）
   */
  private hasActiveMembers(config: TeamConfig): boolean {
    const nonLeadMembers = config.members.filter(m => m.name !== 'team-lead');
    const activeMembers = nonLeadMembers.filter(m => m.isActive !== false);
    return activeMembers.length > 0;
  }

  async execute(input: Record<string, unknown>): Promise<ToolResult> {
    const { team_name } = input as TeamDeleteInput;

    try {
      // 读取团队配置
      const config = await this.readTeamConfig(team_name);

      if (!config) {
        const output: TeamDeleteOutput = {
          success: true,
          message: `Team "${team_name}" not found, nothing to clean up`,
          team_name,
        };
        return {
          content: JSON.stringify(output),
          isError: false,
        };
      }

      // 检查活跃成员
      if (this.hasActiveMembers(config)) {
        const activeMembers = config.members
          .filter(m => m.name !== 'team-lead' && m.isActive !== false)
          .map(m => m.name)
          .join(', ');

        return {
          content: JSON.stringify({
            error: `Cannot delete team with active member(s): ${activeMembers}. Terminate teammates first before deleting the team.`
          }),
          isError: true,
        };
      }

      // 删除团队目录
      const teamDir = join(this.teamsDir, team_name);
      await fs.rm(teamDir, { recursive: true, force: true });

      const output: TeamDeleteOutput = {
        success: true,
        message: `Cleaned up directories and resources for team "${team_name}"`,
        team_name,
      };

      return {
        content: JSON.stringify(output),
        isError: false,
      };
    } catch (error) {
      return {
        content: JSON.stringify({ error: (error as Error).message }),
        isError: true,
      };
    }
  }
}

