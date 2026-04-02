/**
 * 第4层：工具层 - 工具注册表
 *
 * 对应 Claude Code 的 getTools() + Tool Registry
 * 负责工具注册、发现、Schema 序列化
 */
import type { Tool } from './base.js';
import type { Config } from '../infra/config.js';
import { ReadTool } from './read_tool.js';
import { BashTool } from './bash_tool.js';
import { WriteTool } from './write_tool.js';
import { EditTool } from './edit_tool.js';
import { GlobTool } from './glob_tool.js';
import { GrepTool } from './grep_tool.js';
import { NotebookEditTool } from './notebook_edit_tool.js';
import { WebFetchTool } from './web_fetch_tool.js';
import { ListFilesTool } from './listfiles_tool.js';
import { EnvTool } from './env_tool.js';
import { AskUserTool } from './askuser_tool.js';
import { TodoWriteTool } from './todowrite_tool.js';
import { SleepTool } from './sleep_tool.js';
import { BatchTool } from './batch_tool.js';
import { AgentTool } from './agent_tool.js';

export class ToolRegistry {
  private tools = new Map<string, Tool>();

  constructor(config: Config) {
    // 只读工具：始终注册
    this.register(new ReadTool());
    this.register(new GlobTool());
    this.register(new GrepTool());
    this.register(new WebFetchTool());
    this.register(new ListFilesTool());
    this.register(new EnvTool());
    this.register(new AskUserTool());
    this.register(new TodoWriteTool());
    this.register(new SleepTool());
    this.register(new AgentTool());
    // BatchTool：并行工具执行，通过 lookupTool 回调查找子工具
    this.register(new BatchTool((name) => this.get(name)));

    // 写操作工具：noTools 模式下不注册
    if (!config.noTools) {
      this.register(new BashTool());
      this.register(new WriteTool());
      this.register(new EditTool());
      this.register(new NotebookEditTool());
    }
  }

  register(tool: Tool): void {
    this.tools.set(tool.name, tool);
  }

  /** 动态注册 MCP 工具适配器（在 McpClient.connect() 后调用） */
  registerAll(tools: Tool[]): void {
    for (const t of tools) {
      this.tools.set(t.name, t);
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
    return count;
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

