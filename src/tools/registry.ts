/**
 * 第4层：工具层 - 工具注册表
 *
 * 对应 Claude Code 的 getTools() + Tool Registry
 * 负责工具注册、发现、Schema 序列化
 *
 * 新增：ToolSearch 集成，支持延迟加载和语义搜索
 */
import type { Tool } from './base.js';
import type { Config } from '../infra/config.js';
import { ToolSearch } from '../services/tool_search.js';
import { ReadTool } from './read_tool.js';
import { BashTool } from './bash_tool.js';
import { WriteTool } from './write_tool.js';
import { EditTool } from './edit_tool.js';
import { GlobTool } from './glob_tool.js';
import { GrepTool } from './grep_tool.js';
import { NotebookEditTool } from './notebook_edit_tool.js';
import { WebFetchTool } from './web_fetch_tool.js';
import { WebSearchTool } from './web_search_tool.js';
import { ListFilesTool } from './listfiles_tool.js';
import { EnvTool } from './env_tool.js';
import { AskUserTool } from './askuser_tool.js';
import { TodoWriteTool } from './todowrite_tool.js';
import { SleepTool } from './sleep_tool.js';
import { BatchTool } from './batch_tool.js';
import { AgentTool } from './agent_tool.js';
import { TaskCreateTool } from './task_create_tool.js';
import { TaskUpdateTool } from './task_update_tool.js';
import { TaskListTool } from './task_list_tool.js';
import { TaskGetTool } from './task_get_tool.js';
import { CronCreateTool } from './cron_create_tool.js';
import { CronDeleteTool } from './cron_delete_tool.js';
import { CronListTool } from './cron_list_tool.js';
import { EnterPlanModeTool } from './enter_plan_mode_tool.js';
import { ExitPlanModeTool } from './exit_plan_mode_tool.js';
import { PlanModeManager } from '../services/plan_mode_manager.js';
import { SendMessageTool } from './send_message_tool.js';
import { AgentMailbox } from '../services/agent_mailbox.js';
import { TeamCreateTool } from './team_create_tool.js';
import { TeamDeleteTool } from './team_delete_tool.js';
import { EnterWorktreeTool } from './enter_worktree_tool.js';
import { ExitWorktreeTool } from './exit_worktree_tool.js';
import { SkillTool } from './skill_tool.js';
import { tmpdir } from 'os';
import { join } from 'path';
import { homedir } from 'os';

export class ToolRegistry {
  private tools = new Map<string, Tool>();
  private search: ToolSearch | null = null;

  constructor(config: Config) {
    // Plan Mode 管理器（共享实例，供两个工具使用）
    const planModeManager = new PlanModeManager();
    // Agent 邮箱（共享实例）
    const agentMailbox = new AgentMailbox();
    // Teams 目录（用于团队管理）
    const teamsDir = join(tmpdir(), '.tsclaude', 'teams');
    // Worktree 工具（共享实例，ExitWorktree 需要访问 EnterWorktree 的会话）
    const enterWorktreeTool = new EnterWorktreeTool(process.cwd());
    const exitWorktreeTool = new ExitWorktreeTool(process.cwd(), enterWorktreeTool);
    // Skills 目录（用于技能系统）
    const skillsDir = join(homedir(), '.claude', 'skills');

    // 只读工具：始终注册
    this.register(new ReadTool());
    this.register(new GlobTool());
    this.register(new GrepTool());
    this.register(new WebFetchTool());
    this.register(new WebSearchTool());
    this.register(new ListFilesTool());
    this.register(new EnvTool());
    this.register(new AskUserTool());
    this.register(new TodoWriteTool());
    this.register(new SleepTool());
    this.register(new AgentTool());
    // Skill 工具：执行用户定义的技能
    this.register(new SkillTool(skillsDir));
    // Task 管理工具：任务创建、更新、列表、获取
    this.register(new TaskCreateTool());
    this.register(new TaskUpdateTool());
    this.register(new TaskListTool());
    this.register(new TaskGetTool());
    // Cron 调度工具：创建/删除/列出定时任务
    this.register(new CronCreateTool());
    this.register(new CronDeleteTool());
    this.register(new CronListTool());
    // Plan Mode 工具：进入/退出规划模式（共享 PlanModeManager 实例）
    this.register(new EnterPlanModeTool(planModeManager));
    this.register(new ExitPlanModeTool(planModeManager));
    // SendMessage 工具：Agent 间消息传递
    this.register(new SendMessageTool('tsclaude', agentMailbox));
    // Team 管理工具：创建/删除多 Agent 团队
    this.register(new TeamCreateTool(teamsDir));
    this.register(new TeamDeleteTool(teamsDir));
    // Worktree 工具：Git worktree 隔离开发
    this.register(enterWorktreeTool);
    this.register(exitWorktreeTool);
    // BatchTool：并行工具执行，通过 lookupTool 回调查找子工具
    this.register(new BatchTool((name) => this.get(name)));

    // 写操作工具：noTools 模式下不注册
    if (!config.noTools) {
      this.register(new BashTool());
      this.register(new WriteTool());
      this.register(new EditTool());
      this.register(new NotebookEditTool());
    }

    // 初始化工具搜索引擎
    this.search = new ToolSearch([...this.tools.values()]);
  }

  register(tool: Tool): void {
    this.tools.set(tool.name, tool);
    // 更新搜索引擎
    if (this.search) {
      this.search = new ToolSearch([...this.tools.values()]);
    }
  }

  /** 动态注册 MCP 工具适配器（在 McpClient.connect() 后调用） */
  registerAll(tools: Tool[]): void {
    for (const t of tools) {
      this.tools.set(t.name, t);
    }
    // 更新搜索引擎
    if (this.search) {
      this.search = new ToolSearch([...this.tools.values()]);
    }
  }

  get(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  names(): string[] {
    return [...this.tools.keys()];
  }

  /** 移除名称以指定前缀开头的所有工具（用于 MCP 断开时清理） */
  removeByPrefix(prefix: string): number {
    let count = 0;
    for (const name of [...this.tools.keys()]) {
      if (name.startsWith(prefix)) {
        this.tools.delete(name);
        count++;
      }
    }
    // 更新搜索引擎
    if (count > 0 && this.search) {
      this.search = new ToolSearch([...this.tools.values()]);
    }
    return count;
  }

  /**
   * 搜索工具（基于关键词）
   * 用于延迟加载场景：只返回相关工具
   */
  searchTools(query: string): Tool[] {
    if (!this.search) return [...this.tools.values()];
    return this.search.search(query);
  }

  /**
   * 获取工具搜索引擎
   */
  getSearch(): ToolSearch | null {
    return this.search;
  }

  /** 获取所有工具的详情列表 */
  list(): Array<{ name: string; description: string; readOnly: boolean; mcp: boolean }> {
    return [...this.tools.values()].map(t => ({
      name: t.name,
      description: t.description,
      readOnly: t.isReadOnly(),
      mcp: t.name.startsWith('mcp__'),
    }));
  }

  /** 序列化为 Anthropic API 的 tools 格式 */
  getSchema(): Array<{ name: string; description: string; input_schema: object }> {
    return [...this.tools.values()].map(t => ({
      name:         t.name,
      description:  t.description,
      input_schema: t.inputSchema,
    }));
  }
}

