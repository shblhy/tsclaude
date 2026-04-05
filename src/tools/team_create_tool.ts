/**
 * TeamCreateTool - 创建多 Agent 团队
 *
 * 对应 Claude Code 的 TeamCreateTool
 * 负责创建团队配置文件、初始化团队目录
 */
import type { Tool, ToolResult } from './base.js';
import { promises as fs } from 'fs';
import { join } from 'path';

export interface TeamCreateInput {
  team_name: string;
  description?: string;
  agent_type?: string;
}

export interface TeamCreateOutput {
  success: boolean;
  team_name: string;
  team_file_path: string;
  lead_agent_id: string;
}

export interface TeamMember {
  agentId: string;
  name: string;
  agentType?: string;
  joinedAt: number;
  tmuxPaneId: string;
  cwd: string;
  subscriptions: string[];
  isActive?: boolean;
}

export interface TeamConfig {
  name: string;
  description?: string;
  createdAt: number;
  leadAgentId: string;
  members: TeamMember[];
}

export class TeamCreateTool implements Tool {
  readonly name = 'TeamCreate';
  readonly description = 'Create a new team for coordinating multiple agents. Returns team configuration including team name, file path, and lead agent ID.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      team_name: {
        type: 'string' as const,
        description: 'Name for the new team to create.',
      },
      description: {
        type: 'string' as const,
        description: 'Team description/purpose.',
      },
      agent_type: {
        type: 'string' as const,
        description: 'Type/role of the team lead (e.g., "researcher", "test-runner"). Used for team file and inter-agent coordination.',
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
   * 清理团队名称：替换非字母数字字符为连字符，转小写
   */
  private sanitizeName(name: string): string {
    return name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
  }

  /**
   * 生成唯一团队名称
   */
  private async generateUniqueTeamName(baseName: string): Promise<string> {
    const sanitized = this.sanitizeName(baseName);
    const teamDir = join(this.teamsDir, sanitized);

    try {
      await fs.access(teamDir);
      // 团队已存在，生成唯一名称
      const timestamp = Date.now();
      return `${sanitized}-${timestamp}`;
    } catch {
      // 团队不存在，使用原名称
      return sanitized;
    }
  }

  /**
   * 格式化 Agent ID
   */
  private formatAgentId(agentName: string, teamName: string): string {
    return `${agentName}@${teamName}`;
  }

  async execute(input: Record<string, unknown>): Promise<ToolResult> {
    const { team_name, description, agent_type } = input as TeamCreateInput;

    // 验证输入
    if (!team_name || team_name.trim().length === 0) {
      return {
        content: JSON.stringify({ error: 'team_name is required and cannot be empty' }),
        isError: true,
      };
    }

    try {
      // 生成唯一团队名称
      const finalTeamName = await this.generateUniqueTeamName(team_name);
      const teamDir = join(this.teamsDir, finalTeamName);
      const configPath = join(teamDir, 'config.json');

      // 创建团队目录
      await fs.mkdir(teamDir, { recursive: true });

      // 生成 lead agent ID
      const leadAgentId = this.formatAgentId('team-lead', finalTeamName);
      const leadAgentType = agent_type || 'team-lead';

      // 创建团队配置
      const teamConfig: TeamConfig = {
        name: finalTeamName,
        description,
        createdAt: Date.now(),
        leadAgentId,
        members: [
          {
            agentId: leadAgentId,
            name: 'team-lead',
            agentType: leadAgentType,
            joinedAt: Date.now(),
            tmuxPaneId: '',
            cwd: process.cwd(),
            subscriptions: [],
          },
        ],
      };

      // 写入配置文件
      await fs.writeFile(configPath, JSON.stringify(teamConfig, null, 2), 'utf-8');

      const output: TeamCreateOutput = {
        success: true,
        team_name: finalTeamName,
        team_file_path: configPath,
        lead_agent_id: leadAgentId,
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

