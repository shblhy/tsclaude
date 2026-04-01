/**
 * 第3层：业务逻辑层 - MCP stdio 客户端
 *
 * 对应 Claude Code 的 src/services/mcp/McpClient.ts
 * 通过 JSON-RPC 2.0 与子进程通信，实现 Model Context Protocol
 *
 * 支持：
 * - initialize（握手）
 * - tools/list（发现工具）
 * - tools/call（调用工具）
 * - 工具以 mcp__{server}__{tool} 命名注入到 ToolRegistry
 */
import { spawn, ChildProcessWithoutNullStreams } from 'node:child_process';
import type { ToolResult } from '../tools/base.js';

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id: number;
  method: string;
  params?: unknown;
}

interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: number;
  result?: unknown;
  error?: { code: number; message: string };
}

interface McpToolDef {
  name: string;
  description?: string;
  inputSchema?: object;
}

export class McpClient {
  private proc: ChildProcessWithoutNullStreams | null = null;
  private nextId = 1;
  private pending = new Map<number, { resolve: (v: JsonRpcResponse) => void }>();
  private buffer = '';
  private serverName: string;
  private tools: McpToolDef[] = [];

  constructor(serverName: string) {
    this.serverName = serverName;
  }

  /** 启动 MCP 服务器进程并完成握手 */
  async connect(command: string, args: string[] = [], env?: Record<string, string>): Promise<void> {
    this.proc = spawn(command, args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { ...process.env, ...env },
    });

    this.proc.stdout.on('data', (chunk: Buffer) => {
      this.buffer += chunk.toString('utf-8');
      this.processBuffer();
    });

    this.proc.on('error', (err) => {
      console.error(`[mcp:${this.serverName}] 进程错误: ${err.message}`);
    });

    // initialize 握手
    await this.send('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: { tools: {} },
      clientInfo: { name: 'tsclaude', version: '1.0.0' },
    });

    // 发现工具列表
    const listRes = await this.send('tools/list', {});
    const rawTools = (listRes.result as { tools?: McpToolDef[] })?.tools ?? [];
    this.tools = rawTools;
  }

  /** 关闭 MCP 服务器进程 */
  disconnect(): void {
    this.proc?.kill();
    this.proc = null;
  }

  /** 获取已发现的工具列表（供 ToolRegistry 注入） */
  getTools(): McpToolDef[] {
    return this.tools;
  }

  /** 调用 MCP 工具 */
  async callTool(toolName: string, input: Record<string, unknown>): Promise<ToolResult> {
    try {
      const res = await this.send('tools/call', { name: toolName, arguments: input });
      if (res.error) {
        return { content: `MCP 错误: ${res.error.message}`, isError: true };
      }
      const result = res.result as { content?: Array<{ type: string; text?: string }> };
      const text = (result?.content ?? [])
        .filter(c => c.type === 'text')
        .map(c => c.text ?? '')
        .join('\n');
      return { content: text || '(无输出)', isError: false };
    } catch (e: any) {
      return { content: `调用失败: ${e.message}`, isError: true };
    }
  }

  /** 发送 JSON-RPC 请求，等待响应 */
  private send(method: string, params: unknown): Promise<JsonRpcResponse> {
    return new Promise((resolve, reject) => {
      if (!this.proc) {
        reject(new Error('MCP 进程未启动'));
        return;
      }
      const id = this.nextId++;
      const req: JsonRpcRequest = { jsonrpc: '2.0', id, method, params };
      this.pending.set(id, { resolve });

      const line = JSON.stringify(req) + '\n';
      this.proc.stdin.write(line, (err) => {
        if (err) {
          this.pending.delete(id);
          reject(err);
        }
      });

      // 超时保护
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          resolve({ jsonrpc: '2.0', id, error: { code: -32001, message: '请求超时' } });
        }
      }, 10000);
    });
  }

  /** 处理标准输出缓冲区中的 JSON-RPC 响应（按行分割） */
  private processBuffer(): void {
    const lines = this.buffer.split('\n');
    this.buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const msg = JSON.parse(trimmed) as JsonRpcResponse;
        if (msg.id !== undefined && this.pending.has(msg.id)) {
          this.pending.get(msg.id)!.resolve(msg);
          this.pending.delete(msg.id);
        }
      } catch {
        // 忽略非 JSON 输出
      }
    }
  }
}

/**
 * MCP 工具适配器 - 将 MCP 工具包装为 tsclaude Tool 接口
 * 工具名格式：mcp__{serverName}__{toolName}
 */
export class McpToolAdapter {
  readonly name: string;
  readonly description: string;
  readonly inputSchema: object;

  constructor(
    private client: McpClient,
    private serverName: string,
    private toolDef: McpToolDef,
  ) {
    this.name = `mcp__${serverName}__${toolDef.name}`;
    this.description = toolDef.description ?? `MCP 工具: ${toolDef.name}`;
    this.inputSchema = toolDef.inputSchema ?? { type: 'object', properties: {} };
  }

  isReadOnly(): boolean { return false; }
  isConcurrencySafe(): boolean { return false; }

  describeAction(input: Record<string, unknown>): string {
    return `MCP ${this.serverName}::${this.toolDef.name}(${JSON.stringify(input).slice(0, 60)})`;
  }

  execute(input: Record<string, unknown>): ToolResult {
    // 返回 Promise，QueryEngine 会 await 它
    return this.client.callTool(this.toolDef.name, input) as unknown as ToolResult;
  }
}
