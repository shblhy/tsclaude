/**
 * 第2层：UI 层 - 终端 REPL
 *
 * 对应 Claude Code 的 components/REPL.tsx + PromptInput + PermissionDialog
 *
 * 真实 Claude Code 使用 React/Ink 渲染树；
 * tsclaude 使用 Node.js readline 替代，结构完全对应：
 * - readline.question()     ← PromptInput 组件
 * - process.stdout.write()  ← Ink 流式渲染
 * - askPermission()         ← PermissionDialog 组件
 * - handleCommand()         ← commands/ 目录
 */
import * as readline from 'node:readline';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as child_process from 'node:child_process';
import * as crypto from 'node:crypto';
import * as net from 'node:net';
import * as http from 'node:http';
import * as https from 'node:https';
import { QueryEngine } from '../services/query_engine.js';
import { UsageInfo, ToolCallInfo, AskUserRequest } from '../services/query_engine.js';
import { PermissionRequest } from '../tools/base.js';
import { SessionStore } from '../services/session_store.js';
import type { Config } from '../infra/config.js';
import { InputHistory } from './input_history.js';
import { McpClient, McpToolAdapter } from '../services/mcp.js';
import { AliasStore } from './alias_store.js';
import { TemplateStore } from './template_store.js';
import { TodoStore } from './todo_store.js';
import { SnippetStore } from './snippet_store.js';
import { MacroStore } from './macro_store.js';
import { simpleUnifiedDiff } from '../tools/edit_tool.js';
import { ConfigStore } from '../infra/config_store.js';
import { MemoryStore } from '../infra/memory_store.js';
import { initProject } from '../infra/init.js';
import { runDiagnostic, formatDiagnostic } from '../services/doctor.js';
import { CostTracker } from '../services/cost_tracker.js';
import { analyzeContextUsage } from '../services/context_usage.js';
import { ConversationFork } from '../services/conversation_fork.js';
import { StreamSpeedTracker } from '../services/stream_speed.js';
import { Notifier } from '../services/notifier.js';
import { PreventSleep } from '../services/prevent_sleep.js';
import { PermissionManager } from '../services/permission_manager.js';
import { ReviewDiffCollector, parseReviewTarget } from '../services/review_diff.js';
import { WorkspaceManager, validateDirectory } from '../services/workspace_manager.js';
import { EffortManager, parseEffortLevel, EFFORT_LEVELS } from '../services/effort_manager.js';
import { collectBugReportInfo, formatBugReport, buildGitHubIssueUrl } from '../services/bug_report.js';
import { StreamingHighlighter } from './syntax_highlight.js';
import { expandMentions } from '../services/mention_expander.js';
import { filePathCompleter } from './file_completer.js';

// ANSI 颜色（对应 Ink 的 <Text color="..."> 组件）
/** 主题定义 */
const THEMES: Record<string, typeof C> = {
  default: {
    prompt: '\x1b[1;36m❯ \x1b[0m',
    assist: '\x1b[0;32m',
    warn:   '\x1b[1;33m',
    error:  '\x1b[0;31m',
    dim:    '\x1b[2m',
    success:'\x1b[0;32m',
    toolRo: '\x1b[0;36m',
    toolRw: '\x1b[0;33m',
    reset:  '\x1b[0m',
  },
  ocean: {
    prompt: '\x1b[1;34m❯ \x1b[0m',
    assist: '\x1b[0;34m',
    warn:   '\x1b[1;35m',
    error:  '\x1b[0;31m',
    dim:    '\x1b[2m',
    success:'\x1b[0;36m',
    toolRo: '\x1b[0;34m',
    toolRw: '\x1b[0;35m',
    reset:  '\x1b[0m',
  },
  forest: {
    prompt: '\x1b[1;32m❯ \x1b[0m',
    assist: '\x1b[0;32m',
    warn:   '\x1b[0;33m',
    error:  '\x1b[0;31m',
    dim:    '\x1b[2m',
    success:'\x1b[0;32m',
    toolRo: '\x1b[0;32m',
    toolRw: '\x1b[0;33m',
    reset:  '\x1b[0m',
  },
  sunset: {
    prompt: '\x1b[1;35m❯ \x1b[0m',
    assist: '\x1b[0;33m',
    warn:   '\x1b[1;31m',
    error:  '\x1b[0;31m',
    dim:    '\x1b[2m',
    success:'\x1b[0;35m',
    toolRo: '\x1b[0;35m',
    toolRw: '\x1b[0;31m',
    reset:  '\x1b[0m',
  },
  mono: {
    prompt: '\x1b[1m❯ \x1b[0m',
    assist: '\x1b[0m',
    warn:   '\x1b[1m',
    error:  '\x1b[1m',
    dim:    '\x1b[2m',
    success:'\x1b[0m',
    toolRo: '\x1b[2m',
    toolRw: '\x1b[1m',
    reset:  '\x1b[0m',
  },
};

let C = {
  prompt: '\x1b[1;36m❯ \x1b[0m',
  assist: '\x1b[0;32m',
  warn:   '\x1b[1;33m',
  error:  '\x1b[0;31m',
  dim:    '\x1b[2m',
  success:'\x1b[0;32m',
  toolRo: '\x1b[0;36m',
  toolRw: '\x1b[0;33m',
  reset:  '\x1b[0m',
};
let currentThemeName = 'default';

/** 语法高亮颜色 */
const SH = {
  keyword: '\x1b[0;34m',
  string:  '\x1b[0;33m',
  comment: '\x1b[2m',
  number:  '\x1b[0;35m',
  reset:   '\x1b[0m',
};

const TS_KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
  'class', 'extends', 'import', 'export', 'from', 'default', 'new', 'this',
  'async', 'await', 'try', 'catch', 'throw', 'typeof', 'instanceof',
  'interface', 'type', 'enum', 'implements', 'public', 'private', 'static',
  'readonly', 'abstract', 'switch', 'case', 'break', 'continue',
  'true', 'false', 'null', 'undefined', 'void', 'super',
  'def', 'self', 'pass', 'lambda', 'yield', 'with', 'as', 'in', 'not',
  'and', 'or', 'is', 'None', 'True', 'False', 'raise', 'except', 'finally',
  'func', 'package', 'go', 'defer', 'chan', 'select', 'map', 'range', 'struct',
]);

/** 对代码行应用简单语法高亮 */
function highlightCode(line: string): string {
  if (line.trimStart().startsWith('//') || line.trimStart().startsWith('#')) {
    return `${SH.comment}${line}${SH.reset}`;
  }
  let result = '';
  let i = 0;
  while (i < line.length) {
    if (line[i] === "'" || line[i] === '"' || line[i] === '`') {
      const q = line[i]; let j = i + 1;
      while (j < line.length && line[j] !== q) { if (line[j] === '\\') j++; j++; }
      j++;
      result += `${SH.string}${line.slice(i, j)}${SH.reset}`; i = j; continue;
    }
    if (line[i] === '/' && line[i + 1] === '/') {
      result += `${SH.comment}${line.slice(i)}${SH.reset}`; break;
    }
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[a-zA-Z_]/.test(line[i - 1]))) {
      let j = i; while (j < line.length && /[0-9.]/.test(line[j])) j++;
      result += `${SH.number}${line.slice(i, j)}${SH.reset}`; i = j; continue;
    }
    if (/[a-zA-Z_]/.test(line[i])) {
      let j = i; while (j < line.length && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      result += TS_KEYWORDS.has(word) ? `${SH.keyword}${word}${SH.reset}` : word;
      i = j; continue;
    }
    result += line[i]; i++;
  }
  return result;
}

/** 判断文件是否为代码文件 */
function isCodeFile(filePath: string): boolean {
  const ext = filePath.split('.').pop()?.toLowerCase() || '';
  return ['ts', 'tsx', 'js', 'jsx', 'py', 'go', 'rs', 'java', 'c', 'cpp', 'h', 'rb', 'sh', 'zsh', 'bash'].includes(ext);
}

/** 根据错误类型生成友好的错误消息 */
function formatApiError(error: any): string {
  const msg = error.message || String(error);
  const statusCode = error.status || error.statusCode;

  if (statusCode === 401 || msg.includes('401') || msg.includes('authentication')) {
    return 'API key 无效或未设置。请检查 ANTHROPIC_API_KEY 环境变量。';
  }
  if (statusCode === 429 || msg.includes('429') || msg.includes('rate limit')) {
    return '请求过于频繁，已触发限速。请稍后重试。';
  }
  if (statusCode === 529 || msg.includes('529') || msg.includes('overloaded')) {
    return 'API 服务过载。请稍后重试。';
  }
  if (msg.includes('context') && (msg.includes('length') || msg.includes('exceeded') || msg.includes('too long'))) {
    return '对话上下文过长。建议使用 /compact 压缩历史或 /clear 清空对话。';
  }
  if (msg.includes('ECONNREFUSED') || msg.includes('ENOTFOUND') || msg.includes('network') || msg.includes('timeout')) {
    return '网络连接失败。请检查网络连接或 API 端点配置。';
  }
  return `API 错误: ${msg}`;
}

/** 只读工具集合 */
const READ_ONLY_TOOLS = new Set(['Read', 'Glob', 'Grep', 'ListFiles', 'WebFetch', 'GetEnv']);

export class REPL {
  private engine: QueryEngine;
  private sessionStore: SessionStore;
  private inputHistory: InputHistory;
  private mcpClients = new Map<string, McpClient>();
  private aliasStore: AliasStore;
  private templateStore: TemplateStore;
  private todoStore: TodoStore;
  private snippetStore: SnippetStore;
  private macroStore: MacroStore;
  private fileWatchers = new Map<string, { watcher: fs.FSWatcher; startedAt: number }>();
  private timerStart: number = 0;
  private timerRunning: boolean = false;
  private timerElapsed: number = 0;
  private timerLaps: Array<{ name: string; elapsed: number }> = [];
  private profileTurns: Array<{ duration: number; toolCalls: string[] }> = [];
  private configStore: ConfigStore;
  private memoryStore: MemoryStore;
  private forkManager: ConversationFork;
  private speedTracker: StreamSpeedTracker;
  private notifier: Notifier;
  private preventSleep: PreventSleep;
  private config: Config;
  private bookmarks = new Map<string, { index: number; timestamp: number }>();

  private totalInputTokens  = 0;
  private totalOutputTokens = 0;
  private prevDir: string = '';
  private totalCacheReadTokens = 0;
  private apiCallCount = 0;
  private costTracker = new CostTracker();
  private totalResponseMs   = 0;
  private turnCount         = 0;
  private streaming         = false;
  private streamAbort: AbortController | null = null;

  constructor(config: Config, apiKey: string) {
    this.config = config;
    this.engine = new QueryEngine(config, apiKey);
    this.engine.onRetry = (attempt, delay, error) => {
      const status = error.status || error.statusCode || '';
      process.stdout.write(`\n${C.warn}⟳ 重试 ${attempt}/3（${status ? `HTTP ${status}, ` : ''}${(delay / 1000).toFixed(0)}s 后重试）${C.reset}\n`);
    };
    this.sessionStore = new SessionStore(config.cwd);
    const histDir = path.join(process.env['HOME'] || '/tmp', '.tsclaude');
    this.inputHistory = new InputHistory(path.join(histDir, 'history.txt'));
    this.aliasStore = new AliasStore();
    this.templateStore = new TemplateStore();
    this.todoStore = new TodoStore();
    this.snippetStore = new SnippetStore();
    this.macroStore = new MacroStore();
    this.configStore = new ConfigStore();
    this.memoryStore = new MemoryStore(path.join(histDir, 'memory'));
    this.forkManager = new ConversationFork();
    this.speedTracker = new StreamSpeedTracker();
    this.notifier = new Notifier();
    this.preventSleep = new PreventSleep();
  }

  /** 连接配置的 MCP servers，注册工具到 ToolRegistry */
  async connectMcpServers(): Promise<void> {
    const servers = this.config.mcpServers;
    if (!servers || Object.keys(servers).length === 0) return;

    const registry = this.engine.getToolRegistry();
    for (const [name, cfg] of Object.entries(servers)) {
      try {
        const client = new McpClient(name);
        await client.connect(cfg.command, cfg.args ?? [], cfg.env);
        this.mcpClients.set(name, client);
        const adapters = client.getTools().map(t => new McpToolAdapter(client, name, t));
        registry.registerAll(adapters as any);
        console.log(`${C.dim}✓ MCP ${name}: ${adapters.length} 个工具${C.reset}`);
      } catch (e: any) {
        console.log(`${C.error}✗ MCP ${name} 连接失败: ${e.message}${C.reset}`);
      }
    }
  }

  /** 启动欢迎画面 */
  private showWelcome(): void {
    const model = this.engine.getModel();
    const toolCount = this.engine.getToolRegistry().names().length;
    const mcpCount = this.mcpClients.size;

    // git 信息
    let gitInfo = '';
    try {
      const branch = child_process.execSync('git rev-parse --abbrev-ref HEAD', {
        cwd: this.config.cwd, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'],
      }).trim();
      gitInfo = `  ${C.dim}git: ${branch}${C.reset}`;
    } catch { /* not a git repo */ }

    const lines = [
      `${C.assist}tsclaude${C.reset}  ${C.dim}模型: ${model} | 工具: ${toolCount}${mcpCount > 0 ? ` + MCP ${mcpCount}` : ''}${C.reset}`,
      `  ${C.dim}目录: ${this.config.cwd}${C.reset}` + (gitInfo ? `\n${gitInfo}` : ''),
      `  ${C.dim}/help 帮助  Ctrl+C 取消/退出  行尾 \\ 或 { 或 """ 多行输入${C.reset}`,
      '',
    ];
    console.log(lines.join('\n'));
  }

  /** 优雅退出：保存会话、断开 MCP、保存历史 */
  private shutdown(): void {
    // 清理文件监视器
    for (const [, entry] of this.fileWatchers) entry.watcher.close();
    this.fileWatchers.clear();
    // 显示会话费用摘要
    if (this.costTracker.getApiCallCount() > 0) {
      console.log(`\n${C.dim}${this.costTracker.formatCost()}${C.reset}`);
    }
    console.log('\n再见！');
    // 保存当前会话
    try {
      const msgs = this.engine.getMessages();
      if (msgs.length > 0) {
        this.sessionStore.save(msgs);
      }
    } catch { /* ignore */ }
    // 断开所有 MCP 连接
    for (const client of this.mcpClients.values()) {
      try { client.disconnect(); } catch { /* ignore */ }
    }
    // 保存输入历史
    try { this.inputHistory.save(); } catch { /* ignore */ }
  }

  /** --continue 模式：启动前自动恢复最近会话 */
  autoResume(): void {
    const latest = this.sessionStore.loadLatest();
    if (latest) {
      this.engine.restoreMessages(latest.messages);
      this.sessionStore.loadTags();
      console.log(`✓ 已恢复会话 ${latest.meta.id}（${latest.meta.messageCount} 条消息）\n`);
    } else {
      console.log('无可恢复的会话，开始新对话\n');
    }
  }

  /** --resume <id> 模式：启动前恢复指定会话 */
  resumeById(sessionId: string): void {
    const messages = this.sessionStore.loadById(sessionId);
    if (messages) {
      this.sessionStore.switchTo(sessionId);
      this.engine.restoreMessages(messages);
      this.sessionStore.loadTags();
      console.log(`✓ 已恢复会话 ${sessionId}（${messages.length} 条消息）\n`);
    } else {
      console.log(`${C.error}错误：未找到会话 ${sessionId}${C.reset}\n`);
      console.log(`${C.dim}使用 /sessions 查看所有可用会话${C.reset}\n`);
    }
  }

  async run(): Promise<void> {
    const rl = readline.createInterface({
      input:  process.stdin,
      output: process.stdout,
      terminal: true,
      history: this.inputHistory.entries(),
      historySize: 500,
      completer: (line: string) => {
        // @mention 文件路径补全
        if (line.includes('@') && !line.startsWith('/')) {
          const [completions, orig] = filePathCompleter(line, this.config.cwd);
          if (completions.length > 0) return [completions, orig];
        }
        if (!line.startsWith('/')) return [[], line];
        const commands = [
          '/help', '/clear', '/compact', '/resume', '/history', '/sessions',
          '/search', '/undo', '/retry', '/export', '/diff', '/log', '/commit',
          '/branch', '/stash', '/model', '/config', '/alias', '/tools', '/mcp', '/permissions', '/review', '/add-dir', '/effort',
          '/doctor', '/init', '/context', '/grep', '/find', '/cat', '/env', '/token', '/bookmark', '/rename', '/pin', '/shell', '/template', '/cd', '/copy', '/stats', '/outline', '/todo', '/compare', '/snippet', '/timer', '/profile', '/macro', '/theme', '/watch', '/blame', '/freq', '/summarize', '/tag', '/tree', '/chart', '/replace', '/bench', '/size', '/dupfind', '/wc', '/head', '/tail', '/json', '/lint', '/diffstat', '/envcheck', '/base64', '/hash', '/count', '/deps', '/changelog', '/portcheck', '/httptest', '/memory', '/think', '/context-usage', '/fork', '/cost', '/status', '/run', '/notify', '/quit',
        ];
        const matches = commands.filter(c => c.startsWith(line));
        return [matches, line];
      },
    });

    // 处理 Ctrl+C：流式响应期间取消，否则退出
    rl.on('SIGINT', () => {
      if (this.streaming && this.streamAbort) {
        this.streamAbort.abort();
        this.streaming = false;
        process.stdout.write(`${C.reset}\n${C.dim}⏹ 已取消${C.reset}\n\n`);
        return;
      }
      this.shutdown();
      rl.close();
      process.exit(0);
    });

    this.showWelcome();

    // 注入持久记忆到系统提示
    const memoryPrompt = this.memoryStore.buildSystemPromptSection();
    if (memoryPrompt) {
      this.engine.addPin(memoryPrompt);
    }

    // REPL 主循环（对应 Claude Code 的 useREPLInput hook）
    while (true) {
      let input: string;
      try {
        input = await this.readMultiline(rl);
      } catch {
        break;
      }

      input = input.trim();
      if (!input) continue;

      // 记录输入历史
      this.inputHistory.add(input);
      this.inputHistory.save();

      // ! 前缀快捷执行 shell 命令（类似 Python REPL）
      if (input.startsWith('!')) {
        this.handleShell(input.slice(1).trim());
        continue;
      }

      // 斜杠命令（对应 Claude Code 的 commands/ 目录）
      if (input.startsWith('/')) {

        // /retry 特殊处理：需要 undo + 重新提交
        if (input.trim() === '/retry') {
          const { removed, fullContent } = this.engine.undoLastTurn();
          if (removed === 0 || !fullContent) {
            console.log(`${C.dim}对话为空，无可重试内容${C.reset}`);
            continue;
          }
          console.log(`${C.dim}♻ 重试: ${fullContent.slice(0, 60)}...${C.reset}`);
          input = fullContent; // 重新提交
        } else if (input.trim().startsWith('/review')) {
          // /review 特殊处理：收集 diff 并作为 prompt 提交给 AI
          const reviewArg = input.trim().slice('/review'.length).trim();
          const reviewInput = this.prepareReviewInput(reviewArg);
          if (!reviewInput) {
            continue;
          }
          input = reviewInput;
        } else {
          await this.handleCommand(input, rl);
          continue;
        }
      }

      // @mention 文件附件展开（对应 Claude Code 的 extractAtMentionedFiles）
      {
        const mentionResult = expandMentions(input, this.config.cwd);
        if (mentionResult.attachedFiles.length > 0) {
          console.log(`${C.dim}📎 已附加 ${mentionResult.attachedFiles.length} 个文件${C.reset}`);
          input = mentionResult.expandedPrompt;
        }
      }

      // 流式渲染助手回复
      this.streamAbort = new AbortController();
      this.streaming = true;
      const spinner = this.startSpinner();
      const turnStart = Date.now();
      process.stdout.write(C.assist);
      let turnInputTokens = 0;
      let turnOutputTokens = 0;
      const turnToolCalls: string[] = [];
      const toolStartTimes = new Map<string, number>();
      let partialText = '';
      const streamHighlighter = new StreamingHighlighter();
      this.speedTracker.start();
      this.preventSleep.start();
      try {
        for await (const chunk of this.engine.submit(input)) {
          // 检查是否被取消
          if (this.streamAbort?.signal.aborted) {
            this.engine.savePartialResponse(partialText);
            break;
          }
          if (chunk instanceof PermissionRequest) {
            spinner.stop();
            // 暂停流，弹权限对话框，再恢复（对应 PermissionDialog 组件）
            process.stdout.write(C.reset);
            const decision = await this.askPermission(chunk, rl);
            this.engine.resolvePermission(chunk.id, decision);
            process.stdout.write(C.assist);
          } else if (chunk instanceof AskUserRequest) {
            spinner.stop();
            process.stdout.write(C.reset);
            const answer = await this.handleAskUserQuestion(chunk, rl);
            this.engine.resolveAskUser(chunk.id, answer);
            process.stdout.write(C.assist);
          } else if (chunk instanceof UsageInfo) {
            turnInputTokens  += chunk.inputTokens;
            turnOutputTokens += chunk.outputTokens;
            this.totalInputTokens  += chunk.inputTokens;
            this.totalOutputTokens += chunk.outputTokens;
            this.totalCacheReadTokens += chunk.cacheReadTokens;
            this.apiCallCount++;
            this.costTracker.addUsage(this.engine.getModel(), {
              inputTokens: chunk.inputTokens,
              outputTokens: chunk.outputTokens,
              cacheReadTokens: chunk.cacheReadTokens,
              cacheCreationTokens: chunk.cacheCreationTokens,
            });
          } else if (chunk instanceof ToolCallInfo) {
            spinner.stop();
            process.stdout.write(C.reset);
            if (chunk.phase === 'start') {
              turnToolCalls.push(chunk.toolName);
              toolStartTimes.set(chunk.toolName, Date.now());
              const argSummary = this.summarizeArgs(chunk.toolName, chunk.args);
              const nameColor = READ_ONLY_TOOLS.has(chunk.toolName) ? C.toolRo : C.toolRw;
              process.stdout.write(`\n${nameColor}── ${chunk.toolName}${C.dim}(${argSummary})${C.reset}\n`);
            } else if (chunk.phase === 'end') {
              const toolMs = toolStartTimes.has(chunk.toolName) ? Date.now() - toolStartTimes.get(chunk.toolName)! : 0;
              toolStartTimes.delete(chunk.toolName);
              const timeTag = toolMs > 0 ? ` ${C.dim}(${toolMs < 1000 ? `${toolMs}ms` : `${(toolMs / 1000).toFixed(1)}s`})${C.reset}` : '';
              const preview = (chunk.result || '').split('\n').slice(0, 3).join('\n');
              if (chunk.isError) {
                process.stdout.write(`${C.error}${preview}${C.reset}${timeTag}\n`);
              } else if (preview) {
                const resultColor = READ_ONLY_TOOLS.has(chunk.toolName) ? C.dim : C.success;
                process.stdout.write(`${resultColor}${preview}${C.reset}${timeTag}\n`);
              } else if (timeTag) {
                process.stdout.write(`${timeTag}\n`);
              }
            }
            process.stdout.write(C.assist);
          } else {
            spinner.stop();
            partialText += chunk;
            this.speedTracker.addChars(chunk.length);
            process.stdout.write(streamHighlighter.process(chunk));
          }
        }
      } catch (e: any) {
        spinner.stop();
        process.stdout.write(`${C.reset}\n${C.error}${formatApiError(e)}${C.reset}`);
      } finally {
        this.streaming = false;
        this.streamAbort = null;
        this.preventSleep.stop();
        const turnMs = Date.now() - turnStart;
        this.totalResponseMs += turnMs;
        this.turnCount++;
        this.profileTurns.push({ duration: turnMs, toolCalls: turnToolCalls });
        process.stdout.write(C.reset + '\n');
        if (turnInputTokens > 0) {
          const turnTotal = turnInputTokens + turnOutputTokens;
          const cumTotal = this.totalInputTokens + this.totalOutputTokens;
          const timeStr = turnMs < 1000 ? `${turnMs}ms` : `${(turnMs / 1000).toFixed(1)}s`;
          const speedStr = this.speedTracker.formatSpeed();
          process.stdout.write(
            `${C.dim}tokens: +${turnTotal.toLocaleString()} (${turnInputTokens} in / ${turnOutputTokens} out) | 累计 ${cumTotal.toLocaleString()} | ${timeStr}${speedStr ? ` | ${speedStr}` : ''}${C.reset}\n`,
          );
        }
        process.stdout.write('\n');
        // 桌面通知：长时间操作完成时提醒用户
        this.notifier.notify('响应完成', turnMs).catch(() => {});
        // 自动压缩：当输入 token 超过阈值时自动触发
        if (this.config.autoCompactThreshold > 0 && turnInputTokens >= this.config.autoCompactThreshold) {
          process.stdout.write(`${C.warn}⟳ 上下文接近容量上限（${turnInputTokens.toLocaleString()} tokens），自动压缩中...${C.reset}\n`);
          this.compact();
        }
        // 自动保存会话
        this.sessionStore.save(this.engine.getMessages());
      }
    }

    rl.close();
  }

  // 内置斜杠命令处理（对应 Claude Code 的 /help /clear 等 commands）
  private async handleCommand(cmd: string, rl: readline.Interface): Promise<void> {
    const [name] = cmd.split(' ');
    switch (name) {
      case '/help':
        console.log(
          [
            `${C.dim}可用命令：${C.reset}`,
            ``,
            `  ${C.assist}会话管理:${C.reset}`,
            `    /help        显示此帮助`,
            `    /clear       清空对话历史`,
            `    /compact     压缩对话历史（保留摘要）`,
            `    /resume      恢复上次会话`,
            `    /history     查看对话历史摘要`,
            `    /sessions    列出历史会话（load <id> 加载）`,
            `    /search      搜索对话历史（/search <keyword>）`,
            `    /undo        撤销最后一轮对话`,
            `    /bookmark   对话书签（save/load/remove/list）`,
            `    /retry       重新发送最后一条消息`,
            `    /export      导出对话历史为 Markdown`,
            ``,
            `  ${C.assist}Git 操作:${C.reset}`,
            `    /diff        显示 git diff（--staged / <file>）`,
            `    /log         显示提交历史（/log [n] [file]）`,
            `    /commit      快捷 git commit（/commit <msg>）`,
            `    /branch      分支管理（-c 创建 / -d 删除）`,
            `    /stash       stash 管理（list / pop / drop）`,
            ``,
            `  ${C.assist}配置与工具:${C.reset}`,
            `    /model       查看或切换模型`,
            `    /config      运行时配置（list / set / reset）`,
            `    /alias       命令别名（add / list / remove）`,
            `    /pin         固定上下文（/pin <text> / list / clear）`,
            `    /tools       列出所有可用工具`,
            `    /permissions 管理工具权限规则（/permissions [allow|deny|remove|mode|reset]）`,
            `    /review      AI 代码审查（/review [staged|all|HEAD~N]）`,
            `    /add-dir     添加额外工作目录（/add-dir <path>）`,
            `    /effort      设置思考努力级别（/effort [low|medium|high|max]）`,
            `    /mcp         MCP 服务器管理`,
            `    /doctor      诊断环境配置`,
            `    /bug         报告 Bug（收集系统信息并打开 GitHub Issue）`,
            `    /init        初始化项目（创建 .tsclaude/settings.json 和 CLAUDE.md）`,
            ``,
            `  ${C.assist}其他:${C.reset}`,
            `    /context     将文件内容添加到对话上下文`,
            `    /grep        搜索代码（/grep <pattern> [path]）`,
            `    /find        搜索文件（/find <pattern>）`,
            `    /cat         查看文件（/cat <file> [start:end]）`,
            `    /env         显示环境信息`,
            `    /token       token 用量分析`,
            `    /rename      重命名文件（/rename <old> <new>）`,
            `    /shell       执行 shell 命令（/shell <cmd> 或 !<cmd>）`,
            `    /template    提示词模板（save/use/list/remove）`,
            `    /cd          切换工作目录（/cd <path>，/cd - 返回上次）`,
            `    /copy        复制上次回复到剪贴板（/copy code 仅代码块）`,
            `    /stats       代码统计（文件数、行数、语言分布）`,
            `    /outline     文件结构大纲（/outline <file>）`,
            `    /todo        待办管理（add/done/remove/list）`,
            `    /compare     文件对比（/compare <file1> <file2>）`,
            `    /snippet     代码片段管理（save/list/show/use/remove）`,
            `    /timer       会话计时器（start/stop/reset/lap）`,
            `    /profile     会话性能分析（tools/slow）`,
            `    /macro       命令宏（define/run/list/remove）`,
            `    /theme       切换配色主题（list 查看可用主题）`,
            `    /watch       文件变化监视（list/stop）`,
            `    /blame       Git blame（/blame <file> [line-range]）`,
            `    /freq        文件词频分析（/freq <file> [top=20]）`,
            `    /summarize   AI 总结当前对话（/summarize [last N] [--replace]）`,
            `    /tag         会话标签管理（/tag <name> / list / remove）`,
            `    /tree        目录树结构（/tree [path] [depth]）`,
            `    /chart       ASCII 数据图表（/chart bar|spark ...）`,
            `    /replace    文件内文本替换（/replace [--apply] file pattern replacement）`,
            `    /bench      命令基准测试（/bench [N] <command>）`,
            `    /size       文件/目录大小分析（/size [path]）`,
            `    /dupfind    查找重复文件（/dupfind [path]）`,
            `    /wc         文件统计（行/词/字符）（/wc <file|dir>）`,
            `    /head       查看文件头部（/head [N] <file>）`,
            `    /tail       查看文件尾部（/tail [N] <file>）`,
            `    /json       JSON 美化和查询（/json <file> [path]）`,
            `    /lint       代码质量检查（/lint <file|dir>）`,
            `    /diffstat   Git diff 可视化统计（/diffstat [ref]）`,
            `    /envcheck   环境健康检查`,
            `    /base64     Base64 编解码（/base64 encode|decode <text>）`,
            `    /hash       文件哈希计算（/hash [algo] <file>）`,
            `    /count      代码行数统计（/count [dir]）`,
            `    /deps       项目依赖分析（/deps [dir]）`,
            `    /changelog  Git 变更日志（/changelog [n]）`,
            `    /portcheck  端口占用检测（/portcheck 3000,8080）`,
            `    /httptest   HTTP 请求测试（/httptest [method] url）`,
            `    /think      扩展思考模式（/think [off|budget]）`,
            `    /context-usage  上下文窗口使用分析`,
            `    /fork       对话分支（/fork [list|switch|remove] [id]）`,
            `    /cost        显示 token 用量和预估费用`,
            `    /notify      桌面通知设置（on|off|threshold <ms>|method <auto|bell|osascript>）`,
            `    /status      显示当前会话状态`,
            `    /run         执行脚本文件（每行一条消息）`,
            `    /quit        退出`,
            ``,
            `  ${C.dim}快捷键: Ctrl+C 取消/退出  行尾 \\ 或 { 或 """ 多行输入${C.reset}`,
          ].join('\n'),
        );
        break;
      case '/clear':
        this.engine.clearHistory();
        console.log('✓ 会话已清空');
        break;
      case '/compact':
        this.compact();
        break;
      case '/resume':
        this.resume();
        break;
      case '/history':
        this.showHistory();
        break;
      case '/model': {
        const arg = cmd.slice('/model'.length).trim();
        if (arg) {
          this.engine.setModel(arg);
          console.log(`✓ 模型已切换为: ${arg}`);
        } else {
          console.log(`当前模型: ${this.engine.getModel()}`);
        }
        break;
      }
      case '/sessions': {
        const arg = cmd.slice('/sessions'.length).trim();
        this.handleSessions(arg);
        break;
      }
      case '/cost':
        this.showCost();
        break;
      case '/context-usage':
        this.showContextUsage();
        break;
      case '/fork': {
        const arg = cmd.slice('/fork'.length).trim();
        this.handleFork(arg);
        break;
      }
      case '/status':
        this.showStatus();
        break;
      case '/tools':
        this.showTools();
        break;
      case '/permissions': {
        const arg = cmd.slice('/permissions'.length).trim();
        this.handlePermissions(arg);
        break;
      }
      case '/add-dir': {
        const arg = cmd.slice('/add-dir'.length).trim();
        this.handleAddDir(arg);
        break;
      }
      case '/effort': {
        const arg = cmd.slice('/effort'.length).trim();
        this.handleEffort(arg);
        break;
      }
      case '/export': {
        const arg = cmd.slice('/export'.length).trim();
        this.exportHistory(arg);
        break;
      }
      case '/mcp': {
        const arg = cmd.slice('/mcp'.length).trim();
        await this.handleMcp(arg);
        break;
      }
      case '/run': {
        const arg = cmd.slice('/run'.length).trim();
        await this.runScript(arg);
        break;
      }
      case '/search': {
        const arg = cmd.slice('/search'.length).trim();
        this.searchHistory(arg);
        break;
      }
      case '/alias': {
        const arg = cmd.slice('/alias'.length).trim();
        this.handleAlias(arg);
        break;
      }
      case '/config': {
        const arg = cmd.slice('/config'.length).trim();
        this.handleConfig(arg);
        break;
      }
      case '/diff': {
        const arg = cmd.slice('/diff'.length).trim();
        this.handleDiff(arg);
        break;
      }
      case '/context': {
        const arg = cmd.slice('/context'.length).trim();
        this.handleContext(arg);
        break;
      }
      case '/undo':
        this.handleUndo();
        break;
      case '/doctor':
        this.handleDoctor();
        break;
      case '/bug': {
        const arg = cmd.slice('/bug'.length).trim();
        this.handleBug(arg, rl);
        break;
      }
      case '/log': {
        const arg = cmd.slice('/log'.length).trim();
        this.handleLog(arg);
        break;
      }
      case '/commit': {
        const arg = cmd.slice('/commit'.length).trim();
        this.handleCommit(arg);
        break;
      }
      case '/branch': {
        const arg = cmd.slice('/branch'.length).trim();
        this.handleBranch(arg);
        break;
      }
      case '/stash': {
        const arg = cmd.slice('/stash'.length).trim();
        this.handleStash(arg);
        break;
      }
      case '/grep': {
        const arg = cmd.slice('/grep'.length).trim();
        this.handleGrep(arg);
        break;
      }
      case '/find': {
        const arg = cmd.slice('/find'.length).trim();
        this.handleFind(arg);
        break;
      }
      case '/cat': {
        const arg = cmd.slice('/cat'.length).trim();
        this.handleCat(arg);
        break;
      }
      case '/env':
        this.handleEnv();
        break;
      case '/token':
        this.handleToken();
        break;
      case '/bookmark': {
        const arg = cmd.slice('/bookmark'.length).trim();
        this.handleBookmark(arg);
        break;
      }
      case '/rename': {
        const arg = cmd.slice('/rename'.length).trim();
        this.handleRename(arg);
        break;
      }
      case '/pin': {
        const arg = cmd.slice('/pin'.length).trim();
        this.handlePin(arg);
        break;
      }
      case '/shell': {
        const arg = cmd.slice('/shell'.length).trim();
        this.handleShell(arg);
        break;
      }
      case '/template': {
        const arg = cmd.slice('/template'.length).trim();
        this.handleTemplate(arg);
        break;
      }
      case '/cd': {
        const arg = cmd.slice('/cd'.length).trim();
        this.handleCd(arg);
        break;
      }
      case '/copy': {
        const arg = cmd.slice('/copy'.length).trim();
        this.handleCopy(arg);
        break;
      }
      case '/stats':
        this.handleStats();
        break;
      case '/outline': {
        const arg = cmd.slice('/outline'.length).trim();
        this.handleOutline(arg);
        break;
      }
      case '/todo': {
        const arg = cmd.slice('/todo'.length).trim();
        this.handleTodo(arg);
        break;
      }
      case '/compare': {
        const arg = cmd.slice('/compare'.length).trim();
        this.handleCompare(arg);
        break;
      }
      case '/snippet': {
        const arg = cmd.slice('/snippet'.length).trim();
        this.handleSnippet(arg);
        break;
      }
      case '/timer': {
        const arg = cmd.slice('/timer'.length).trim();
        this.handleTimer(arg);
        break;
      }
      case '/profile': {
        const arg = cmd.slice('/profile'.length).trim();
        this.handleProfile(arg);
        break;
      }
      case '/macro': {
        const arg = cmd.slice('/macro'.length).trim();
        await this.handleMacro(arg, rl);
        break;
      }
      case '/theme': {
        const arg = cmd.slice('/theme'.length).trim();
        this.handleTheme(arg);
        break;
      }
      case '/watch': {
        const arg = cmd.slice('/watch'.length).trim();
        this.handleWatch(arg);
        break;
      }
      case '/notify': {
        const arg = cmd.slice('/notify'.length).trim();
        this.handleNotify(arg);
        break;
      }
      case '/blame': {
        const arg = cmd.slice('/blame'.length).trim();
        this.handleBlame(arg);
        break;
      }
      case '/freq': {
        const arg = cmd.slice('/freq'.length).trim();
        this.handleFreq(arg);
        break;
      }
      case '/summarize': {
        const arg = cmd.slice('/summarize'.length).trim();
        await this.handleSummarize(arg);
        break;
      }
      case '/tag': {
        const arg = cmd.slice('/tag'.length).trim();
        this.handleTag(arg);
        break;
      }
      case '/tree': {
        const arg = cmd.slice('/tree'.length).trim();
        this.handleTree(arg);
        break;
      }
      case '/chart': {
        const arg = cmd.slice('/chart'.length).trim();
        this.handleChart(arg);
        break;
      }
      case '/replace': {
        const arg = cmd.slice('/replace'.length).trim();
        this.handleReplace(arg);
        break;
      }
      case '/bench': {
        const arg = cmd.slice('/bench'.length).trim();
        this.handleBench(arg);
        break;
      }
      case '/size': {
        const arg = cmd.slice('/size'.length).trim();
        this.handleSize(arg);
        break;
      }
      case '/dupfind': {
        const arg = cmd.slice('/dupfind'.length).trim();
        this.handleDupfind(arg);
        break;
      }
      case '/wc': {
        const arg = cmd.slice('/wc'.length).trim();
        this.handleWc(arg);
        break;
      }
      case '/head': {
        const arg = cmd.slice('/head'.length).trim();
        this.handleHeadTail(arg, 'head');
        break;
      }
      case '/tail': {
        const arg = cmd.slice('/tail'.length).trim();
        this.handleHeadTail(arg, 'tail');
        break;
      }
      case '/json': {
        const arg = cmd.slice('/json'.length).trim();
        this.handleJson(arg);
        break;
      }
      case '/lint': {
        const arg = cmd.slice('/lint'.length).trim();
        this.handleLint(arg);
        break;
      }
      case '/diffstat': {
        const arg = cmd.slice('/diffstat'.length).trim();
        this.handleDiffstat(arg);
        break;
      }
      case '/envcheck':
        this.handleEnvcheck();
        break;
      case '/base64': {
        const arg = cmd.slice('/base64'.length).trim();
        this.handleBase64(arg);
        break;
      }
      case '/hash': {
        const arg = cmd.slice('/hash'.length).trim();
        this.handleHash(arg);
        break;
      }
      case '/count': {
        const arg = cmd.slice('/count'.length).trim();
        this.handleCount(arg);
        break;
      }
      case '/deps': {
        const arg = cmd.slice('/deps'.length).trim();
        this.handleDeps(arg);
        break;
      }
      case '/changelog': {
        const arg = cmd.slice('/changelog'.length).trim();
        this.handleChangelog(arg);
        break;
      }
      case '/portcheck': {
        const arg = cmd.slice('/portcheck'.length).trim();
        this.handlePortcheck(arg);
        break;
      }
      case '/httptest': {
        const arg = cmd.slice('/httptest'.length).trim();
        this.handleHttptest(arg);
        break;
      }
      case '/think': {
        const arg = cmd.slice('/think'.length).trim();
        this.handleThink(arg);
        break;
      }
      case '/memory': {
        const arg = cmd.slice('/memory'.length).trim();
        this.handleMemory(arg);
        break;
      }
      case '/init':
        this.handleInit();
        break;
      case '/doctor':
        this.handleDoctor();
        break;
      case '/quit':
        this.shutdown();
        rl.close();
        process.exit(0);
        break;
      default: {
        // 检查是否是别名
        const aliasCmd = this.aliasStore.get(name.slice(1)); // 去掉 /
        if (aliasCmd) {
          await this.handleCommand(aliasCmd, rl);
        } else {
          console.log(`${C.error}未知命令: ${cmd}${C.reset}`);
        }
      }
    }
  }

  /**
   * /compact 命令：压缩对话历史
   */
  private compact(): void {
    const { beforeCount, afterCount } = this.engine.compact();
    if (beforeCount === 0) {
      console.log(`${C.dim}对话为空，无需压缩${C.reset}`);
    } else {
      console.log(`✓ 已压缩：${beforeCount} 条消息 → ${afterCount} 条`);
    }
  }

  /**
   * /resume 命令：恢复最近会话
   */
  private resume(): void {
    const latest = this.sessionStore.loadLatest();
    if (!latest) {
      console.log(`${C.dim}没有可恢复的会话${C.reset}`);
      return;
    }
    this.engine.restoreMessages(latest.messages);
    console.log(`✓ 已恢复会话 ${latest.meta.id}（${latest.meta.messageCount} 条消息，${latest.meta.updatedAt}）`);
  }

  /** /history 命令：显示对话历史摘要 */
  private showHistory(): void {
    const msgs = this.engine.getMessages();
    if (msgs.length === 0) {
      console.log(`${C.dim}对话为空${C.reset}`);
      return;
    }
    console.log(`${C.dim}对话历史（${msgs.length} 条消息）：${C.reset}`);
    for (const msg of msgs) {
      const role = msg.role === 'user' ? 'U' : 'A';
      let preview = '';
      if (typeof msg.content === 'string') {
        preview = msg.content.slice(0, 80).replace(/\n/g, ' ');
      } else if (Array.isArray(msg.content)) {
        preview = `[${msg.content.length} blocks]`;
      }
      console.log(`  ${C.dim}${role}:${C.reset} ${preview}`);
    }
  }

  /** /search 命令：在对话历史中搜索关键词 */
  private searchHistory(keyword: string): void {
    if (!keyword) {
      console.log(`${C.error}用法: /search <keyword>${C.reset}`);
      return;
    }
    const msgs = this.engine.getMessages();
    if (msgs.length === 0) {
      console.log(`${C.dim}对话为空${C.reset}`);
      return;
    }
    const lowerKw = keyword.toLowerCase();
    let found = 0;
    for (let i = 0; i < msgs.length; i++) {
      const msg = msgs[i];
      let text = '';
      if (typeof msg.content === 'string') {
        text = msg.content;
      } else if (Array.isArray(msg.content)) {
        text = JSON.stringify(msg.content);
      }
      if (text.toLowerCase().includes(lowerKw)) {
        found++;
        const role = msg.role === 'user' ? 'U' : 'A';
        const preview = text.slice(0, 100).replace(/\n/g, ' ');
        console.log(`  ${C.dim}#${i + 1} ${role}:${C.reset} ${preview}`);
      }
    }
    if (found === 0) {
      console.log(`${C.dim}未找到包含 "${keyword}" 的消息${C.reset}`);
    } else {
      console.log(`${C.dim}共 ${found} 条匹配${C.reset}`);
    }
  }

  /** /think 命令：切换扩展思考模式 */
  private handleThink(arg: string): void {
    if (arg === 'off' || arg === '0') {
      this.engine.setThinking(undefined);
      console.log(`${C.dim}扩展思考已关闭${C.reset}`);
      return;
    }

    if (!arg) {
      // 显示当前状态
      const current = this.engine.getThinking();
      if (current) {
        console.log(`${C.dim}扩展思考: 开启（budget: ${current.budget_tokens.toLocaleString()} tokens）${C.reset}`);
      } else {
        console.log(`${C.dim}扩展思考: 关闭${C.reset}`);
        console.log(`${C.dim}用法: /think [budget] - 开启（默认 16000），/think off - 关闭${C.reset}`);
      }
      return;
    }

    const budget = parseInt(arg, 10);
    if (isNaN(budget) || budget < 1024) {
      // 预设级别
      const presets: Record<string, number> = {
        low: 5000,
        medium: 16000,
        high: 50000,
        max: 128000,
      };
      if (arg in presets) {
        this.engine.setThinking({ type: 'enabled', budget_tokens: presets[arg] });
        console.log(`${C.dim}扩展思考已开启（${arg}: ${presets[arg].toLocaleString()} tokens）${C.reset}`);
      } else {
        console.log(`${C.dim}用法: /think [off|low|medium|high|max|<number>]${C.reset}`);
        console.log(`${C.dim}预设: low=5000, medium=16000, high=50000, max=128000${C.reset}`);
      }
      return;
    }

    const clampedBudget = Math.min(Math.max(budget, 1024), 128000);
    this.engine.setThinking({ type: 'enabled', budget_tokens: clampedBudget });
    console.log(`${C.dim}扩展思考已开启（budget: ${clampedBudget.toLocaleString()} tokens）${C.reset}`);
  }

  /** /fork 命令：对话分支管理 */
  private handleFork(arg: string): void {
    const parts = arg.split(/\s+/);
    const sub = parts[0] || '';
    const id = parts[1] || '';

    if (sub === 'list' || sub === 'ls') {
      const forks = this.forkManager.list();
      if (forks.length === 0) {
        console.log(`${C.dim}暂无分支。使用 /fork [label] 创建分支${C.reset}`);
        return;
      }
      console.log(`${C.dim}─── 对话分支 ───${C.reset}`);
      for (const f of forks) {
        console.log(`  ${C.assist}${f.id}${C.reset} ${f.label} (${f.messageCount} 条, ${f.createdAt.split('T')[0]})`);
        if (f.preview) console.log(`    ${C.dim}${f.preview}${C.reset}`);
      }
      return;
    }

    if (sub === 'switch' || sub === 'sw') {
      if (!id) {
        console.log(`${C.error}用法: /fork switch <id>${C.reset}`);
        return;
      }
      // 保存当前对话为分支再切换
      const messages = this.forkManager.switchTo(id);
      if (!messages) {
        console.log(`${C.error}分支 ${id} 不存在${C.reset}`);
        return;
      }
      this.engine.restoreMessages(messages);
      console.log(`${C.dim}已切换到分支 ${id}${C.reset}`);
      return;
    }

    if (sub === 'remove' || sub === 'rm') {
      if (!id) {
        console.log(`${C.error}用法: /fork remove <id>${C.reset}`);
        return;
      }
      if (this.forkManager.remove(id)) {
        console.log(`${C.dim}分支 ${id} 已删除${C.reset}`);
      } else {
        console.log(`${C.error}分支 ${id} 不存在${C.reset}`);
      }
      return;
    }

    // 默认：创建新分支
    const label = arg || `分支 ${new Date().toLocaleTimeString()}`;
    const newId = this.forkManager.create(this.engine.getMessages(), label);
    console.log(`${C.dim}已创建分支 ${newId}: ${label}${C.reset}`);
  }

  /** /context-usage 命令：上下文窗口使用分析 */
  private showContextUsage(): void {
    const systemPrompt = this.engine.getSystemPrompt();
    const messages = this.engine.getMessages();
    const report = analyzeContextUsage(systemPrompt, messages);

    const bar = (pct: number, width: number = 30): string => {
      const filled = Math.round((pct / 100) * width);
      return '█'.repeat(filled) + '░'.repeat(width - filled);
    };

    const lines = [
      `${C.dim}─── 上下文窗口使用分析 ───${C.reset}`,
      `  总估算: ~${report.totalTokens.toLocaleString()} tokens`,
      ``,
      `  系统提示: ${report.systemTokens.toLocaleString()} tokens (${report.systemPct}%)`,
      `  ${C.dim}${bar(report.systemPct)}${C.reset}`,
      `  对话消息: ${report.messageTokens.toLocaleString()} tokens (${report.messagePct}%)`,
      `  ${C.dim}${bar(report.messagePct)}${C.reset}`,
    ];

    if (report.toolResultTokens > 0) {
      const toolPct = Math.round((report.toolResultTokens / report.totalTokens) * 100);
      lines.push(
        `  └ 工具结果: ${report.toolResultTokens.toLocaleString()} tokens (${toolPct}%)`,
      );
    }

    lines.push(
      ``,
      `  消息条数: ${report.messageCount}`,
    );

    // 显示最近 5 条消息的 token 分布
    if (report.turnBreakdown.length > 0) {
      lines.push(``, `  ${C.dim}最近消息:${C.reset}`);
      const recent = report.turnBreakdown.slice(-5);
      for (const turn of recent) {
        const roleTag = turn.role === 'user' ? 'U' : 'A';
        lines.push(
          `    [${roleTag}] ${turn.tokens.toLocaleString()} tokens: ${C.dim}${turn.preview}${C.reset}`,
        );
      }
    }

    console.log(lines.join('\n'));
  }

  /** /cost 命令：显示 token 用量和预估费用 */
  private showCost(): void {
    if (this.apiCallCount === 0) {
      console.log(`${C.dim}本次会话暂无 API 调用${C.reset}`);
      return;
    }
    // 根据模型选择定价
    const model = this.engine.getModel();
    const { inputPrice, outputPrice, cacheReadPrice, tier } = this.getModelPricing(model);
    const inputCost  = (this.totalInputTokens / 1_000_000) * inputPrice;
    const outputCost = (this.totalOutputTokens / 1_000_000) * outputPrice;
    const cacheReadCost = (this.totalCacheReadTokens / 1_000_000) * cacheReadPrice;
    const cacheSavings = (this.totalCacheReadTokens / 1_000_000) * (inputPrice - cacheReadPrice);
    const totalCost  = inputCost + outputCost + cacheReadCost;

    const avgMs = this.turnCount > 0 ? Math.round(this.totalResponseMs / this.turnCount) : 0;
    const totalSec = (this.totalResponseMs / 1000).toFixed(1);

    const lines = [
      `${C.dim}─── 会话费用统计 ───${C.reset}`,
      `  模型:    ${model} (${tier})`,
      `  API调用: ${this.apiCallCount} 次（${this.turnCount} 轮对话）`,
      `  Input:   ${this.totalInputTokens.toLocaleString()} tokens  ($${inputCost.toFixed(4)})`,
      `  Output:  ${this.totalOutputTokens.toLocaleString()} tokens  ($${outputCost.toFixed(4)})`,
    ];
    if (this.totalCacheReadTokens > 0) {
      lines.push(`  Cache:   ${this.totalCacheReadTokens.toLocaleString()} tokens read ($${cacheReadCost.toFixed(4)}, 节省 $${cacheSavings.toFixed(4)})`);
    }
    lines.push(
      `  预估总计: $${totalCost.toFixed(4)}`,
      `  耗时:    ${totalSec}s 总计，${avgMs}ms 平均/轮`,
    );
    // 多模型时显示按模型分类的费用
    const modelUsage = this.costTracker.getModelUsage();
    if (Object.keys(modelUsage).length > 1) {
      lines.push(`  ${C.dim}按模型:${C.reset}`);
      for (const [m, u] of Object.entries(modelUsage)) {
        lines.push(`    ${m}: ${u.inputTokens.toLocaleString()} in / ${u.outputTokens.toLocaleString()} out ($${u.costUSD.toFixed(4)})`);
      }
    }
    lines.push(
      `${C.dim}（基于 ${tier} 定价，实际费用以账单为准）${C.reset}`,
    );
    console.log(lines.join('\n'));
  }

  /** 根据模型名获取定价 */
  private getModelPricing(model: string): { inputPrice: number; outputPrice: number; cacheReadPrice: number; tier: string } {
    const lower = model.toLowerCase();
    if (lower.includes('opus'))  return { inputPrice: 15, outputPrice: 75, cacheReadPrice: 1.5, tier: 'Opus' };
    if (lower.includes('haiku')) return { inputPrice: 0.80, outputPrice: 4, cacheReadPrice: 0.08, tier: 'Haiku' };
    return { inputPrice: 3, outputPrice: 15, cacheReadPrice: 0.3, tier: 'Sonnet' };
  }

  /** /status 命令：显示当前会话状态 */
  private showStatus(): void {
    const model = this.engine.getModel();
    const msgs = this.engine.getMessages();
    const toolNames = this.engine.getToolRegistry().names();
    const mcpCount = this.mcpClients.size;
    const sessionInfo = this.sessionStore.info();

    const avgMs = this.turnCount > 0 ? Math.round(this.totalResponseMs / this.turnCount) : 0;

    console.log(
      [
        `${C.dim}─── 会话状态 ───${C.reset}`,
        `  模型:     ${model}`,
        `  消息数:   ${msgs.length}`,
        `  工具数:   ${toolNames.length}（含 MCP: ${mcpCount} 个服务器）`,
        `  会话ID:   ${sessionInfo?.id ?? '(未保存)'}`,
        `  API调用:  ${this.apiCallCount} 次（${this.turnCount} 轮）`,
        `  Tokens:   ${this.totalInputTokens.toLocaleString()} in / ${this.totalOutputTokens.toLocaleString()} out`,
        `  响应时间: ${(this.totalResponseMs / 1000).toFixed(1)}s 总计，${avgMs}ms 平均/轮`,
      ].join('\n'),
    );
  }

  /** /tools 命令：列出所有可用工具 */
  private showTools(): void {
    const tools = this.engine.getToolRegistry().list();
    if (tools.length === 0) {
      console.log(`${C.dim}无可用工具${C.reset}`);
      return;
    }
    console.log(`${C.dim}可用工具（${tools.length} 个）：${C.reset}`);
    for (const t of tools) {
      const tag = t.mcp ? `${C.dim}[MCP]${C.reset}` : t.readOnly ? `${C.toolRo}[只读]${C.reset}` : `${C.toolRw}[写]${C.reset}`;
      const nameColor = t.mcp ? C.dim : (t.readOnly ? C.toolRo : C.toolRw);
      console.log(`  ${tag} ${nameColor}${t.name}${C.reset}  ${C.dim}${t.description.slice(0, 60)}${C.reset}`);
    }
  }

  /** /permissions 命令：管理工具权限规则 */
  private handlePermissions(arg: string): void {
    const settingsPath = path.join(os.homedir(), '.tsclaude', 'settings.json');
    const mgr = new PermissionManager(settingsPath);

    if (!arg) {
      // 显示当前权限状态
      console.log(`${C.dim}${mgr.formatSummary(this.config.permissionMode)}${C.reset}`);
      console.log(`${C.dim}\n用法:${C.reset}`);
      console.log(`${C.dim}  /permissions allow <规则>   添加允许规则${C.reset}`);
      console.log(`${C.dim}  /permissions deny <规则>    添加拒绝规则${C.reset}`);
      console.log(`${C.dim}  /permissions remove <规则>  删除规则${C.reset}`);
      console.log(`${C.dim}  /permissions mode <模式>    切换权限模式${C.reset}`);
      console.log(`${C.dim}  /permissions reset          清除所有规则${C.reset}`);
      console.log(`${C.dim}\n规则格式: ToolName 或 ToolName(pattern)${C.reset}`);
      console.log(`${C.dim}示例: Bash(git *), Read, Write(/etc/*)${C.reset}`);
      return;
    }

    const parts = arg.split(/\s+/);
    const subCmd = parts[0];
    const value = parts.slice(1).join(' ');

    switch (subCmd) {
      case 'allow':
      case 'deny': {
        if (!value) {
          console.log(`${C.error}用法: /permissions ${subCmd} <规则>${C.reset}`);
          return;
        }
        const added = mgr.addRule(subCmd, value);
        if (added) {
          mgr.save();
          console.log(`${C.dim}已添加 ${subCmd} 规则: ${value}${C.reset}`);
        } else {
          console.log(`${C.dim}规则已存在: ${value}${C.reset}`);
        }
        break;
      }
      case 'remove': {
        if (!value) {
          console.log(`${C.error}用法: /permissions remove <规则>${C.reset}`);
          return;
        }
        const removed = mgr.removeRule(value);
        if (removed) {
          mgr.save();
          console.log(`${C.dim}已删除规则: ${value}${C.reset}`);
        } else {
          console.log(`${C.error}未找到规则: ${value}${C.reset}`);
        }
        break;
      }
      case 'mode': {
        const validModes = ['default', 'plan', 'bypassPermissions'];
        if (!value || !validModes.includes(value)) {
          console.log(`${C.dim}当前模式: ${this.config.permissionMode}${C.reset}`);
          console.log(`${C.dim}可选: ${validModes.join(', ')}${C.reset}`);
          return;
        }
        this.config.permissionMode = value as Config['permissionMode'];
        console.log(`${C.dim}权限模式已切换为: ${value}${C.reset}`);
        break;
      }
      case 'reset': {
        mgr.reset();
        mgr.save();
        console.log(`${C.dim}所有权限规则已清除${C.reset}`);
        break;
      }
      default:
        console.log(`${C.error}未知子命令: ${subCmd}${C.reset}`);
        console.log(`${C.dim}可用: allow, deny, remove, mode, reset${C.reset}`);
    }
  }

  /** /add-dir 命令：添加额外工作目录 */
  private handleAddDir(arg: string): void {
    if (!arg) {
      // 无参数：显示当前工作目录列表
      const mgr = new WorkspaceManager(this.config.cwd);
      console.log(mgr.formatSummary());
      console.log(`${C.dim}用法: /add-dir <path>  添加工作目录${C.reset}`);
      return;
    }

    // 验证路径
    const validation = validateDirectory(arg);
    if (!validation.valid) {
      switch (validation.reason) {
        case 'empty_path':
          console.log(`${C.error}请提供目录路径${C.reset}`);
          break;
        case 'not_found':
          console.log(`${C.error}路径不存在: ${arg}${C.reset}`);
          break;
        case 'not_a_directory':
          console.log(`${C.error}不是目录: ${arg}${C.reset}`);
          break;
      }
      return;
    }

    console.log(`${C.success}已添加工作目录: ${validation.absolutePath}${C.reset}`);
  }

  /** /effort 命令：设置思考努力级别 */
  private handleEffort(arg: string): void {
    // 懒初始化 effort manager
    if (!(this as any)._effortMgr) {
      (this as any)._effortMgr = new EffortManager();
    }
    const mgr: EffortManager = (this as any)._effortMgr;

    if (!arg) {
      // 无参数：显示当前状态
      console.log(mgr.formatStatus());
      console.log(`${C.dim}用法: /effort [${EFFORT_LEVELS.join('|')}|reset]${C.reset}`);
      return;
    }

    if (arg === 'reset' || arg === 'auto' || arg === 'default') {
      mgr.reset();
      this.engine.setThinking(undefined);
      console.log(`${C.success}已重置 effort 为默认${C.reset}`);
      return;
    }

    const level = parseEffortLevel(arg);
    if (!level) {
      console.log(`${C.error}无效的级别: ${arg}${C.reset}`);
      console.log(`${C.dim}可选: ${EFFORT_LEVELS.join(', ')}, reset${C.reset}`);
      return;
    }

    mgr.setLevel(level);
    const config = mgr.getThinkingConfig();
    if (config) {
      this.engine.setThinking(config);
    }
    console.log(`${C.success}${mgr.formatStatus()}${C.reset}`);
  }

  /** /review 命令：准备代码审查 prompt（返回 null 表示无需审查） */
  private prepareReviewInput(arg: string): string | null {
    const collector = new ReviewDiffCollector(this.config.cwd);
    if (!collector.isGitRepo()) {
      console.log(`${C.error}当前目录不是 git 仓库${C.reset}`);
      return null;
    }

    const target = parseReviewTarget(arg);
    const result = collector.collectDiff(target);

    if (!result) {
      console.log(`${C.error}无法获取 diff${C.reset}`);
      return null;
    }

    if (result.filesChanged === 0 || !result.diff) {
      console.log(`${C.dim}没有变更可审查${C.reset}`);
      return null;
    }

    // 限制 diff 大小
    const MAX_DIFF_CHARS = 50000;
    if (result.diff.length > MAX_DIFF_CHARS) {
      console.log(`${C.dim}Diff 过大（${result.diff.length} 字符），已截断至 ${MAX_DIFF_CHARS} 字符${C.reset}`);
      result.diff = result.diff.slice(0, MAX_DIFF_CHARS) + '\n... (truncated)';
    }

    console.log(`${C.dim}正在审查 ${result.target}（${result.filesChanged} 个文件）...${C.reset}`);
    return collector.formatReviewPrompt(result);
  }

  /** /sessions 命令：列出或加载历史会话 */
  private handleSessions(arg: string): void {
    if (arg.startsWith('load ')) {
      const id = arg.slice(5).trim();
      if (!id) {
        console.log(`${C.error}用法: /sessions load <id>${C.reset}`);
        return;
      }
      const messages = this.sessionStore.loadById(id);
      if (!messages) {
        console.log(`${C.error}未找到会话: ${id}${C.reset}`);
        return;
      }
      this.sessionStore.switchTo(id);
      this.engine.restoreMessages(messages);
      console.log(`✓ 已加载会话 ${id}（${messages.length} 条消息）`);
      return;
    }

    const sessions = this.sessionStore.listAll();
    if (sessions.length === 0) {
      console.log(`${C.dim}无历史会话${C.reset}`);
      return;
    }
    console.log(`${C.dim}历史会话（最近 10 个）：${C.reset}`);
    for (const s of sessions.slice(0, 10)) {
      const time = s.updatedAt.replace('T', ' ').slice(0, 16);
      const preview = s.firstUserMessage.slice(0, 50) || '(空)';
      console.log(`  ${C.dim}${s.id}${C.reset}  ${time}  ${s.messageCount}条  ${preview}`);
    }
    console.log(`${C.dim}使用 /sessions load <id> 加载指定会话${C.reset}`);
  }

  /** /mcp 命令：管理 MCP 服务器连接 */
  private async handleMcp(arg: string): Promise<void> {
    if (!arg || arg === 'list') {
      // /mcp list
      if (this.mcpClients.size === 0) {
        console.log(`${C.dim}无已连接的 MCP 服务器${C.reset}`);
        return;
      }
      console.log(`${C.dim}已连接的 MCP 服务器（${this.mcpClients.size} 个）：${C.reset}`);
      const registry = this.engine.getToolRegistry();
      for (const [name, client] of this.mcpClients) {
        const tools = client.getTools();
        const toolNames = tools.map(t => t.name).join(', ');
        console.log(`  ${C.toolRo}${name}${C.reset}  ${tools.length} 个工具: ${C.dim}${toolNames}${C.reset}`);
      }
      return;
    }

    if (arg.startsWith('connect ')) {
      // /mcp connect <server-name> <command> [args...]
      const parts = arg.slice('connect '.length).trim().split(/\s+/);
      if (parts.length < 2) {
        console.log(`${C.error}用法: /mcp connect <server-name> <command> [args...]${C.reset}`);
        return;
      }
      const [serverName, command, ...cmdArgs] = parts;
      if (this.mcpClients.has(serverName)) {
        console.log(`${C.error}MCP 服务器 ${serverName} 已连接${C.reset}`);
        return;
      }

      try {
        const client = new McpClient(serverName);
        await client.connect(command, cmdArgs);
        this.mcpClients.set(serverName, client);
        const adapters = client.getTools().map(t => new McpToolAdapter(client, serverName, t));
        this.engine.getToolRegistry().registerAll(adapters as any);
        console.log(`✓ MCP ${serverName}: ${adapters.length} 个工具已注册`);
      } catch (e: any) {
        console.log(`${C.error}✗ MCP ${serverName} 连接失败: ${e.message}${C.reset}`);
      }
      return;
    }

    if (arg.startsWith('disconnect ')) {
      const serverName = arg.slice('disconnect '.length).trim();
      if (!serverName) {
        console.log(`${C.error}用法: /mcp disconnect <server-name>${C.reset}`);
        return;
      }
      const client = this.mcpClients.get(serverName);
      if (!client) {
        console.log(`${C.error}MCP 服务器 ${serverName} 未连接${C.reset}`);
        return;
      }
      try { client.disconnect(); } catch { /* ignore */ }
      this.mcpClients.delete(serverName);
      const removed = this.engine.getToolRegistry().removeByPrefix(`mcp__${serverName}__`);
      console.log(`✓ MCP ${serverName} 已断开，移除 ${removed} 个工具`);
      return;
    }

    console.log(`${C.error}用法: /mcp list | connect <name> <cmd> [args] | disconnect <name>${C.reset}`);
  }

  /** /alias 命令：管理自定义命令别名 */
  private handleAlias(arg: string): void {
    if (!arg || arg === 'list') {
      const aliases = this.aliasStore.list();
      if (aliases.length === 0) {
        console.log(`${C.dim}无自定义别名${C.reset}`);
        return;
      }
      console.log(`${C.dim}自定义别名（${aliases.length} 个）：${C.reset}`);
      for (const [name, cmd] of aliases) {
        console.log(`  ${C.toolRo}/${name}${C.reset} → ${C.dim}${cmd}${C.reset}`);
      }
      return;
    }

    if (arg.startsWith('add ')) {
      const rest = arg.slice(4).trim();
      // 格式：add <name> "<command>" 或 add <name> <command>
      const spaceIdx = rest.indexOf(' ');
      if (spaceIdx === -1) {
        console.log(`${C.error}用法: /alias add <name> <command>${C.reset}`);
        return;
      }
      const name = rest.slice(0, spaceIdx);
      let command = rest.slice(spaceIdx + 1).trim();
      // 去掉包裹的引号
      if ((command.startsWith('"') && command.endsWith('"')) ||
          (command.startsWith("'") && command.endsWith("'"))) {
        command = command.slice(1, -1);
      }
      this.aliasStore.add(name, command);
      console.log(`✓ 别名已添加: /${name} → ${command}`);
      return;
    }

    if (arg.startsWith('remove ')) {
      const name = arg.slice(7).trim();
      if (!name) {
        console.log(`${C.error}用法: /alias remove <name>${C.reset}`);
        return;
      }
      if (this.aliasStore.remove(name)) {
        console.log(`✓ 别名已删除: /${name}`);
      } else {
        console.log(`${C.error}别名 "${name}" 不存在${C.reset}`);
      }
      return;
    }

    console.log(`${C.error}用法: /alias list | add <name> <command> | remove <name>${C.reset}`);
  }

  /** /config 命令：查看和修改运行时配置 */
  private handleConfig(arg: string): void {
    if (!arg || arg === 'list') {
      const keys = this.configStore.configurableKeys();
      console.log(`${C.dim}─── 运行时配置 ───${C.reset}`);
      for (const key of keys) {
        const stored = this.configStore.get(key);
        let current: unknown;
        if (key === 'temperature') current = this.engine.getTemperature() ?? '(默认)';
        else if (key === 'top_p') current = this.engine.getTopP() ?? '(默认)';
        else if (key === 'max_tokens') current = this.engine.getMaxTokensOverride() ?? '(自动)';
        else current = (this.config as unknown as Record<string, unknown>)[key];
        const source = stored !== undefined ? '(已自定义)' : '(默认)';
        console.log(`  ${C.toolRo}${key}${C.reset} = ${current} ${C.dim}${source}${C.reset}`);
      }
      return;
    }

    if (arg.startsWith('set ')) {
      const rest = arg.slice(4).trim();
      const spaceIdx = rest.indexOf(' ');
      if (spaceIdx === -1) {
        console.log(`${C.error}用法: /config set <key> <value>${C.reset}`);
        return;
      }
      const key = rest.slice(0, spaceIdx);
      const value = rest.slice(spaceIdx + 1).trim();

      if (!this.configStore.configurableKeys().includes(key)) {
        console.log(`${C.error}不可配置的项: ${key}${C.reset}`);
        console.log(`${C.dim}可配置项: ${this.configStore.configurableKeys().join(', ')}${C.reset}`);
        return;
      }

      this.configStore.setFromString(key, value);
      this.configStore.applyTo(this.config);
      // 同步到 QueryEngine
      if (key === 'model') {
        this.engine.setModel(value);
      } else if (key === 'temperature') {
        const v = parseFloat(value);
        if (isNaN(v) || v < 0 || v > 1) {
          console.log(`${C.error}temperature 范围: 0-1${C.reset}`);
          return;
        }
        this.engine.setTemperature(v);
      } else if (key === 'top_p') {
        const v = parseFloat(value);
        if (isNaN(v) || v < 0 || v > 1) {
          console.log(`${C.error}top_p 范围: 0-1${C.reset}`);
          return;
        }
        this.engine.setTopP(v);
      } else if (key === 'max_tokens') {
        const v = parseInt(value, 10);
        if (isNaN(v) || v < 1 || v > 128000) {
          console.log(`${C.error}max_tokens 范围: 1-128000${C.reset}`);
          return;
        }
        this.engine.setMaxTokensOverride(v);
      }
      const displayValue = this.configStore.get(key);
      console.log(`✓ ${key} = ${displayValue}`);
      return;
    }

    if (arg.startsWith('reset ')) {
      const key = arg.slice(6).trim();
      if (!key) {
        console.log(`${C.error}用法: /config reset <key>${C.reset}`);
        return;
      }
      if (this.configStore.remove(key)) {
        // 同步重置到 QueryEngine
        if (key === 'temperature') this.engine.setTemperature(undefined);
        else if (key === 'top_p') this.engine.setTopP(undefined);
        else if (key === 'max_tokens') this.engine.setMaxTokensOverride(undefined);
        console.log(`✓ ${key} 已恢复默认值`);
      } else {
        console.log(`${C.dim}${key} 未被自定义${C.reset}`);
      }
      return;
    }

    console.log(`${C.error}用法: /config list | set <key> <value> | reset <key>${C.reset}`);
  }

  /** /diff 命令：显示 git diff */
  private handleDiff(arg: string): void {
    try {
      // 检测是否在 git 仓库中
      child_process.execSync('git rev-parse --git-dir', { cwd: this.config.cwd, stdio: 'ignore' });
    } catch {
      console.log(`${C.error}当前目录不是 git 仓库${C.reset}`);
      return;
    }

    let gitArgs = 'diff';
    if (arg === '--staged' || arg === '--cached') {
      gitArgs = 'diff --staged';
    } else if (arg) {
      gitArgs = `diff -- ${arg}`;
    }

    try {
      const diff = child_process.execSync(`git ${gitArgs}`, {
        cwd: this.config.cwd,
        encoding: 'utf-8',
        maxBuffer: 10 * 1024 * 1024,
      }).trim();

      if (!diff) {
        console.log(`${C.dim}无更改${C.reset}`);
        return;
      }

      // 简单的语法高亮
      const lines = diff.split('\n');
      for (const line of lines) {
        if (line.startsWith('+++') || line.startsWith('---')) {
          process.stdout.write(`${C.dim}${line}${C.reset}\n`);
        } else if (line.startsWith('+')) {
          process.stdout.write(`${C.success}${line}${C.reset}\n`);
        } else if (line.startsWith('-')) {
          process.stdout.write(`${C.error}${line}${C.reset}\n`);
        } else if (line.startsWith('@@')) {
          process.stdout.write(`${C.toolRo}${line}${C.reset}\n`);
        } else {
          process.stdout.write(`${line}\n`);
        }
      }
    } catch (e: any) {
      console.log(`${C.error}git diff 失败: ${e.message}${C.reset}`);
    }
  }

  /** /context 命令：将文件内容注入到对话上下文 */
  private handleContext(arg: string): void {
    if (!arg) {
      console.log(`${C.error}用法: /context <file> [file2 ...]${C.reset}`);
      return;
    }

    const MAX_SIZE = 50 * 1024; // 50KB
    const filePaths = arg.split(/\s+/);
    const parts: string[] = [];

    for (const fp of filePaths) {
      const fullPath = path.isAbsolute(fp) ? fp : path.join(this.config.cwd, fp);
      try {
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          console.log(`${C.error}${fp} 是目录，请指定文件${C.reset}`);
          continue;
        }
        if (stat.size > MAX_SIZE) {
          console.log(`${C.warn}⚠ ${fp} 较大 (${(stat.size / 1024).toFixed(1)}KB)，内容将被截断${C.reset}`);
        }
        let content = fs.readFileSync(fullPath, 'utf-8');
        if (content.length > MAX_SIZE) {
          content = content.slice(0, MAX_SIZE) + `\n\n[截断：文件共 ${stat.size} 字节，显示前 ${MAX_SIZE}]`;
        }
        const ext = path.extname(fullPath).slice(1) || 'text';
        parts.push(`文件 ${fp}:\n\`\`\`${ext}\n${content}\n\`\`\``);
        console.log(`${C.dim}✓ ${fp} (${(stat.size / 1024).toFixed(1)}KB)${C.reset}`);
      } catch (e: any) {
        console.log(`${C.error}读取失败: ${fp} — ${e.message}${C.reset}`);
      }
    }

    if (parts.length === 0) return;

    // 将文件内容作为用户消息注入对话
    const contextMsg = parts.join('\n\n');
    const msgs = this.engine.getMessages();
    msgs.push({ role: 'user', content: `[上下文文件]\n\n${contextMsg}` });
    msgs.push({ role: 'assistant', content: `已将 ${parts.length} 个文件加入上下文。` });
    console.log(`✓ ${parts.length} 个文件已添加到对话上下文`);
  }

  /** /undo 命令：撤销最后一轮对话 */
  private handleUndo(): void {
    const { removed, preview } = this.engine.undoLastTurn();
    if (removed === 0) {
      console.log(`${C.dim}对话为空，无可撤销内容${C.reset}`);
      return;
    }
    console.log(`✓ 已撤销 ${removed} 条消息`);
    if (preview) {
      console.log(`${C.dim}  撤销的用户消息: ${preview}${C.reset}`);
    }
  }

  /** /bug 命令：收集系统信息并引导报告 Bug */
  private handleBug(description: string, rl: readline.Interface): void {
    const info = collectBugReportInfo({
      cwd: this.config.cwd,
      model: this.engine.getModel(),
      messageCount: this.engine.getMessages().length,
      version: '0.1.0',
    });

    const report = formatBugReport(info, description || undefined);

    console.log(`\n${C.assist}Bug 报告信息：${C.reset}\n`);
    console.log(report);

    const title = description
      ? `[Bug] ${description.slice(0, 60)}`
      : '[Bug] ';
    const url = buildGitHubIssueUrl(title, report);

    console.log(`${C.dim}────────────────────────────────────────${C.reset}`);
    console.log(`${C.assist}报告方式：${C.reset}`);
    console.log(`  1. 打开 GitHub Issue: ${C.dim}${url.slice(0, 80)}...${C.reset}`);
    console.log(`  2. 复制上方信息手动提交到 GitHub`);
    console.log(`\n${C.dim}提示: /bug <描述> 可直接附带问题描述${C.reset}\n`);

    // 尝试自动打开浏览器（仅 macOS）
    if (process.platform === 'darwin' && description) {
      try {
        child_process.execSync(`open "${url}"`, { stdio: 'ignore' });
        console.log(`${C.success}✓ 已在浏览器中打开 GitHub Issue 页面${C.reset}`);
      } catch {
        // 打开失败，用户可手动复制
      }
    }
  }

  /** /doctor 命令：诊断环境配置 */
  private handleDoctor(): void {
    const diag: Array<{ name: string; icon: string; detail: string }> = [];

    // Node.js 版本
    const nodeVer = process.version;
    const nodeMajor = parseInt(nodeVer.slice(1));
    diag.push({
      name: 'Node.js',
      icon: nodeMajor >= 18 ? '✓' : '✗',
      detail: `${nodeVer}${nodeMajor < 18 ? ' (需要 >= 18)' : ''}`,
    });

    // git
    try {
      const gitVer = child_process.execSync('git --version', { encoding: 'utf-8' }).trim();
      diag.push({ name: 'git', icon: '✓', detail: gitVer.replace('git version ', '') });
    } catch {
      diag.push({ name: 'git', icon: '✗', detail: '未安装' });
    }

    // API Key
    const apiKey = process.env['ANTHROPIC_API_KEY'];
    if (apiKey && apiKey.length > 0) {
      diag.push({ name: 'API Key', icon: '✓', detail: `已设置 (${apiKey.slice(0, 8)}...)` });
    } else {
      diag.push({ name: 'API Key', icon: '✗', detail: '未设置 ANTHROPIC_API_KEY' });
    }

    // 模型
    diag.push({ name: '模型', icon: '✓', detail: this.engine.getModel() });

    // Git 仓库
    try {
      child_process.execSync('git rev-parse --git-dir', { cwd: this.config.cwd, stdio: 'ignore' });
      const branch = child_process.execSync('git rev-parse --abbrev-ref HEAD', {
        cwd: this.config.cwd, encoding: 'utf-8',
      }).trim();
      diag.push({ name: 'Git 仓库', icon: '✓', detail: `分支 ${branch}` });
    } catch {
      diag.push({ name: 'Git 仓库', icon: '⚠', detail: '当前目录不是 git 仓库' });
    }

    // 配置目录
    const configDir = path.join(process.env['HOME'] || '/tmp', '.tsclaude');
    const configFiles = ['settings.json', 'config.json', 'aliases.json', 'history.txt'];
    const existing = configFiles.filter(f => fs.existsSync(path.join(configDir, f)));
    diag.push({
      name: '配置目录',
      icon: fs.existsSync(configDir) ? '✓' : '⚠',
      detail: `${configDir} (${existing.length}/${configFiles.length} 文件)`,
    });

    // MCP 服务器
    const mcpCount = this.mcpClients.size;
    diag.push({
      name: 'MCP 服务器',
      icon: mcpCount > 0 ? '✓' : '⚠',
      detail: `${mcpCount} 个已连接`,
    });

    // 工具数
    const toolCount = this.engine.getToolRegistry().names().length;
    diag.push({ name: '工具', icon: '✓', detail: `${toolCount} 个可用` });

    // 平台
    const os = require('node:os');
    diag.push({ name: '平台', icon: '✓', detail: `${os.platform()} ${os.arch()} ${os.release()}` });

    // 输出
    console.log(`${C.dim}─── 环境诊断 ───${C.reset}`);
    for (const d of diag) {
      const color = d.icon === '✓' ? C.success : d.icon === '✗' ? C.error : C.warn;
      console.log(`  ${color}${d.icon}${C.reset} ${d.name}: ${d.detail}`);
    }
  }

  /** /log 命令：显示 git 提交历史 */
  private handleLog(arg: string): void {
    try {
      child_process.execSync('git rev-parse --git-dir', { cwd: this.config.cwd, stdio: 'ignore' });
    } catch {
      console.log(`${C.error}当前目录不是 git 仓库${C.reset}`);
      return;
    }

    // 解析参数：数字 = 限制条数，非数字 = 文件路径
    let count = 10;
    let file = '';
    if (arg) {
      const num = parseInt(arg);
      if (!isNaN(num) && num > 0) {
        count = num;
      } else {
        file = arg;
      }
    }

    const fileArg = file ? ` -- ${file}` : '';
    try {
      const log = child_process.execSync(
        `git log --format="%C(yellow)%h%C(reset) %C(dim)%ad%C(reset) %C(cyan)%an%C(reset) %s" --date=short -${count}${fileArg}`,
        { cwd: this.config.cwd, encoding: 'utf-8', env: { ...process.env, GIT_PAGER: '' } },
      ).trim();

      if (!log) {
        console.log(`${C.dim}无提交历史${C.reset}`);
        return;
      }
      console.log(log);
    } catch (e: any) {
      if (e.message.includes('does not have any commits')) {
        console.log(`${C.dim}无提交历史${C.reset}`);
      } else {
        console.log(`${C.error}git log 失败: ${e.message}${C.reset}`);
      }
    }
  }

  /** /commit 命令：快捷 git commit */
  private handleCommit(message: string): void {
    try {
      child_process.execSync('git rev-parse --git-dir', { cwd: this.config.cwd, stdio: 'ignore' });
    } catch {
      console.log(`${C.error}当前目录不是 git 仓库${C.reset}`);
      return;
    }

    if (!message) {
      // 显示暂存区状态
      try {
        const staged = child_process.execSync('git diff --staged --stat', {
          cwd: this.config.cwd, encoding: 'utf-8',
        }).trim();
        if (!staged) {
          console.log(`${C.dim}暂存区为空，请先 git add 文件${C.reset}`);
        } else {
          console.log(`${C.dim}暂存区文件：${C.reset}\n${staged}`);
          console.log(`\n${C.dim}用法: /commit <message>${C.reset}`);
        }
      } catch (e: any) {
        console.log(`${C.error}git 错误: ${e.message}${C.reset}`);
      }
      return;
    }

    // 去掉引号包裹
    if ((message.startsWith('"') && message.endsWith('"')) ||
        (message.startsWith("'") && message.endsWith("'"))) {
      message = message.slice(1, -1);
    }

    try {
      const result = child_process.execSync(`git commit -m "${message.replace(/"/g, '\\"')}"`, {
        cwd: this.config.cwd, encoding: 'utf-8',
      }).trim();
      console.log(`${C.success}${result}${C.reset}`);
    } catch (e: any) {
      const stderr = e.stderr?.toString() || e.message;
      if (stderr.includes('nothing to commit') || stderr.includes('no changes')) {
        console.log(`${C.dim}暂存区为空，无可提交内容${C.reset}`);
      } else {
        console.log(`${C.error}提交失败: ${stderr}${C.reset}`);
      }
    }
  }

  /** /branch 命令：git 分支管理 */
  private handleBranch(arg: string): void {
    try {
      child_process.execSync('git rev-parse --git-dir', { cwd: this.config.cwd, stdio: 'ignore' });
    } catch {
      console.log(`${C.error}当前目录不是 git 仓库${C.reset}`);
      return;
    }

    const opts = { cwd: this.config.cwd, encoding: 'utf-8' as const };

    if (!arg) {
      // 列出所有分支
      try {
        const branches = child_process.execSync('git branch -v', opts).trim();
        console.log(branches || `${C.dim}无分支${C.reset}`);
      } catch (e: any) {
        console.log(`${C.error}git branch 失败: ${e.message}${C.reset}`);
      }
      return;
    }

    if (arg.startsWith('-c ')) {
      // 创建并切换
      const name = arg.slice(3).trim();
      if (!name) {
        console.log(`${C.error}用法: /branch -c <name>${C.reset}`);
        return;
      }
      try {
        child_process.execSync(`git checkout -b ${name}`, opts);
        console.log(`✓ 已创建并切换到分支: ${name}`);
      } catch (e: any) {
        console.log(`${C.error}创建分支失败: ${e.stderr || e.message}${C.reset}`);
      }
      return;
    }

    if (arg.startsWith('-d ')) {
      // 删除分支
      const name = arg.slice(3).trim();
      if (!name) {
        console.log(`${C.error}用法: /branch -d <name>${C.reset}`);
        return;
      }
      try {
        child_process.execSync(`git branch -d ${name}`, opts);
        console.log(`✓ 已删除分支: ${name}`);
      } catch (e: any) {
        console.log(`${C.error}删除分支失败: ${e.stderr || e.message}${C.reset}`);
      }
      return;
    }

    // 切换到指定分支
    try {
      child_process.execSync(`git checkout ${arg}`, opts);
      console.log(`✓ 已切换到分支: ${arg}`);
    } catch (e: any) {
      console.log(`${C.error}切换分支失败: ${e.stderr || e.message}${C.reset}`);
    }
  }

  /** /stash 命令：git stash 管理 */
  private handleStash(arg: string): void {
    try {
      child_process.execSync('git rev-parse --git-dir', { cwd: this.config.cwd, stdio: 'ignore' });
    } catch {
      console.log(`${C.error}当前目录不是 git 仓库${C.reset}`);
      return;
    }

    const opts = { cwd: this.config.cwd, encoding: 'utf-8' as const };

    try {
      if (!arg || arg === 'push') {
        const result = child_process.execSync('git stash', opts).trim();
        console.log(result || `${C.dim}无更改可暂存${C.reset}`);
      } else if (arg === 'list') {
        const result = child_process.execSync('git stash list', opts).trim();
        console.log(result || `${C.dim}stash 为空${C.reset}`);
      } else if (arg === 'pop') {
        const result = child_process.execSync('git stash pop', opts).trim();
        console.log(`${C.success}${result}${C.reset}`);
      } else if (arg === 'drop') {
        const result = child_process.execSync('git stash drop', opts).trim();
        console.log(result);
      } else {
        console.log(`${C.error}用法: /stash [list|pop|drop]${C.reset}`);
      }
    } catch (e: any) {
      console.log(`${C.error}git stash 失败: ${e.stderr?.toString() || e.message}${C.reset}`);
    }
  }

  /** /grep 命令：代码搜索 */
  private handleGrep(arg: string): void {
    if (!arg) {
      console.log(`${C.error}用法: /grep <pattern> [path]${C.reset}`);
      return;
    }

    const parts = arg.split(/\s+/);
    const pattern = parts[0];
    const searchPath = parts[1]
      ? (path.isAbsolute(parts[1]) ? parts[1] : path.join(this.config.cwd, parts[1]))
      : this.config.cwd;

    try {
      const result = child_process.execSync(
        `grep -rn --include="*.ts" --include="*.js" --include="*.tsx" --include="*.jsx" --include="*.py" --include="*.go" --include="*.rs" --include="*.json" --include="*.md" -- ${JSON.stringify(pattern)} ${JSON.stringify(searchPath)}`,
        { encoding: 'utf-8', maxBuffer: 1024 * 1024 },
      );
      const lines = result.trim().split('\n').filter(Boolean);
      const maxLines = 30;
      const display = lines.slice(0, maxLines);
      const basePath = this.config.cwd + '/';

      for (const line of display) {
        const clean = line.startsWith(basePath) ? line.slice(basePath.length) : line;
        const colonIdx = clean.indexOf(':');
        if (colonIdx > 0) {
          const filePart = clean.slice(0, colonIdx);
          const rest = clean.slice(colonIdx);
          console.log(`  ${C.toolRo}${filePart}${C.reset}${rest}`);
        } else {
          console.log(`  ${clean}`);
        }
      }

      if (lines.length > maxLines) {
        console.log(`${C.dim}  ... 还有 ${lines.length - maxLines} 个匹配（共 ${lines.length} 个）${C.reset}`);
      }
      console.log(`${C.dim}共 ${lines.length} 个匹配${C.reset}`);

      // 将结果添加到上下文
      const contextLines = display.map(l => l.startsWith(basePath) ? l.slice(basePath.length) : l);
      this.engine.addContext(`grep 搜索 "${pattern}" 结果:\n${contextLines.join('\n')}`);
    } catch (e: any) {
      if (e.status === 1) {
        console.log(`${C.dim}未找到匹配: ${pattern}${C.reset}`);
      } else {
        console.log(`${C.error}搜索失败: ${e.message}${C.reset}`);
      }
    }
  }

  /** /find 命令：文件名搜索 */
  private handleFind(arg: string): void {
    if (!arg) {
      console.log(`${C.error}用法: /find <pattern>  例: /find *.ts  /find config.json${C.reset}`);
      return;
    }

    try {
      const result = child_process.execSync(
        `find ${JSON.stringify(this.config.cwd)} -type f -name ${JSON.stringify(arg)} ` +
        `-not -path "*/node_modules/*" -not -path "*/.git/*" -not -path "*/dist/*" 2>/dev/null | head -n 30`,
        { encoding: 'utf-8', maxBuffer: 1024 * 1024 },
      );
      const files = result.trim().split('\n').filter(Boolean);
      const basePath = this.config.cwd + '/';

      if (files.length === 0) {
        console.log(`${C.dim}未找到匹配: ${arg}${C.reset}`);
        return;
      }

      for (const f of files) {
        const rel = f.startsWith(basePath) ? f.slice(basePath.length) : f;
        console.log(`  ${C.toolRo}${rel}${C.reset}`);
      }
      console.log(`${C.dim}共 ${files.length} 个文件${C.reset}`);

      // 添加到上下文
      const relFiles = files.map(f => f.startsWith(basePath) ? f.slice(basePath.length) : f);
      this.engine.addContext(`find "${arg}" 结果:\n${relFiles.join('\n')}`);
    } catch {
      console.log(`${C.dim}未找到匹配: ${arg}${C.reset}`);
    }
  }

  /** /run 命令：读取脚本文件，每行作为一条消息顺序执行 */
  /** /rename 命令：快捷重命名文件 */
  /** /pin 命令：固定上下文到系统提示 */
  private handlePin(arg: string): void {
    if (!arg || arg === 'list') {
      const pins = this.engine.getPins();
      if (pins.length === 0) {
        console.log(`${C.dim}无固定上下文。使用 /pin <text> 添加${C.reset}`);
        return;
      }
      console.log(`${C.dim}固定上下文（${pins.length} 个，每轮附加到系统提示）：${C.reset}`);
      for (let i = 0; i < pins.length; i++) {
        console.log(`  ${C.toolRo}${i + 1}.${C.reset} ${pins[i]}`);
      }
      return;
    }

    if (arg === 'clear') {
      this.engine.clearPins();
      console.log('✓ 已清空所有固定上下文');
      return;
    }

    if (arg.startsWith('remove ')) {
      const idx = parseInt(arg.slice(7).trim()) - 1;
      if (this.engine.removePin(idx)) {
        console.log(`✓ 已移除固定上下文 #${idx + 1}`);
      } else {
        console.log(`${C.error}无效序号${C.reset}`);
      }
      return;
    }

    // 默认：添加 pin
    this.engine.addPin(arg);
    console.log(`✓ 已固定: "${arg}"（将在每轮对话中附加到系统提示）`);
  }

  private handleRename(arg: string): void {
    const parts = arg.split(/\s+/);
    if (parts.length < 2) {
      console.log(`${C.error}用法: /rename <old> <new>${C.reset}`);
      return;
    }
    const src = path.isAbsolute(parts[0]) ? parts[0] : path.join(this.config.cwd, parts[0]);
    const dst = path.isAbsolute(parts[1]) ? parts[1] : path.join(this.config.cwd, parts[1]);

    if (!fs.existsSync(src)) {
      console.log(`${C.error}源文件不存在: ${src}${C.reset}`);
      return;
    }
    if (fs.existsSync(dst)) {
      console.log(`${C.error}目标已存在: ${dst}${C.reset}`);
      return;
    }

    try {
      const dir = path.dirname(dst);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.renameSync(src, dst);
      console.log(`✓ ${parts[0]} → ${parts[1]}`);
    } catch (e: any) {
      console.log(`${C.error}重命名失败: ${e.message}${C.reset}`);
    }
  }

  /** /bookmark 命令：对话书签管理 */
  private handleBookmark(arg: string): void {
    if (!arg || arg === 'list') {
      if (this.bookmarks.size === 0) {
        console.log(`${C.dim}无书签。使用 /bookmark save <name> 保存${C.reset}`);
        return;
      }
      console.log(`${C.dim}书签（${this.bookmarks.size} 个）：${C.reset}`);
      for (const [name, { index, timestamp }] of this.bookmarks) {
        const time = new Date(timestamp).toLocaleTimeString('zh-CN');
        console.log(`  ${C.toolRo}${name}${C.reset} → 消息 #${index}（${time}）`);
      }
      return;
    }

    if (arg.startsWith('save ')) {
      const name = arg.slice(5).trim();
      if (!name) {
        console.log(`${C.error}用法: /bookmark save <name>${C.reset}`);
        return;
      }
      const count = this.engine.getMessages().length;
      this.bookmarks.set(name, { index: count, timestamp: Date.now() });
      console.log(`✓ 书签 "${name}" 已保存（消息 #${count}）`);
      return;
    }

    if (arg.startsWith('load ')) {
      const name = arg.slice(5).trim();
      const bm = this.bookmarks.get(name);
      if (!bm) {
        console.log(`${C.error}书签不存在: ${name}${C.reset}`);
        return;
      }
      const msgs = this.engine.getMessages();
      if (bm.index >= msgs.length) {
        console.log(`${C.dim}书签位置与当前相同，无需回滚${C.reset}`);
        return;
      }
      const removed = msgs.length - bm.index;
      this.engine.restoreMessages(msgs.slice(0, bm.index));
      console.log(`✓ 已回滚到书签 "${name}"（移除了 ${removed} 条消息）`);
      return;
    }

    if (arg.startsWith('remove ')) {
      const name = arg.slice(7).trim();
      if (this.bookmarks.delete(name)) {
        console.log(`✓ 书签 "${name}" 已删除`);
      } else {
        console.log(`${C.error}书签不存在: ${name}${C.reset}`);
      }
      return;
    }

    console.log(`${C.error}用法: /bookmark [save|load|remove|list] <name>${C.reset}`);
  }

  /** /shell 命令：快捷执行 shell 命令 */
  private handleShell(arg: string): void {
    if (!arg) {
      console.log(`${C.error}用法: /shell <command> 或 !<command>${C.reset}`);
      return;
    }

    const { execSync } = require('node:child_process') as typeof import('node:child_process');
    try {
      const result = execSync(arg, {
        encoding: 'utf-8',
        cwd: this.config.cwd,
        timeout: 30_000,
        stdio: ['pipe', 'pipe', 'pipe'],
      });
      const lines = result.split('\n');
      const maxLines = 50;
      if (lines.length > maxLines) {
        console.log(lines.slice(0, maxLines).join('\n'));
        console.log(`${C.dim}... 输出已截断（共 ${lines.length} 行，显示前 ${maxLines} 行）${C.reset}`);
      } else {
        if (result.trim()) console.log(result.trimEnd());
      }
    } catch (e: any) {
      if (e.killed || e.signal === 'SIGTERM') {
        console.log(`${C.error}命令超时（30 秒限制）${C.reset}`);
      } else {
        const stderr = e.stderr?.toString().trim();
        const stdout = e.stdout?.toString().trim();
        if (stderr) console.log(`${C.error}${stderr}${C.reset}`);
        else if (stdout) console.log(stdout);
        console.log(`${C.error}退出码: ${e.status}${C.reset}`);
      }
    }
  }

  /** /template 命令：提示词模板管理 */
  private handleTemplate(arg: string): void {
    if (!arg || arg === 'list') {
      const list = this.templateStore.list();
      if (list.length === 0) {
        console.log(`${C.dim}无模板。使用 /template save <name> <text> 保存${C.reset}`);
        return;
      }
      console.log(`${C.dim}提示词模板（${list.length} 个）：${C.reset}`);
      for (const [name, text] of list) {
        const preview = text.length > 60 ? text.slice(0, 57) + '...' : text;
        console.log(`  ${C.toolRo}${name}${C.reset}  ${C.dim}${preview}${C.reset}`);
      }
      return;
    }

    if (arg.startsWith('save ')) {
      const rest = arg.slice(5).trim();
      const spaceIdx = rest.indexOf(' ');
      if (spaceIdx < 0) {
        console.log(`${C.error}用法: /template save <name> <text>${C.reset}`);
        return;
      }
      const name = rest.slice(0, spaceIdx);
      const text = rest.slice(spaceIdx + 1).trim();
      this.templateStore.save(name, text);
      console.log(`✓ 模板 "${name}" 已保存`);
      return;
    }

    if (arg.startsWith('use ')) {
      const rest = arg.slice(4).trim();
      const parts = rest.split(/\s+/);
      const name = parts[0];
      const args = parts.slice(1);
      const result = this.templateStore.apply(name, args);
      if (!result) {
        console.log(`${C.error}模板不存在: ${name}${C.reset}`);
        return;
      }
      console.log(`${C.dim}展开模板 →${C.reset} ${result}`);
      console.log(`${C.dim}（复制上面内容发送，或直接输入使用）${C.reset}`);
      return;
    }

    if (arg.startsWith('remove ')) {
      const name = arg.slice(7).trim();
      if (this.templateStore.remove(name)) {
        console.log(`✓ 模板 "${name}" 已删除`);
      } else {
        console.log(`${C.error}模板不存在: ${name}${C.reset}`);
      }
      return;
    }

    console.log(`${C.error}用法: /template [save|use|list|remove] <name> [text]${C.reset}`);
  }

  /** /cd 命令：切换工作目录 */
  private handleCd(arg: string): void {
    if (!arg) {
      console.log(`${C.dim}当前目录: ${this.config.cwd}${C.reset}`);
      return;
    }

    let targetDir = arg;

    // cd - : 返回上一个目录
    if (targetDir === '-') {
      if (!this.prevDir) {
        console.log(`${C.error}无上一个目录记录${C.reset}`);
        return;
      }
      targetDir = this.prevDir;
    }

    // ~ 展开
    if (targetDir.startsWith('~')) {
      targetDir = path.join(os.homedir(), targetDir.slice(1));
    }

    // 解析相对路径
    if (!path.isAbsolute(targetDir)) {
      targetDir = path.resolve(this.config.cwd, targetDir);
    }

    if (!fs.existsSync(targetDir)) {
      console.log(`${C.error}目录不存在: ${targetDir}${C.reset}`);
      return;
    }

    if (!fs.statSync(targetDir).isDirectory()) {
      console.log(`${C.error}不是目录: ${targetDir}${C.reset}`);
      return;
    }

    this.prevDir = this.config.cwd;
    this.config.cwd = targetDir;
    process.chdir(targetDir);
    console.log(`${C.dim}→ ${targetDir}${C.reset}`);
  }

  /** /copy 命令：复制上次回复到剪贴板 */
  private handleCopy(arg: string): void {
    const msgs = this.engine.getMessages();
    let lastAssistant = '';
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'assistant' && typeof msgs[i].content === 'string') {
        lastAssistant = msgs[i].content as string;
        break;
      }
    }

    if (!lastAssistant) {
      console.log(`${C.dim}无助手回复可复制${C.reset}`);
      return;
    }

    let textToCopy = lastAssistant;

    if (arg === 'code') {
      // 仅提取代码块
      const blocks: string[] = [];
      const regex = /```(?:\w+)?\n([\s\S]*?)```/g;
      let match;
      while ((match = regex.exec(lastAssistant)) !== null) {
        blocks.push(match[1].trim());
      }
      if (blocks.length === 0) {
        console.log(`${C.dim}上次回复中没有代码块${C.reset}`);
        return;
      }
      textToCopy = blocks.join('\n\n');
    }

    // 写入剪贴板
    const clipCmd = process.platform === 'darwin' ? 'pbcopy'
      : process.platform === 'linux' ? 'xclip -selection clipboard'
      : process.platform === 'win32' ? 'clip' : null;

    if (!clipCmd) {
      console.log(`${C.error}不支持的平台: ${process.platform}${C.reset}`);
      return;
    }

    try {
      const { execSync } = require('node:child_process') as typeof import('node:child_process');
      execSync(clipCmd, { input: textToCopy, encoding: 'utf-8' });
      const preview = textToCopy.length > 60 ? textToCopy.slice(0, 57) + '...' : textToCopy.replace(/\n/g, '↵');
      console.log(`✓ 已复制到剪贴板（${textToCopy.length} 字符）: ${C.dim}${preview}${C.reset}`);
    } catch (e: any) {
      console.log(`${C.error}复制失败: ${e.message}${C.reset}`);
    }
  }

  /** /stats 命令：代码统计 */
  private handleStats(): void {
    const EXT_LANG: Record<string, string> = {
      '.ts': 'TypeScript', '.tsx': 'TypeScript (JSX)',
      '.js': 'JavaScript', '.jsx': 'JavaScript (JSX)',
      '.py': 'Python', '.go': 'Go', '.rs': 'Rust',
      '.java': 'Java', '.c': 'C', '.cpp': 'C++', '.h': 'C/C++ Header',
      '.css': 'CSS', '.html': 'HTML', '.json': 'JSON',
      '.md': 'Markdown', '.yaml': 'YAML', '.yml': 'YAML',
      '.sh': 'Shell', '.sql': 'SQL', '.xml': 'XML',
    };
    const IGNORE = new Set(['node_modules', '.git', 'dist', 'build', '.next', '__pycache__', '.tsclaude', 'venv', '.venv']);

    const groups = new Map<string, { count: number; lines: number }>();
    let totalFiles = 0;
    let totalLines = 0;

    const walk = (dir: string, depth: number) => {
      if (depth > 8) return;
      let entries: fs.Dirent[];
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
      for (const entry of entries) {
        if (entry.name.startsWith('.') && entry.isDirectory()) continue;
        if (IGNORE.has(entry.name)) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) { walk(full, depth + 1); continue; }
        if (!entry.isFile()) continue;
        const ext = path.extname(entry.name);
        if (!ext) continue;
        try {
          const lines = fs.readFileSync(full, 'utf-8').split('\n').length;
          const g = groups.get(ext) ?? { count: 0, lines: 0 };
          g.count++;
          g.lines += lines;
          groups.set(ext, g);
          totalFiles++;
          totalLines += lines;
        } catch { /* skip */ }
      }
    };

    walk(this.config.cwd, 0);

    if (totalFiles === 0) {
      console.log(`${C.dim}当前目录无源文件${C.reset}`);
      return;
    }

    // 按行数排序
    const sorted = [...groups.entries()].sort((a, b) => b[1].lines - a[1].lines);

    console.log(`${C.dim}代码统计: ${this.config.cwd}${C.reset}`);
    console.log('');
    console.log(`  ${'语言'.padEnd(20)} ${'文件'.padStart(6)} ${'行数'.padStart(8)} ${'占比'.padStart(6)}`);
    console.log(`  ${'─'.repeat(20)} ${'─'.repeat(6)} ${'─'.repeat(8)} ${'─'.repeat(6)}`);

    for (const [ext, { count, lines }] of sorted) {
      const lang = EXT_LANG[ext] ?? ext.slice(1).toUpperCase();
      const pct = ((lines / totalLines) * 100).toFixed(1);
      const bar = '█'.repeat(Math.min(Math.ceil(lines / totalLines * 20), 20));
      console.log(`  ${lang.padEnd(20)} ${String(count).padStart(6)} ${String(lines).padStart(8)} ${pct.padStart(5)}% ${C.warn}${bar}${C.reset}`);
    }

    console.log(`  ${'─'.repeat(20)} ${'─'.repeat(6)} ${'─'.repeat(8)} ${'─'.repeat(6)}`);
    console.log(`  ${'总计'.padEnd(20)} ${String(totalFiles).padStart(6)} ${String(totalLines).padStart(8)}`);
  }

  /** /outline 命令：文件结构大纲 */
  private handleOutline(arg: string): void {
    if (!arg) {
      console.log(`${C.error}用法: /outline <file>${C.reset}`);
      return;
    }

    const filePath = path.isAbsolute(arg) ? arg : path.resolve(this.config.cwd, arg);
    if (!fs.existsSync(filePath)) {
      console.log(`${C.error}文件不存在: ${arg}${C.reset}`);
      return;
    }

    const ext = path.extname(filePath);
    let content: string;
    try {
      content = fs.readFileSync(filePath, 'utf-8');
    } catch (e: any) {
      console.log(`${C.error}读取失败: ${e.message}${C.reset}`);
      return;
    }

    const lines = content.split('\n');
    const items: Array<{ line: number; kind: string; name: string; indent: number }> = [];

    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      const indent = l.length - l.trimStart().length;
      const trimmed = l.trimStart();

      if (['.ts', '.tsx', '.js', '.jsx'].includes(ext)) {
        let m = trimmed.match(/^(?:export\s+)?(?:abstract\s+)?class\s+(\w+)/);
        if (m) { items.push({ line: i + 1, kind: 'class', name: m[1], indent }); continue; }
        m = trimmed.match(/^(?:export\s+)?interface\s+(\w+)/);
        if (m) { items.push({ line: i + 1, kind: 'interface', name: m[1], indent }); continue; }
        m = trimmed.match(/^(?:export\s+)?type\s+(\w+)\s*=/);
        if (m) { items.push({ line: i + 1, kind: 'type', name: m[1], indent }); continue; }
        m = trimmed.match(/^(?:export\s+)?(?:async\s+)?function\s+(\w+)/);
        if (m) { items.push({ line: i + 1, kind: 'function', name: m[1], indent }); continue; }
        m = trimmed.match(/^(?:private\s+|protected\s+|public\s+|static\s+|async\s+)*(\w+)\s*\(/);
        if (m && indent > 0 && !['if', 'for', 'while', 'switch', 'catch', 'return', 'new', 'throw'].includes(m[1])) {
          items.push({ line: i + 1, kind: 'method', name: m[1], indent }); continue;
        }
        m = trimmed.match(/^(?:export\s+)?const\s+(\w+)\s*=/);
        if (m && indent === 0) { items.push({ line: i + 1, kind: 'const', name: m[1], indent }); continue; }
      }

      if (ext === '.py') {
        let m = trimmed.match(/^class\s+(\w+)/);
        if (m) { items.push({ line: i + 1, kind: 'class', name: m[1], indent }); continue; }
        m = trimmed.match(/^(?:async\s+)?def\s+(\w+)/);
        if (m) { items.push({ line: i + 1, kind: 'function', name: m[1], indent }); continue; }
      }

      if (ext === '.go') {
        let m = trimmed.match(/^type\s+(\w+)\s+struct/);
        if (m) { items.push({ line: i + 1, kind: 'struct', name: m[1], indent }); continue; }
        m = trimmed.match(/^func\s+(?:\(\w+\s+\*?\w+\)\s+)?(\w+)\s*\(/);
        if (m) { items.push({ line: i + 1, kind: 'function', name: m[1], indent }); continue; }
      }
    }

    if (items.length === 0) {
      console.log(`${C.dim}未找到可识别的定义${C.reset}`);
      return;
    }

    const kindColors: Record<string, string> = {
      class: C.error, interface: C.warn, type: C.warn,
      function: C.toolRo, method: C.assist, const: C.dim,
      struct: C.error,
    };

    const fp = arg.split('/').slice(-2).join('/');
    console.log(`${C.dim}${fp} (${items.length} 项)${C.reset}`);
    for (const item of items) {
      const color = kindColors[item.kind] ?? C.dim;
      const indentStr = '  '.repeat(Math.floor(item.indent / 2));
      console.log(`  ${C.dim}${String(item.line).padStart(4)}${C.reset} ${indentStr}${color}${item.kind}${C.reset} ${item.name}`);
    }
  }

  /** /todo 命令：待办管理 */
  private handleTodo(arg: string): void {
    if (!arg || arg === 'list') {
      const items = this.todoStore.list();
      if (items.length === 0) {
        console.log(`${C.dim}无待办。使用 /todo add <text> 添加${C.reset}`);
        return;
      }
      console.log(`${C.dim}待办列表（${this.todoStore.pending()}/${items.length} 待完成）：${C.reset}`);
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const mark = item.done ? `${C.toolRo}✓${C.reset}` : `${C.dim}○${C.reset}`;
        const text = item.done ? `${C.dim}${item.text}${C.reset}` : item.text;
        const age = this.formatAge(item.createdAt);
        console.log(`  ${mark} ${String(i + 1).padStart(2)}. ${text} ${C.dim}(${age})${C.reset}`);
      }
      return;
    }

    if (arg.startsWith('add ')) {
      const text = arg.slice(4).trim();
      if (!text) {
        console.log(`${C.error}用法: /todo add <text>${C.reset}`);
        return;
      }
      this.todoStore.add(text);
      console.log(`✓ 待办已添加（共 ${this.todoStore.size()} 项）`);
      return;
    }

    if (arg.startsWith('done ')) {
      const n = parseInt(arg.slice(5).trim(), 10);
      if (isNaN(n) || !this.todoStore.markDone(n - 1)) {
        console.log(`${C.error}无效编号${C.reset}`);
        return;
      }
      console.log(`✓ 已完成 #${n}`);
      return;
    }

    if (arg.startsWith('remove ')) {
      const n = parseInt(arg.slice(7).trim(), 10);
      if (isNaN(n) || !this.todoStore.remove(n - 1)) {
        console.log(`${C.error}无效编号${C.reset}`);
        return;
      }
      console.log(`✓ 已删除 #${n}`);
      return;
    }

    console.log(`${C.error}用法: /todo [add|done|remove|list] <text|n>${C.reset}`);
  }

  private formatAge(ts: number): string {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return '刚刚';
    if (mins < 60) return `${mins}分钟前`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}小时前`;
    const days = Math.floor(hours / 24);
    return `${days}天前`;
  }

  /** /compare 命令：文件对比 */
  private handleCompare(arg: string): void {
    const parts = arg.split(/\s+/).filter(Boolean);
    if (parts.length !== 2) {
      console.log(`${C.error}用法: /compare <file1> <file2>${C.reset}`);
      console.log(`${C.dim}对比两个文件的差异，显示 unified diff${C.reset}`);
      return;
    }

    const resolve = (p: string) => {
      if (p.startsWith('~')) p = path.join(os.homedir(), p.slice(1));
      return path.resolve(p);
    };

    const file1 = resolve(parts[0]);
    const file2 = resolve(parts[1]);

    if (!fs.existsSync(file1)) {
      console.log(`${C.error}文件不存在: ${file1}${C.reset}`);
      return;
    }
    if (!fs.existsSync(file2)) {
      console.log(`${C.error}文件不存在: ${file2}${C.reset}`);
      return;
    }

    try {
      const content1 = fs.readFileSync(file1, 'utf-8');
      const content2 = fs.readFileSync(file2, 'utf-8');

      if (content1 === content2) {
        console.log(`${C.dim}两个文件内容完全相同${C.reset}`);
        return;
      }

      const name1 = file1.split('/').slice(-2).join('/');
      const name2 = file2.split('/').slice(-2).join('/');
      const diff = simpleUnifiedDiff(name1, content1, content2);

      console.log(`${C.dim}--- ${name1}${C.reset}`);
      console.log(`${C.dim}+++ ${name2}${C.reset}`);
      console.log('');
      // 跳过 diff 的前两行（--- 和 +++），显示剩余
      const diffLines = diff.split('\n').slice(2);
      for (const line of diffLines) {
        if (line.startsWith('-')) {
          console.log(`${C.error}${line}${C.reset}`);
        } else if (line.startsWith('+')) {
          console.log(`${C.toolRo}${line}${C.reset}`);
        } else {
          console.log(line);
        }
      }
    } catch (err: any) {
      console.log(`${C.error}读取文件失败: ${err.message}${C.reset}`);
    }
  }

  /** /snippet 命令：代码片段管理 */
  private handleSnippet(arg: string): void {
    if (!arg || arg === 'list') {
      const items = this.snippetStore.list();
      if (items.length === 0) {
        console.log(`${C.dim}无片段。使用 /snippet save <name> <code> 保存${C.reset}`);
        return;
      }
      console.log(`${C.dim}代码片段（共 ${items.length} 个）：${C.reset}`);
      for (const item of items) {
        const lang = item.language ? ` [${item.language}]` : '';
        const preview = item.content.length > 50 ? item.content.slice(0, 50) + '...' : item.content;
        console.log(`  ${C.toolRo}${item.name}${C.reset}${C.dim}${lang}${C.reset} — ${preview}`);
      }
      return;
    }

    if (arg.startsWith('save ')) {
      const rest = arg.slice(5).trim();
      const spaceIdx = rest.indexOf(' ');
      if (spaceIdx < 0) {
        console.log(`${C.error}用法: /snippet save <name> <code>${C.reset}`);
        return;
      }
      const name = rest.slice(0, spaceIdx);
      const content = rest.slice(spaceIdx + 1).trim();
      // 自动检测语言（简单启发式）
      let lang = '';
      if (content.includes('function ') || content.includes('const ') || content.includes('=>')) lang = 'ts';
      else if (content.includes('def ') || content.includes('import ')) lang = 'py';
      else if (content.includes('func ') || content.includes('package ')) lang = 'go';

      this.snippetStore.save(name, content, lang);
      console.log(`✓ 片段 "${name}" 已保存（共 ${this.snippetStore.size()} 个）`);
      return;
    }

    if (arg.startsWith('show ')) {
      const name = arg.slice(5).trim();
      const s = this.snippetStore.get(name);
      if (!s) {
        console.log(`${C.error}片段 "${name}" 不存在${C.reset}`);
        return;
      }
      const lang = s.language ? ` [${s.language}]` : '';
      console.log(`${C.dim}--- ${s.name}${lang} ---${C.reset}`);
      console.log(s.content);
      return;
    }

    if (arg.startsWith('use ')) {
      const name = arg.slice(4).trim();
      const s = this.snippetStore.get(name);
      if (!s) {
        console.log(`${C.error}片段 "${name}" 不存在${C.reset}`);
        return;
      }
      console.log(`${C.dim}片段内容已输出，请复制使用：${C.reset}`);
      console.log(s.content);
      return;
    }

    if (arg.startsWith('remove ')) {
      const name = arg.slice(7).trim();
      if (!this.snippetStore.remove(name)) {
        console.log(`${C.error}片段 "${name}" 不存在${C.reset}`);
        return;
      }
      console.log(`✓ 片段 "${name}" 已删除`);
      return;
    }

    console.log(`${C.error}用法: /snippet [save|list|show|use|remove] <name> [code]${C.reset}`);
  }

  /** 格式化毫秒为可读时间 */
  private formatDuration(ms: number): string {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    const hours = Math.floor(mins / 60);
    if (hours > 0) return `${hours}h ${mins % 60}m ${secs % 60}s`;
    if (mins > 0) return `${mins}m ${secs % 60}s`;
    return `${secs}s`;
  }

  /** 获取当前计时器经过时间 */
  private getTimerElapsed(): number {
    if (this.timerRunning) return this.timerElapsed + (Date.now() - this.timerStart);
    return this.timerElapsed;
  }

  /** /timer 命令：会话计时器 */
  private handleTimer(arg: string): void {
    if (!arg) {
      const elapsed = this.getTimerElapsed();
      const status = this.timerRunning ? `${C.toolRo}运行中${C.reset}` : `${C.dim}已停止${C.reset}`;
      console.log(`${C.dim}计时器: ${this.formatDuration(elapsed)} [${status}${C.dim}]${C.reset}`);
      if (this.timerLaps.length > 0) {
        console.log(`${C.dim}分段记录（${this.timerLaps.length} 个）：${C.reset}`);
        for (let i = 0; i < this.timerLaps.length; i++) {
          const lap = this.timerLaps[i];
          console.log(`  ${String(i + 1).padStart(2)}. ${lap.name} — ${this.formatDuration(lap.elapsed)}`);
        }
      }
      return;
    }

    if (arg === 'start') {
      if (this.timerRunning) {
        console.log(`${C.dim}计时器已在运行中${C.reset}`);
        return;
      }
      this.timerStart = Date.now();
      this.timerRunning = true;
      console.log(`✓ 计时器已开始`);
      return;
    }

    if (arg === 'stop') {
      if (!this.timerRunning) {
        console.log(`${C.dim}计时器未在运行${C.reset}`);
        return;
      }
      this.timerElapsed += Date.now() - this.timerStart;
      this.timerRunning = false;
      console.log(`✓ 计时器已停止 — ${this.formatDuration(this.timerElapsed)}`);
      return;
    }

    if (arg === 'reset') {
      this.timerStart = 0;
      this.timerRunning = false;
      this.timerElapsed = 0;
      this.timerLaps = [];
      console.log(`✓ 计时器已重置`);
      return;
    }

    if (arg === 'lap' || arg.startsWith('lap ')) {
      if (!this.timerRunning && this.timerElapsed === 0) {
        console.log(`${C.error}请先启动计时器: /timer start${C.reset}`);
        return;
      }
      const name = arg.startsWith('lap ') ? arg.slice(4).trim() : `Lap ${this.timerLaps.length + 1}`;
      const elapsed = this.getTimerElapsed();
      this.timerLaps.push({ name, elapsed });
      console.log(`✓ ${name} — ${this.formatDuration(elapsed)}`);
      return;
    }

    console.log(`${C.error}用法: /timer [start|stop|reset|lap [name]]${C.reset}`);
  }

  /** /profile 命令：会话性能分析 */
  private handleProfile(arg: string): void {
    if (this.profileTurns.length === 0) {
      console.log(`${C.dim}暂无性能数据（尚未进行对话）${C.reset}`);
      return;
    }

    if (arg === 'tools') {
      // 按工具分组统计
      const map = new Map<string, number>();
      for (const turn of this.profileTurns) {
        for (const tool of turn.toolCalls) {
          map.set(tool, (map.get(tool) || 0) + 1);
        }
      }
      const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]);
      if (sorted.length === 0) {
        console.log(`${C.dim}本次会话尚未使用工具${C.reset}`);
        return;
      }
      console.log(`${C.dim}工具调用统计：${C.reset}`);
      for (const [name, count] of sorted) {
        const bar = '█'.repeat(Math.min(count, 30));
        console.log(`  ${name.padEnd(16)} ${String(count).padStart(3)} ${C.toolRo}${bar}${C.reset}`);
      }
      return;
    }

    if (arg === 'slow') {
      // 最慢的5次响应
      const sorted = this.profileTurns
        .map((t, i) => ({ index: i + 1, ...t }))
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 5);
      console.log(`${C.dim}最慢响应 Top 5：${C.reset}`);
      for (const t of sorted) {
        const timeStr = t.duration < 1000 ? `${t.duration}ms` : `${(t.duration / 1000).toFixed(1)}s`;
        const tools = t.toolCalls.length > 0 ? ` [${t.toolCalls.join(', ')}]` : '';
        console.log(`  #${String(t.index).padStart(3)} — ${timeStr}${C.dim}${tools}${C.reset}`);
      }
      return;
    }

    // 默认：汇总
    const totalMs = this.profileTurns.reduce((s, t) => s + t.duration, 0);
    const avgMs = Math.round(totalMs / this.profileTurns.length);
    const totalTools = this.profileTurns.reduce((s, t) => s + t.toolCalls.length, 0);
    const maxMs = Math.max(...this.profileTurns.map(t => t.duration));
    const minMs = Math.min(...this.profileTurns.map(t => t.duration));

    const fmt = (ms: number) => ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;

    console.log(`${C.dim}会话性能分析：${C.reset}`);
    console.log(`  轮次总数    ${this.profileTurns.length}`);
    console.log(`  总响应时间  ${fmt(totalMs)}`);
    console.log(`  平均响应    ${fmt(avgMs)}`);
    console.log(`  最快 / 最慢 ${fmt(minMs)} / ${fmt(maxMs)}`);
    console.log(`  工具调用    ${totalTools} 次`);
    console.log(`${C.dim}提示: /profile tools 查看工具统计, /profile slow 查看最慢响应${C.reset}`);
  }

  /** /macro 命令：命令宏 */
  private async handleMacro(arg: string, rl: readline.Interface): Promise<void> {
    if (!arg || arg === 'list') {
      const items = this.macroStore.list();
      if (items.length === 0) {
        console.log(`${C.dim}无宏。使用 /macro define <name> <cmd1;cmd2;...> 定义${C.reset}`);
        return;
      }
      console.log(`${C.dim}命令宏（共 ${items.length} 个）：${C.reset}`);
      for (const item of items) {
        const cmds = item.commands.join(' ; ');
        const preview = cmds.length > 60 ? cmds.slice(0, 60) + '...' : cmds;
        console.log(`  ${C.toolRo}${item.name}${C.reset} — ${preview} ${C.dim}(${item.commands.length} 步)${C.reset}`);
      }
      return;
    }

    if (arg.startsWith('define ')) {
      const rest = arg.slice(7).trim();
      const spaceIdx = rest.indexOf(' ');
      if (spaceIdx < 0) {
        console.log(`${C.error}用法: /macro define <name> <cmd1;cmd2;...>${C.reset}`);
        return;
      }
      const name = rest.slice(0, spaceIdx);
      const cmdStr = rest.slice(spaceIdx + 1).trim();
      const commands = cmdStr.split(';').map(s => s.trim()).filter(Boolean);
      if (commands.length === 0) {
        console.log(`${C.error}至少需要一条命令${C.reset}`);
        return;
      }
      this.macroStore.define(name, commands);
      console.log(`✓ 宏 "${name}" 已定义（${commands.length} 步）`);
      return;
    }

    if (arg.startsWith('run ')) {
      const name = arg.slice(4).trim();
      const macro = this.macroStore.get(name);
      if (!macro) {
        console.log(`${C.error}宏 "${name}" 不存在${C.reset}`);
        return;
      }
      console.log(`${C.dim}执行宏 "${name}"（${macro.commands.length} 步）...${C.reset}`);
      for (let i = 0; i < macro.commands.length; i++) {
        const cmd = macro.commands[i];
        console.log(`${C.dim}[${i + 1}/${macro.commands.length}] ${cmd}${C.reset}`);
        await this.handleCommand(cmd, rl);
      }
      return;
    }

    if (arg.startsWith('remove ')) {
      const name = arg.slice(7).trim();
      if (!this.macroStore.remove(name)) {
        console.log(`${C.error}宏 "${name}" 不存在${C.reset}`);
        return;
      }
      console.log(`✓ 宏 "${name}" 已删除`);
      return;
    }

    console.log(`${C.error}用法: /macro [define|run|list|remove] <name> [commands]${C.reset}`);
  }

  /** /theme 命令：切换配色主题 */
  private handleTheme(arg: string): void {
    if (!arg) {
      console.log(`${C.dim}当前主题: ${C.toolRo}${currentThemeName}${C.reset}`);
      console.log(`${C.dim}可用主题: ${Object.keys(THEMES).join(', ')}${C.reset}`);
      return;
    }

    if (arg === 'list') {
      console.log(`${C.dim}可用主题：${C.reset}`);
      for (const name of Object.keys(THEMES)) {
        const mark = name === currentThemeName ? `${C.toolRo}* ` : '  ';
        const theme = THEMES[name];
        console.log(`${mark}${theme.assist}${name}${C.reset} — ${theme.toolRo}工具${C.reset} ${theme.warn}警告${C.reset} ${theme.error}错误${C.reset}`);
      }
      return;
    }

    if (!(arg in THEMES)) {
      console.log(`${C.error}未知主题: ${arg}${C.reset}`);
      console.log(`${C.dim}可用: ${Object.keys(THEMES).join(', ')}${C.reset}`);
      return;
    }

    C = { ...THEMES[arg] };
    currentThemeName = arg;
    console.log(`✓ 已切换到主题 "${arg}"`);
  }

  /** /notify 命令：桌面通知设置 */
  private handleNotify(arg: string): void {
    if (!arg) {
      const status = this.notifier.isEnabled() ? '开启' : '关闭';
      const method = this.notifier.getMethod();
      const threshold = this.notifier.getThreshold();
      const history = this.notifier.getHistory();
      console.log(`${C.dim}桌面通知设置：${C.reset}`);
      console.log(`  状态: ${status}`);
      console.log(`  方式: ${method}`);
      console.log(`  阈值: ${(threshold / 1000).toFixed(0)}s`);
      console.log(`  历史: ${history.length} 条通知`);
      console.log(`${C.dim}用法: /notify on|off|threshold <ms>|method <auto|bell|osascript|iterm2>${C.reset}`);
      return;
    }

    if (arg === 'on') {
      this.notifier.setEnabled(true);
      console.log('桌面通知已开启');
      return;
    }

    if (arg === 'off') {
      this.notifier.setEnabled(false);
      console.log('桌面通知已关闭');
      return;
    }

    if (arg.startsWith('threshold ')) {
      const val = parseInt(arg.slice('threshold '.length).trim(), 10);
      if (isNaN(val) || val < 0) {
        console.log(`${C.error}无效阈值，请提供正整数（毫秒）${C.reset}`);
        return;
      }
      this.notifier.setThreshold(val);
      console.log(`通知阈值已设为 ${(val / 1000).toFixed(1)}s`);
      return;
    }

    if (arg.startsWith('method ')) {
      const method = arg.slice('method '.length).trim();
      const valid = ['auto', 'bell', 'osascript', 'iterm2', 'disabled'];
      if (!valid.includes(method)) {
        console.log(`${C.error}无效方式，可选: ${valid.join(', ')}${C.reset}`);
        return;
      }
      this.notifier.setMethod(method as any);
      console.log(`通知方式已设为 ${method}`);
      return;
    }

    if (arg === 'test') {
      this.notifier.notify('通知测试', 999999).catch(() => {});
      console.log('已发送测试通知');
      return;
    }

    if (arg === 'history') {
      const history = this.notifier.getHistory();
      if (history.length === 0) {
        console.log(`${C.dim}无通知历史${C.reset}`);
        return;
      }
      for (const h of history) {
        const time = new Date(h.timestamp).toLocaleTimeString('zh-CN');
        const dur = (h.duration / 1000).toFixed(1);
        console.log(`  ${C.dim}${time}${C.reset} ${h.message} (${dur}s)`);
      }
      return;
    }

    console.log(`${C.error}用法: /notify on|off|threshold <ms>|method <type>|test|history${C.reset}`);
  }

  /** /watch 命令：文件变化监视 */
  private handleWatch(arg: string): void {
    if (arg === 'list') {
      if (this.fileWatchers.size === 0) {
        console.log(`${C.dim}无文件监视中${C.reset}`);
        return;
      }
      console.log(`${C.dim}监视中的文件（${this.fileWatchers.size} 个）：${C.reset}`);
      for (const [fp, entry] of this.fileWatchers) {
        const short = fp.split('/').slice(-2).join('/');
        const age = this.formatAge(entry.startedAt);
        console.log(`  ${C.toolRo}${short}${C.reset} ${C.dim}(${age}开始)${C.reset}`);
      }
      return;
    }

    if (arg === 'stop') {
      const count = this.fileWatchers.size;
      for (const [, entry] of this.fileWatchers) entry.watcher.close();
      this.fileWatchers.clear();
      console.log(`✓ 已停止所有监视（${count} 个）`);
      return;
    }

    if (arg.startsWith('stop ')) {
      const target = arg.slice(5).trim();
      const fp = target.startsWith('~') ? path.join(os.homedir(), target.slice(1)) : path.resolve(target);
      const entry = this.fileWatchers.get(fp);
      if (!entry) {
        console.log(`${C.error}未在监视: ${fp}${C.reset}`);
        return;
      }
      entry.watcher.close();
      this.fileWatchers.delete(fp);
      console.log(`✓ 已停止监视 ${fp.split('/').slice(-2).join('/')}`);
      return;
    }

    if (!arg) {
      console.log(`${C.error}用法: /watch <file> | /watch list | /watch stop [file]${C.reset}`);
      return;
    }

    // 开始监视文件
    const fp = arg.startsWith('~') ? path.join(os.homedir(), arg.slice(1)) : path.resolve(arg);
    if (!fs.existsSync(fp)) {
      console.log(`${C.error}文件不存在: ${fp}${C.reset}`);
      return;
    }
    if (this.fileWatchers.has(fp)) {
      console.log(`${C.dim}已在监视中: ${fp.split('/').slice(-2).join('/')}${C.reset}`);
      return;
    }

    const short = fp.split('/').slice(-2).join('/');
    const watcher = fs.watch(fp, (event) => {
      const time = new Date().toLocaleTimeString();
      console.log(`\n${C.warn}[${time}] ${short} ${event === 'change' ? '已修改' : '已重命名'}${C.reset}`);
    });
    this.fileWatchers.set(fp, { watcher, startedAt: Date.now() });
    console.log(`✓ 开始监视 ${short}（共 ${this.fileWatchers.size} 个）`);
  }

  /** /blame 命令：Git blame 集成 */
  private handleBlame(arg: string): void {
    if (!arg) {
      console.log(`${C.error}用法: /blame <file> [line|start-end]${C.reset}`);
      return;
    }

    const parts = arg.split(/\s+/);
    const filePath = parts[0].startsWith('~')
      ? path.join(os.homedir(), parts[0].slice(1))
      : path.resolve(parts[0]);

    if (!fs.existsSync(filePath)) {
      console.log(`${C.error}文件不存在: ${filePath}${C.reset}`);
      return;
    }

    // 解析行范围
    let lineOpt = '';
    if (parts[1]) {
      const rangeMatch = parts[1].match(/^(\d+)(?:-(\d+))?$/);
      if (!rangeMatch) {
        console.log(`${C.error}无效行范围: ${parts[1]}（格式: 10 或 10-20）${C.reset}`);
        return;
      }
      const start = parseInt(rangeMatch[1], 10);
      const end = rangeMatch[2] ? parseInt(rangeMatch[2], 10) : start;
      lineOpt = ` -L ${start},${end}`;
    }

    try {
      const output = child_process.execSync(
        `git blame "${filePath}"${lineOpt}`,
        { encoding: 'utf-8', timeout: 10000, maxBuffer: 1024 * 1024 },
      );

      const lines = output.trim().split('\n');
      const maxLines = 50;
      const display = lines.slice(0, maxLines);

      for (const line of display) {
        // 颜色化：hash 用 dim，其余正常
        const match = line.match(/^(\^?[a-f0-9]+)\s+(.*)$/);
        if (match) {
          console.log(`${C.dim}${match[1]}${C.reset} ${match[2]}`);
        } else {
          console.log(line);
        }
      }

      if (lines.length > maxLines) {
        console.log(`${C.dim}... 省略 ${lines.length - maxLines} 行（共 ${lines.length} 行）${C.reset}`);
      }
    } catch (err: any) {
      if (err.message?.includes('not a git repository')) {
        console.log(`${C.error}当前目录不是 git 仓库${C.reset}`);
      } else {
        console.log(`${C.error}git blame 失败: ${err.message?.split('\n')[0]}${C.reset}`);
      }
    }
  }

  /** 代码停用词集 */
  private static readonly FREQ_STOP_WORDS = new Set([
    'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as',
    'if', 'else', 'then', 'do', 'it', 'this', 'that', 'and', 'or', 'not',
    'const', 'let', 'var', 'function', 'return', 'import', 'export',
    'class', 'new', 'true', 'false', 'null', 'undefined', 'void',
    'typeof', 'instanceof', 'async', 'await', 'try', 'catch', 'throw',
    'interface', 'type', 'enum', 'extends', 'implements', 'public', 'private',
    'static', 'readonly', 'super', 'switch', 'case', 'break', 'continue',
    'while', 'for', 'default', 'string', 'number', 'boolean', 'any',
  ]);

  /** /freq 命令：文件词频分析 */
  private handleFreq(arg: string): void {
    if (!arg) {
      console.log(`${C.error}用法: /freq <file> [top=20]${C.reset}`);
      return;
    }

    const parts = arg.split(/\s+/);
    const filePath = parts[0].startsWith('~')
      ? path.join(os.homedir(), parts[0].slice(1))
      : path.resolve(parts[0]);
    const topN = parts[1] ? parseInt(parts[1], 10) || 20 : 20;

    if (!fs.existsSync(filePath)) {
      console.log(`${C.error}文件不存在: ${filePath}${C.reset}`);
      return;
    }

    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const words = content.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];
      const freq = new Map<string, number>();

      for (const w of words) {
        const lower = w.toLowerCase();
        if (lower.length < 2) continue;
        if ((this.constructor as typeof Repl).FREQ_STOP_WORDS.has(lower)) continue;
        freq.set(lower, (freq.get(lower) || 0) + 1);
      }

      const sorted = [...freq.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, topN);

      if (sorted.length === 0) {
        console.log(`${C.dim}无有效标识符${C.reset}`);
        return;
      }

      const maxCount = sorted[0][1];
      const short = filePath.split('/').slice(-2).join('/');
      console.log(`${C.dim}词频分析: ${short}（Top ${sorted.length}）${C.reset}`);

      for (const [word, count] of sorted) {
        const barLen = Math.max(1, Math.round((count / maxCount) * 20));
        const bar = '█'.repeat(barLen);
        console.log(`  ${word.padEnd(24)} ${String(count).padStart(4)} ${C.toolRo}${bar}${C.reset}`);
      }
    } catch (err: any) {
      console.log(`${C.error}读取文件失败: ${err.message}${C.reset}`);
    }
  }

  /** 从 MessageParam 提取文本 */
  private extractMessageText(msg: any): string {
    if (typeof msg.content === 'string') return msg.content;
    if (Array.isArray(msg.content)) {
      return msg.content
        .filter((b: any) => b.type === 'text' && b.text)
        .map((b: any) => b.text)
        .join('\n');
    }
    return '';
  }

  /** /summarize 命令：AI 总结当前对话 */
  private async handleSummarize(arg: string): Promise<void> {
    const messages = this.engine.getMessages();
    if (messages.length === 0) {
      console.log(`${C.dim}对话为空，无内容可总结${C.reset}`);
      return;
    }

    // 解析选项
    const replace = arg.includes('--replace');
    const cleanArg = arg.replace('--replace', '').trim();

    // 解析 last N
    let msgs = messages;
    let lastN = 0;
    if (cleanArg.startsWith('last')) {
      const n = parseInt(cleanArg.slice(4).trim(), 10) || 5;
      lastN = n;
      msgs = messages.slice(-n * 2);
    }

    // 使用 SummarizeService 构建 prompt
    const { SummarizeService } = await import('../services/summarize_service.js');
    const summarizePrompt = SummarizeService.buildSummarizePrompt(msgs);

    console.log(`${C.dim}正在生成${lastN ? `最近 ${lastN} 轮` : '全部'}对话摘要...${C.reset}`);

    try {
      let summaryText = '';
      process.stdout.write(C.assist);
      for await (const chunk of this.engine.submit(summarizePrompt)) {
        if (typeof chunk === 'string') {
          process.stdout.write(chunk);
          summaryText += chunk;
        }
      }
      process.stdout.write(C.reset + '\n');

      // --replace: 用摘要替换对话历史
      if (replace && summaryText.trim()) {
        const savings = SummarizeService.estimateTokenSavings(messages, summaryText);
        const summaryMessages = SummarizeService.createSummaryMessages(summaryText);
        this.engine.restoreMessages(summaryMessages);
        console.log(`${C.dim}${SummarizeService.formatSavingsReport(savings)}${C.reset}`);
        console.log(`${C.dim}对话历史已替换为摘要（${messages.length} → ${summaryMessages.length} 条消息）${C.reset}`);
      }
    } catch (err: any) {
      console.log(`${C.error}总结失败: ${err.message}${C.reset}`);
    }
  }

  /** /tag 命令：会话标签管理 */
  private handleTag(arg: string): void {
    if (!arg || arg === 'list') {
      const tags = this.sessionStore.getTags();
      if (tags.length === 0) {
        console.log(`${C.dim}当前会话无标签。使用 /tag <name> 添加${C.reset}`);
        return;
      }
      console.log(`${C.dim}当前会话标签：${C.reset}`);
      for (const tag of tags) {
        console.log(`  ${C.toolRo}#${tag}${C.reset}`);
      }
      return;
    }

    if (arg.startsWith('remove ')) {
      const tag = arg.slice(7).trim();
      if (!tag) {
        console.log(`${C.error}用法: /tag remove <name>${C.reset}`);
        return;
      }
      if (this.sessionStore.removeTag(tag)) {
        // 立即保存以持久化标签变更
        this.sessionStore.save(this.engine.getMessages());
        console.log(`✓ 标签 #${tag} 已删除`);
      } else {
        console.log(`${C.error}标签 #${tag} 不存在${C.reset}`);
      }
      return;
    }

    // 默认：添加标签
    const tag = arg.replace(/^#/, '').trim();
    if (!tag) {
      console.log(`${C.error}用法: /tag <name>${C.reset}`);
      return;
    }
    if (this.sessionStore.addTag(tag)) {
      // 立即保存以持久化标签
      this.sessionStore.save(this.engine.getMessages());
      console.log(`✓ 标签 #${tag} 已添加（共 ${this.sessionStore.getTags().length} 个）`);
    } else {
      console.log(`${C.dim}标签 #${tag} 已存在${C.reset}`);
    }
  }

  /** 忽略的目录 */
  private static readonly TREE_IGNORE = new Set([
    'node_modules', '.git', '.vscode', '.idea', '__pycache__',
    'dist', 'build', '.next', '.cache', 'coverage', '.tsclaude',
  ]);

  /** 构建目录树 */
  private buildTree(dirPath: string, prefix: string, maxDepth: number, depth: number): string[] {
    if (depth >= maxDepth) return [];
    const lines: string[] = [];
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dirPath, { withFileTypes: true });
    } catch { return []; }

    entries.sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });

    entries = entries.filter(e => {
      if (e.name.startsWith('.') && e.isDirectory()) return false;
      if (e.isDirectory() && (this.constructor as typeof Repl).TREE_IGNORE.has(e.name)) return false;
      return true;
    });

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const isLast = i === entries.length - 1;
      const connector = isLast ? '└── ' : '├── ';
      const childPrefix = isLast ? '    ' : '│   ';

      if (entry.isDirectory()) {
        lines.push(`${prefix}${connector}${C.toolRo}${entry.name}/${C.reset}`);
        lines.push(...this.buildTree(path.join(dirPath, entry.name), prefix + childPrefix, maxDepth, depth + 1));
      } else {
        lines.push(`${prefix}${connector}${entry.name}`);
      }
    }
    return lines;
  }

  /** /tree 命令：目录树结构 */
  private handleTree(arg: string): void {
    const parts = arg.split(/\s+/).filter(Boolean);
    let targetPath = this.config.cwd;
    let maxDepth = 3;

    if (parts[0] && !/^\d+$/.test(parts[0])) {
      targetPath = parts[0].startsWith('~')
        ? path.join(os.homedir(), parts[0].slice(1))
        : path.resolve(parts[0]);
      if (parts[1]) maxDepth = parseInt(parts[1], 10) || 3;
    } else if (parts[0]) {
      maxDepth = parseInt(parts[0], 10) || 3;
    }

    if (!fs.existsSync(targetPath) || !fs.statSync(targetPath).isDirectory()) {
      console.log(`${C.error}目录不存在: ${targetPath}${C.reset}`);
      return;
    }

    const short = targetPath === this.config.cwd ? '.' : targetPath.split('/').slice(-2).join('/');
    console.log(`${C.toolRo}${short}${C.reset}`);
    const tree = this.buildTree(targetPath, '', maxDepth, 0);

    if (tree.length === 0) {
      console.log(`${C.dim}（空目录）${C.reset}`);
      return;
    }

    const maxLines = 200;
    for (let i = 0; i < Math.min(tree.length, maxLines); i++) {
      console.log(tree[i]);
    }
    if (tree.length > maxLines) {
      console.log(`${C.dim}... 省略 ${tree.length - maxLines} 项（共 ${tree.length} 项）${C.reset}`);
    }
  }

  /** /chart 命令：ASCII 数据可视化 */
  private handleChart(arg: string): void {
    if (!arg) {
      console.log(`${C.dim}用法:${C.reset}`);
      console.log(`  /chart bar  label1:val1 label2:val2 ...  水平柱状图`);
      console.log(`  /chart spark 1,2,3,4,5                  迷你折线图`);
      return;
    }

    const parts = arg.split(/\s+/);
    const subCmd = parts[0];
    const rest = parts.slice(1).join(' ');

    switch (subCmd) {
      case 'bar': {
        const pairs = rest.trim().split(/\s+/);
        const data: Array<{ label: string; value: number }> = [];
        for (const pair of pairs) {
          const [label, valStr] = pair.split(':');
          if (label && valStr) {
            const value = parseFloat(valStr);
            if (!isNaN(value)) data.push({ label, value });
          }
        }
        if (data.length === 0) {
          console.log(`${C.error}无有效数据。格式: /chart bar label1:val1 label2:val2${C.reset}`);
          return;
        }
        const maxVal = Math.max(...data.map(d => d.value));
        const maxLabelLen = Math.max(...data.map(d => d.label.length));
        const maxWidth = 40;
        console.log('');
        for (const item of data) {
          const barLen = maxVal > 0 ? Math.round((item.value / maxVal) * maxWidth) : 0;
          const bar = '█'.repeat(barLen);
          const label = item.label.padEnd(maxLabelLen);
          console.log(`  ${C.dim}${label}${C.reset} │ ${C.toolRo}${bar}${C.reset} ${item.value}`);
        }
        console.log('');
        break;
      }
      case 'spark': {
        const values = rest.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
        if (values.length === 0) {
          console.log(`${C.error}无有效数据。格式: /chart spark 1,2,3,4,5${C.reset}`);
          return;
        }
        const chars = '▁▂▃▄▅▆▇█';
        const min = Math.min(...values);
        const max = Math.max(...values);
        const range = max - min;
        const spark = values.map(v => {
          if (range === 0) return chars[4];
          const idx = Math.round(((v - min) / range) * (chars.length - 1));
          return chars[idx];
        }).join('');
        console.log(`\n  ${spark}`);
        console.log(`  ${C.dim}min=${min} max=${max} count=${values.length}${C.reset}\n`);
        break;
      }
      default:
        console.log(`${C.error}未知子命令: ${subCmd}。用法: /chart bar|spark ...${C.reset}`);
    }
  }

  /** /replace 命令：文件内文本替换 */
  private handleReplace(arg: string): void {
    if (!arg) {
      console.log(`${C.dim}用法: /replace [--apply] [--regex] <file> <pattern> <replacement>${C.reset}`);
      console.log(`${C.dim}  默认仅预览差异，加 --apply 实际写入文件${C.reset}`);
      return;
    }

    // 解析参数
    const tokens = arg.split(/\s+/);
    let apply = false;
    let useRegex = false;
    const parts: string[] = [];

    for (const token of tokens) {
      if (token === '--apply') { apply = true; continue; }
      if (token === '--regex') { useRegex = true; continue; }
      parts.push(token);
    }

    if (parts.length < 3) {
      console.log(`${C.error}参数不足。用法: /replace [--apply] [--regex] <file> <pattern> <replacement>${C.reset}`);
      return;
    }

    const filePath = path.isAbsolute(parts[0]) ? parts[0] : path.resolve(this.config.cwd, parts[0]);
    const pattern = parts[1];
    const replacement = parts[2];

    if (!fs.existsSync(filePath)) {
      console.log(`${C.error}文件不存在: ${filePath}${C.reset}`);
      return;
    }

    let content: string;
    try {
      content = fs.readFileSync(filePath, 'utf-8');
    } catch (e) {
      console.log(`${C.error}读取文件失败: ${e}${C.reset}`);
      return;
    }

    // 执行替换
    let count = 0;
    let result: string;
    if (useRegex) {
      try {
        const regex = new RegExp(pattern, 'g');
        result = content.replace(regex, () => { count++; return replacement; });
      } catch (e) {
        console.log(`${C.error}无效正则: ${e}${C.reset}`);
        return;
      }
    } else {
      result = content;
      while (result.includes(pattern)) {
        result = result.replace(pattern, replacement);
        count++;
      }
    }

    if (count === 0) {
      console.log(`${C.dim}未找到匹配项: "${pattern}"${C.reset}`);
      return;
    }

    // 显示差异预览
    const origLines = content.split('\n');
    const modLines = result.split('\n');
    const maxLen = Math.max(origLines.length, modLines.length);
    console.log(`\n${C.dim}找到 ${count} 处匹配:${C.reset}`);

    let shown = 0;
    for (let i = 0; i < maxLen && shown < 20; i++) {
      if (origLines[i] !== modLines[i]) {
        console.log(`  ${C.error}- ${origLines[i] ?? ''}${C.reset}`);
        console.log(`  ${C.toolRo}+ ${modLines[i] ?? ''}${C.reset}`);
        shown++;
      }
    }
    if (shown >= 20) {
      console.log(`${C.dim}  ... 更多变化已省略${C.reset}`);
    }

    if (apply) {
      fs.writeFileSync(filePath, result, 'utf-8');
      console.log(`\n${C.toolRo}✓ 已写入 ${count} 处替换到 ${path.basename(filePath)}${C.reset}\n`);
    } else {
      console.log(`\n${C.dim}预览模式，加 --apply 实际写入${C.reset}\n`);
    }
  }

  /** /bench 命令：命令基准测试 */
  private handleBench(arg: string): void {
    if (!arg) {
      console.log(`${C.dim}用法: /bench [N] <command>${C.reset}`);
      console.log(`${C.dim}  执行命令 N 次（默认 3），显示性能统计${C.reset}`);
      return;
    }

    // 解析参数
    let iterations = 3;
    let command = arg.trim();
    const match = command.match(/^(\d+)\s+(.+)/);
    if (match) {
      iterations = parseInt(match[1], 10);
      command = match[2];
    }

    if (iterations < 1 || iterations > 100) {
      console.log(`${C.error}迭代次数须在 1-100 之间${C.reset}`);
      return;
    }

    console.log(`\n${C.dim}基准测试: ${command}${C.reset}`);
    console.log(`${C.dim}迭代次数: ${iterations}${C.reset}\n`);

    const times: number[] = [];
    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      try {
        child_process.execSync(command, {
          cwd: this.config.cwd,
          stdio: 'pipe',
          encoding: 'utf-8',
          timeout: 30000,
        });
      } catch {
        // 命令失败也记录时间
      }
      const elapsed = performance.now() - start;
      times.push(elapsed);

      const fmtTime = elapsed < 1000 ? `${elapsed.toFixed(1)}ms` : `${(elapsed / 1000).toFixed(2)}s`;
      console.log(`  ${C.dim}#${i + 1}${C.reset} ${fmtTime}`);
    }

    // 计算统计
    const sorted = [...times].sort((a, b) => a - b);
    const sum = times.reduce((a, b) => a + b, 0);
    const avg = sum / times.length;
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const variance = times.reduce((s, t) => s + (t - avg) ** 2, 0) / times.length;
    const stddev = Math.sqrt(variance);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];

    const fmt = (ms: number) => ms < 1000 ? `${ms.toFixed(1)}ms` : `${(ms / 1000).toFixed(2)}s`;

    console.log(`\n${C.dim}─── 统计 ───${C.reset}`);
    console.log(`  平均   ${fmt(avg)}`);
    console.log(`  中位数 ${fmt(median)}`);
    console.log(`  最快   ${fmt(min)}`);
    console.log(`  最慢   ${fmt(max)}`);
    console.log(`  标准差 ${fmt(stddev)}`);
    console.log('');
  }

  /** /size 命令：文件/目录大小分析 */
  private handleSize(arg: string): void {
    const targetPath = arg
      ? (path.isAbsolute(arg) ? arg : path.resolve(this.config.cwd, arg))
      : this.config.cwd;

    if (!fs.existsSync(targetPath)) {
      console.log(`${C.error}路径不存在: ${targetPath}${C.reset}`);
      return;
    }

    const stat = fs.statSync(targetPath);
    const fmtSize = (bytes: number) => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    };

    if (!stat.isDirectory()) {
      // 单文件
      console.log(`\n  ${path.basename(targetPath)}: ${fmtSize(stat.size)}\n`);
      return;
    }

    // 目录分析
    const IGNORE = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.cache', 'coverage']);
    const files: Array<{ path: string; size: number }> = [];
    let totalSize = 0;

    const walk = (dir: string) => {
      let entries: fs.Dirent[];
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
      for (const entry of entries) {
        if (entry.isDirectory() && IGNORE.has(entry.name)) continue;
        if (entry.name.startsWith('.') && entry.isDirectory()) continue;
        const fp = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(fp);
        } else {
          try {
            const s = fs.statSync(fp).size;
            files.push({ path: fp, size: s });
            totalSize += s;
          } catch { /* skip */ }
        }
      }
    };
    walk(targetPath);

    if (files.length === 0) {
      console.log(`${C.dim}（空目录或无可分析文件）${C.reset}`);
      return;
    }

    // 按大小排序 top 15
    files.sort((a, b) => b.size - a.size);
    const short = (fp: string) => path.relative(targetPath, fp);

    console.log(`\n${C.dim}目录: ${targetPath}${C.reset}`);
    console.log(`${C.dim}总大小: ${fmtSize(totalSize)} (${files.length} 文件)${C.reset}\n`);
    console.log(`${C.dim}最大文件 (Top 15):${C.reset}`);

    const top = files.slice(0, 15);
    const maxNameLen = Math.min(40, Math.max(...top.map(f => short(f.path).length)));
    for (const f of top) {
      const name = short(f.path).padEnd(maxNameLen);
      const pct = ((f.size / totalSize) * 100).toFixed(1);
      console.log(`  ${name}  ${fmtSize(f.size).padStart(10)}  ${pct}%`);
    }

    // 按扩展名统计
    const extMap = new Map<string, { count: number; size: number }>();
    for (const f of files) {
      const ext = path.extname(f.path) || '(none)';
      const e = extMap.get(ext) || { count: 0, size: 0 };
      e.count++;
      e.size += f.size;
      extMap.set(ext, e);
    }
    const extGroups = [...extMap.entries()].sort((a, b) => b[1].size - a[1].size);

    console.log(`\n${C.dim}按扩展名:${C.reset}`);
    for (const [ext, info] of extGroups.slice(0, 10)) {
      const pct = ((info.size / totalSize) * 100).toFixed(1);
      console.log(`  ${ext.padEnd(12)} ${String(info.count).padStart(5)} 文件  ${fmtSize(info.size).padStart(10)}  ${pct}%`);
    }
    console.log('');
  }

  /** /dupfind 命令：查找重复文件 */
  private handleDupfind(arg: string): void {
    const targetPath = arg
      ? (path.isAbsolute(arg) ? arg : path.resolve(this.config.cwd, arg))
      : this.config.cwd;

    if (!fs.existsSync(targetPath)) {
      console.log(`${C.error}路径不存在: ${targetPath}${C.reset}`);
      return;
    }

    const IGNORE = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.cache']);
    const hashMap = new Map<string, string[]>();

    const fmtSize = (bytes: number) => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    console.log(`${C.dim}扫描中...${C.reset}`);

    const walk = (dir: string) => {
      let entries: fs.Dirent[];
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
      for (const entry of entries) {
        if (entry.isDirectory() && IGNORE.has(entry.name)) continue;
        if (entry.name.startsWith('.') && entry.isDirectory()) continue;
        const fp = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(fp);
        } else {
          try {
            const stat = fs.statSync(fp);
            if (stat.size === 0) continue;
            const content = fs.readFileSync(fp);
            const hash = crypto.createHash('md5').update(content).digest('hex');
            const existing = hashMap.get(hash) || [];
            existing.push(fp);
            hashMap.set(hash, existing);
          } catch { /* skip */ }
        }
      }
    };
    walk(targetPath);

    // 过滤出重复组
    const duplicates: Array<{ hash: string; files: string[]; size: number }> = [];
    for (const [hash, files] of hashMap) {
      if (files.length > 1) {
        const size = fs.statSync(files[0]).size;
        duplicates.push({ hash, files, size });
      }
    }

    if (duplicates.length === 0) {
      console.log(`${C.toolRo}未找到重复文件${C.reset}`);
      return;
    }

    // 按可回收空间排序
    duplicates.sort((a, b) => (b.size * (b.files.length - 1)) - (a.size * (a.files.length - 1)));

    let totalReclaimable = 0;
    console.log(`\n${C.dim}找到 ${duplicates.length} 组重复文件:${C.reset}\n`);

    for (let i = 0; i < Math.min(duplicates.length, 20); i++) {
      const group = duplicates[i];
      const reclaimable = group.size * (group.files.length - 1);
      totalReclaimable += reclaimable;

      console.log(`  ${C.dim}组 ${i + 1}${C.reset} (${fmtSize(group.size)} x ${group.files.length} 文件, 可回收 ${fmtSize(reclaimable)}):`);
      for (const f of group.files) {
        console.log(`    ${path.relative(targetPath, f)}`);
      }
    }

    if (duplicates.length > 20) {
      for (let i = 20; i < duplicates.length; i++) {
        totalReclaimable += duplicates[i].size * (duplicates[i].files.length - 1);
      }
      console.log(`\n${C.dim}... 还有 ${duplicates.length - 20} 组${C.reset}`);
    }

    console.log(`\n${C.dim}总可回收空间: ${fmtSize(totalReclaimable)}${C.reset}\n`);
  }

  /** /wc 命令：文件统计 */
  private handleWc(arg: string): void {
    if (!arg) {
      console.log(`${C.dim}用法: /wc <file|dir>${C.reset}`);
      return;
    }

    const targetPath = path.isAbsolute(arg) ? arg : path.resolve(this.config.cwd, arg);
    if (!fs.existsSync(targetPath)) {
      console.log(`${C.error}路径不存在: ${targetPath}${C.reset}`);
      return;
    }

    const TEXT_EXTS = new Set([
      '.ts', '.js', '.tsx', '.jsx', '.json', '.md', '.txt', '.html', '.css',
      '.scss', '.less', '.yaml', '.yml', '.xml', '.csv', '.py', '.rb', '.go',
      '.rs', '.java', '.c', '.cpp', '.h', '.hpp', '.sh', '.bash', '.zsh',
      '.toml', '.ini', '.cfg', '.conf', '.sql', '.vue', '.svelte',
    ]);

    const countContent = (content: string) => {
      if (content.length === 0) return { lines: 0, words: 0, chars: 0, bytes: 0 };
      const lines = content.split('\n');
      const actualLines = content.endsWith('\n') ? lines.length - 1 : lines.length;
      const words = content.split(/\s+/).filter(w => w.length > 0).length;
      return { lines: actualLines, words, chars: content.length, bytes: Buffer.byteLength(content, 'utf-8') };
    };

    const stat = fs.statSync(targetPath);
    if (!stat.isDirectory()) {
      // 单文件
      try {
        const content = fs.readFileSync(targetPath, 'utf-8');
        const stats = countContent(content);
        console.log(`\n  ${path.basename(targetPath)}:`);
        console.log(`    行数: ${stats.lines.toLocaleString()}`);
        console.log(`    词数: ${stats.words.toLocaleString()}`);
        console.log(`    字符: ${stats.chars.toLocaleString()}`);
        console.log(`    字节: ${stats.bytes.toLocaleString()}\n`);
      } catch {
        console.log(`${C.error}无法读取文件${C.reset}`);
      }
      return;
    }

    // 目录模式
    const IGNORE = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.cache']);
    const results: Array<{ name: string; lines: number; words: number; chars: number }> = [];
    let totalLines = 0, totalWords = 0, totalChars = 0;

    const walk = (dir: string) => {
      let entries: fs.Dirent[];
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
      for (const entry of entries) {
        if (entry.isDirectory() && IGNORE.has(entry.name)) continue;
        if (entry.name.startsWith('.') && entry.isDirectory()) continue;
        const fp = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(fp);
        } else {
          const ext = path.extname(entry.name).toLowerCase();
          if (!TEXT_EXTS.has(ext) && ext !== '') continue;
          try {
            const content = fs.readFileSync(fp, 'utf-8');
            const stats = countContent(content);
            results.push({ name: path.relative(targetPath, fp), ...stats });
            totalLines += stats.lines;
            totalWords += stats.words;
            totalChars += stats.chars;
          } catch { /* skip binary */ }
        }
      }
    };
    walk(targetPath);

    if (results.length === 0) {
      console.log(`${C.dim}无文本文件${C.reset}`);
      return;
    }

    // 按行数降序显示 top 15
    results.sort((a, b) => b.lines - a.lines);
    const maxNameLen = Math.min(40, Math.max(...results.slice(0, 15).map(r => r.name.length)));

    console.log(`\n${C.dim}文件统计 (${results.length} 个文本文件):${C.reset}\n`);
    console.log(`  ${'文件'.padEnd(maxNameLen)}  ${'行数'.padStart(8)}  ${'词数'.padStart(8)}  ${'字符'.padStart(10)}`);
    console.log(`  ${'─'.repeat(maxNameLen)}  ${'─'.repeat(8)}  ${'─'.repeat(8)}  ${'─'.repeat(10)}`);

    for (const r of results.slice(0, 15)) {
      console.log(`  ${r.name.padEnd(maxNameLen)}  ${String(r.lines).padStart(8)}  ${String(r.words).padStart(8)}  ${String(r.chars).padStart(10)}`);
    }
    if (results.length > 15) {
      console.log(`  ${C.dim}... 还有 ${results.length - 15} 个文件${C.reset}`);
    }

    console.log(`  ${'─'.repeat(maxNameLen)}  ${'─'.repeat(8)}  ${'─'.repeat(8)}  ${'─'.repeat(10)}`);
    console.log(`  ${'合计'.padEnd(maxNameLen)}  ${String(totalLines).padStart(8)}  ${String(totalWords).padStart(8)}  ${String(totalChars).padStart(10)}`);
    console.log('');
  }

  /** /head /tail 命令：查看文件头部或尾部 */
  private handleHeadTail(arg: string, mode: 'head' | 'tail'): void {
    if (!arg) {
      console.log(`${C.dim}用法: /${mode} [N] <file>  （默认 10 行）${C.reset}`);
      return;
    }

    // 解析参数
    const parts = arg.trim().split(/\s+/);
    let n = 10;
    let filePath: string;

    if (parts.length >= 2 && /^\d+$/.test(parts[0])) {
      n = parseInt(parts[0], 10);
      filePath = parts.slice(1).join(' ');
    } else {
      filePath = parts.join(' ');
    }

    filePath = path.isAbsolute(filePath) ? filePath : path.resolve(this.config.cwd, filePath);

    if (!fs.existsSync(filePath)) {
      console.log(`${C.error}文件不存在: ${filePath}${C.reset}`);
      return;
    }

    let content: string;
    try {
      content = fs.readFileSync(filePath, 'utf-8');
    } catch {
      console.log(`${C.error}无法读取文件${C.reset}`);
      return;
    }

    const allLines = content.split('\n');
    // 去除文件末尾空行
    if (allLines.length > 0 && allLines[allLines.length - 1] === '') {
      allLines.pop();
    }

    let selectedLines: string[];
    let startLineNum: number;

    if (mode === 'head') {
      selectedLines = allLines.slice(0, n);
      startLineNum = 1;
    } else {
      selectedLines = allLines.slice(-n);
      startLineNum = Math.max(1, allLines.length - n + 1);
    }

    console.log(`\n${C.dim}${path.basename(filePath)} (${mode} ${n} 行, 共 ${allLines.length} 行):${C.reset}\n`);

    // 添加行号
    const maxWidth = String(startLineNum + selectedLines.length - 1).length;
    for (let i = 0; i < selectedLines.length; i++) {
      const num = String(startLineNum + i).padStart(maxWidth);
      console.log(`  ${C.dim}${num}${C.reset} │ ${selectedLines[i]}`);
    }
    console.log('');
  }

  /** /json 命令：JSON 美化和查询 */
  private handleJson(arg: string): void {
    if (!arg) {
      console.log(`${C.dim}用法: /json <file> [path]${C.reset}`);
      console.log(`${C.dim}  /json data.json            美化显示${C.reset}`);
      console.log(`${C.dim}  /json data.json .users[0]   查询路径${C.reset}`);
      return;
    }

    const parts = arg.split(/\s+/);
    const filePath = path.isAbsolute(parts[0]) ? parts[0] : path.resolve(this.config.cwd, parts[0]);
    const queryPath = parts[1] || '';

    if (!fs.existsSync(filePath)) {
      console.log(`${C.error}文件不存在: ${filePath}${C.reset}`);
      return;
    }

    let content: string;
    try {
      content = fs.readFileSync(filePath, 'utf-8');
    } catch {
      console.log(`${C.error}无法读取文件${C.reset}`);
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      console.log(`${C.error}无效 JSON: ${e}${C.reset}`);
      return;
    }

    if (queryPath) {
      // 查询模式
      const queryParts = queryPath
        .replace(/\[(\d+)\]/g, '.$1')
        .split('.')
        .filter(Boolean);

      let current: unknown = parsed;
      for (const part of queryParts) {
        if (current === null || current === undefined || typeof current !== 'object') {
          console.log(`${C.error}路径不存在: ${queryPath}${C.reset}`);
          return;
        }
        current = (current as Record<string, unknown>)[part];
      }

      if (current === undefined) {
        console.log(`${C.error}路径不存在: ${queryPath}${C.reset}`);
        return;
      }

      const output = typeof current === 'object' && current !== null
        ? JSON.stringify(current, null, 2)
        : String(current);
      console.log(`\n${output}\n`);
    } else {
      // 美化模式 + 概览
      const pretty = JSON.stringify(parsed, null, 2);
      const lines = pretty.split('\n');
      const maxLines = 60;

      console.log(`\n${C.dim}${path.basename(filePath)}:${C.reset}\n`);
      for (let i = 0; i < Math.min(lines.length, maxLines); i++) {
        console.log(`  ${lines[i]}`);
      }
      if (lines.length > maxLines) {
        console.log(`\n${C.dim}  ... 省略 ${lines.length - maxLines} 行（共 ${lines.length} 行）${C.reset}`);
      }
      console.log('');
    }
  }

  /** /lint 命令：基本代码质量检查 */
  private handleLint(arg: string): void {
    if (!arg) {
      console.log(`${C.dim}用法: /lint <file|dir>${C.reset}`);
      return;
    }

    const targetPath = path.isAbsolute(arg) ? arg : path.resolve(this.config.cwd, arg);
    if (!fs.existsSync(targetPath)) {
      console.log(`${C.error}路径不存在: ${targetPath}${C.reset}`);
      return;
    }

    const CODE_EXTS = new Set(['.ts', '.js', '.tsx', '.jsx', '.mjs', '.cjs']);
    const filesToLint: string[] = [];

    const stat = fs.statSync(targetPath);
    if (stat.isDirectory()) {
      const IGNORE = new Set(['node_modules', '.git', 'dist', 'build']);
      const walk = (dir: string) => {
        let entries: fs.Dirent[];
        try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
        for (const entry of entries) {
          if (entry.isDirectory() && IGNORE.has(entry.name)) continue;
          if (entry.name.startsWith('.') && entry.isDirectory()) continue;
          const fp = path.join(dir, entry.name);
          if (entry.isDirectory()) walk(fp);
          else if (CODE_EXTS.has(path.extname(entry.name))) filesToLint.push(fp);
        }
      };
      walk(targetPath);
    } else {
      filesToLint.push(targetPath);
    }

    if (filesToLint.length === 0) {
      console.log(`${C.dim}无代码文件可检查${C.reset}`);
      return;
    }

    let totalIssues = 0;
    const fileIssues: Array<{ file: string; count: number }> = [];

    for (const fp of filesToLint) {
      let content: string;
      try { content = fs.readFileSync(fp, 'utf-8'); } catch { continue; }
      const lines = content.split('\n');
      const issues: Array<{ line: number; rule: string; message: string }> = [];

      // 过长行
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].length > 120) {
          issues.push({ line: i + 1, rule: 'max-line-length', message: `行长度 ${lines[i].length} > 120` });
        }
      }

      // console.log
      for (let i = 0; i < lines.length; i++) {
        const m = lines[i].match(/console\.(log|debug)\s*\(/);
        if (m) {
          const trimmed = lines[i].trimStart();
          if (!trimmed.startsWith('//') && !trimmed.startsWith('*')) {
            issues.push({ line: i + 1, rule: 'no-console', message: `${m[0].slice(0, -1)}()` });
          }
        }
      }

      // TODO/FIXME
      for (let i = 0; i < lines.length; i++) {
        const m = lines[i].match(/\b(TODO|FIXME|HACK|XXX)\b/);
        if (m) issues.push({ line: i + 1, rule: 'no-todo', message: `${m[1]} 注释` });
      }

      // 空 catch
      for (let i = 0; i < lines.length; i++) {
        if (/catch\s*[\({]/.test(lines[i]) && i + 1 < lines.length && /^\s*\}\s*$/.test(lines[i + 1])) {
          issues.push({ line: i + 1, rule: 'no-empty-catch', message: '空 catch 块' });
        }
      }

      // 连续空行
      let blankCount = 0;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim() === '') { blankCount++; if (blankCount === 3) issues.push({ line: i + 1, rule: 'no-multiple-empty-lines', message: '3+ 连续空行' }); }
        else blankCount = 0;
      }

      if (issues.length > 0) {
        const rel = path.relative(stat.isDirectory() ? targetPath : this.config.cwd, fp);
        fileIssues.push({ file: rel, count: issues.length });
        console.log(`\n${C.toolRo}${rel}${C.reset}`);
        for (const issue of issues.slice(0, 10)) {
          console.log(`  ${C.dim}L${issue.line}${C.reset} ${issue.rule}: ${issue.message}`);
        }
        if (issues.length > 10) {
          console.log(`  ${C.dim}... 还有 ${issues.length - 10} 个问题${C.reset}`);
        }
        totalIssues += issues.length;
      }
    }

    console.log(`\n${C.dim}─── 检查完成 ───${C.reset}`);
    console.log(`  文件: ${filesToLint.length}`);
    console.log(`  问题: ${totalIssues}`);
    if (totalIssues === 0) {
      console.log(`  ${C.toolRo}全部通过${C.reset}`);
    }
    console.log('');
  }

  /** /diffstat 命令：Git diff 可视化统计 */
  private handleDiffstat(arg: string): void {
    try {
      child_process.execSync('git rev-parse --git-dir', { cwd: this.config.cwd, stdio: 'ignore' });
    } catch {
      console.log(`${C.error}当前目录不是 git 仓库${C.reset}`);
      return;
    }

    const ref = arg || 'HEAD';
    let output: string;
    try {
      // 如果是 HEAD 且没有提交，使用 --cached
      const gitCmd = arg ? `git diff ${ref} --stat` : 'git diff --stat';
      output = child_process.execSync(gitCmd, {
        cwd: this.config.cwd,
        encoding: 'utf-8',
        maxBuffer: 1024 * 1024,
      });
    } catch {
      try {
        output = child_process.execSync(`git diff --cached --stat`, {
          cwd: this.config.cwd,
          encoding: 'utf-8',
          maxBuffer: 1024 * 1024,
        });
      } catch {
        console.log(`${C.error}git diff 失败${C.reset}`);
        return;
      }
    }

    if (!output.trim()) {
      console.log(`${C.dim}无变更${C.reset}`);
      return;
    }

    // 解析 git diff --stat
    const lines = output.trim().split('\n');
    const entries: Array<{ file: string; added: number; deleted: number }> = [];

    for (const line of lines) {
      const match = line.match(/^\s*(.+?)\s*\|\s*(\d+)\s*([+-]*)\s*$/);
      if (match) {
        entries.push({
          file: match[1].trim(),
          added: (match[3].match(/\+/g) || []).length,
          deleted: (match[3].match(/-/g) || []).length,
        });
      }
    }

    if (entries.length === 0) {
      // 直接显示 git 原始输出
      console.log(output);
      return;
    }

    let totalAdded = 0, totalDeleted = 0;
    const maxFileLen = Math.min(45, Math.max(...entries.map(e => e.file.length)));

    console.log(`\n${C.dim}Git diff 统计:${C.reset}\n`);

    for (const entry of entries) {
      totalAdded += entry.added;
      totalDeleted += entry.deleted;
      const total = entry.added + entry.deleted;
      const maxBar = 30;
      const scale = total > maxBar ? maxBar / total : 1;
      const addBar = Math.round(entry.added * scale);
      const delBar = Math.round(entry.deleted * scale);
      const file = entry.file.length > maxFileLen
        ? '...' + entry.file.slice(-(maxFileLen - 3))
        : entry.file.padEnd(maxFileLen);

      const addStr = `\x1b[32m${'+'.repeat(addBar)}\x1b[0m`;
      const delStr = `\x1b[31m${'-'.repeat(delBar)}\x1b[0m`;
      console.log(`  ${file} │ ${String(total).padStart(4)} ${addStr}${delStr}`);
    }

    console.log(`\n${C.dim}  ${entries.length} 文件变更, \x1b[32m+${totalAdded}\x1b[0m${C.dim} / \x1b[31m-${totalDeleted}\x1b[0m${C.dim} 行${C.reset}\n`);
  }

  /** /envcheck 命令：环境健康检查 */
  private handleEnvcheck(): void {
    const dir = this.config.cwd;
    const results: Array<{ name: string; status: string; message: string }> = [];
    const statusIcon = (s: string) => s === 'ok' ? '✓' : s === 'warn' ? '⚠' : s === 'error' ? '✗' : 'ℹ';
    const statusColor = (s: string) => s === 'ok' ? C.toolRo : s === 'error' ? C.error : C.dim;

    // Node 版本
    results.push({ name: 'Node.js', status: 'info', message: process.version });

    // 平台
    results.push({ name: '平台', status: 'info', message: `${os.platform()} ${os.arch()}` });

    // Git
    try {
      const branch = child_process.execSync('git rev-parse --abbrev-ref HEAD', {
        cwd: dir, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'],
      }).trim();
      results.push({ name: 'Git 分支', status: 'ok', message: branch });

      const status = child_process.execSync('git status --porcelain', {
        cwd: dir, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'],
      }).trim();
      const changedFiles = status ? status.split('\n').length : 0;
      results.push({
        name: 'Git 状态',
        status: changedFiles > 0 ? 'warn' : 'ok',
        message: changedFiles > 0 ? `${changedFiles} 个未提交文件` : '工作区干净',
      });
    } catch {
      results.push({ name: 'Git', status: 'warn', message: '非 Git 仓库' });
    }

    // 项目文件检查
    const checks = [
      ['package.json', 'package.json'],
      ['tsconfig.json', 'TypeScript 配置'],
      ['.gitignore', '.gitignore'],
    ];
    for (const [file, label] of checks) {
      const exists = fs.existsSync(path.join(dir, file));
      results.push({ name: label, status: exists ? 'ok' : 'info', message: exists ? '存在' : '不存在' });
    }

    // 包管理器
    if (fs.existsSync(path.join(dir, 'pnpm-lock.yaml'))) {
      results.push({ name: '包管理器', status: 'info', message: 'pnpm' });
    } else if (fs.existsSync(path.join(dir, 'yarn.lock'))) {
      results.push({ name: '包管理器', status: 'info', message: 'yarn' });
    } else if (fs.existsSync(path.join(dir, 'package-lock.json'))) {
      results.push({ name: '包管理器', status: 'info', message: 'npm' });
    } else if (fs.existsSync(path.join(dir, 'bun.lockb'))) {
      results.push({ name: '包管理器', status: 'info', message: 'bun' });
    }

    // node_modules
    const nmDir = path.join(dir, 'node_modules');
    if (fs.existsSync(nmDir) && fs.statSync(nmDir).isDirectory()) {
      try {
        const count = fs.readdirSync(nmDir).filter(f => !f.startsWith('.')).length;
        results.push({ name: 'node_modules', status: 'ok', message: `${count} 个包` });
      } catch {
        results.push({ name: 'node_modules', status: 'ok', message: '已安装' });
      }
    } else if (fs.existsSync(path.join(dir, 'package.json'))) {
      results.push({ name: 'node_modules', status: 'error', message: '未安装，需运行 npm install' });
    }

    // 依赖统计
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf-8'));
      const deps = Object.keys(pkg.dependencies || {}).length;
      const devDeps = Object.keys(pkg.devDependencies || {}).length;
      if (deps + devDeps > 0) {
        results.push({ name: '依赖', status: 'info', message: `${deps} 依赖, ${devDeps} 开发依赖` });
      }
    } catch { /* no package.json */ }

    // 显示结果
    console.log(`\n${C.dim}环境检查: ${dir}${C.reset}\n`);
    const maxNameLen = Math.max(...results.map(r => r.name.length));
    for (const r of results) {
      const icon = statusIcon(r.status);
      const color = statusColor(r.status);
      console.log(`  ${color}${icon}${C.reset} ${r.name.padEnd(maxNameLen + 2)} ${r.message}`);
    }
    console.log('');
  }

  /** /base64 命令：Base64 编解码 */
  private handleBase64(arg: string): void {
    if (!arg) {
      console.log(`${C.dim}用法:${C.reset}`);
      console.log(`  /base64 encode <text>      编码文本`);
      console.log(`  /base64 decode <encoded>   解码 Base64`);
      console.log(`  /base64 file <path>        编码文件内容`);
      return;
    }

    const parts = arg.split(/\s+/);
    const subCmd = parts[0];
    const rest = parts.slice(1).join(' ');

    switch (subCmd) {
      case 'encode': {
        if (!rest) {
          console.log(`${C.error}用法: /base64 encode <text>${C.reset}`);
          return;
        }
        const encoded = Buffer.from(rest, 'utf-8').toString('base64');
        console.log(`\n  ${encoded}\n`);
        break;
      }
      case 'decode': {
        if (!rest) {
          console.log(`${C.error}用法: /base64 decode <encoded>${C.reset}`);
          return;
        }
        try {
          const cleaned = rest.replace(/\s/g, '');
          const decoded = Buffer.from(cleaned, 'base64').toString('utf-8');
          console.log(`\n  ${decoded}\n`);
        } catch {
          console.log(`${C.error}无效 Base64${C.reset}`);
        }
        break;
      }
      case 'file': {
        const filePath = rest ? (path.isAbsolute(rest) ? rest : path.resolve(this.config.cwd, rest)) : '';
        if (!filePath || !fs.existsSync(filePath)) {
          console.log(`${C.error}文件不存在: ${rest || '(空)'}${C.reset}`);
          return;
        }
        try {
          const content = fs.readFileSync(filePath);
          const encoded = content.toString('base64');
          const preview = encoded.length > 200 ? encoded.slice(0, 200) + '...' : encoded;
          console.log(`\n  ${C.dim}${path.basename(filePath)} (${content.length} bytes → ${encoded.length} chars):${C.reset}`);
          console.log(`  ${preview}\n`);
        } catch {
          console.log(`${C.error}读取文件失败${C.reset}`);
        }
        break;
      }
      default:
        // 自动检测：如果看起来像 base64 就解码，否则编码
        if (/^[A-Za-z0-9+/]+=*$/.test(arg.replace(/\s/g, '')) && arg.length > 3) {
          try {
            const decoded = Buffer.from(arg.replace(/\s/g, ''), 'base64').toString('utf-8');
            console.log(`\n  ${C.dim}(自动解码)${C.reset} ${decoded}\n`);
          } catch {
            const encoded = Buffer.from(arg, 'utf-8').toString('base64');
            console.log(`\n  ${C.dim}(自动编码)${C.reset} ${encoded}\n`);
          }
        } else {
          const encoded = Buffer.from(arg, 'utf-8').toString('base64');
          console.log(`\n  ${C.dim}(自动编码)${C.reset} ${encoded}\n`);
        }
    }
  }

  /** /hash 命令：文件哈希计算 */
  private handleHash(arg: string): void {
    if (!arg) {
      console.log(`${C.dim}用法: /hash [algo] <file>${C.reset}`);
      console.log(`${C.dim}  /hash file.txt          显示 MD5/SHA1/SHA256${C.reset}`);
      console.log(`${C.dim}  /hash sha256 file.txt   指定算法${C.reset}`);
      return;
    }

    const parts = arg.split(/\s+/);
    const ALGOS = new Set(['md5', 'sha1', 'sha256', 'sha512', 'sha384']);
    let algorithm: string | null = null;
    let filePath: string;

    if (parts.length >= 2 && ALGOS.has(parts[0].toLowerCase())) {
      algorithm = parts[0].toLowerCase();
      filePath = parts.slice(1).join(' ');
    } else {
      filePath = parts.join(' ');
    }

    filePath = path.isAbsolute(filePath) ? filePath : path.resolve(this.config.cwd, filePath);

    if (!fs.existsSync(filePath)) {
      console.log(`${C.error}文件不存在: ${filePath}${C.reset}`);
      return;
    }

    let content: Buffer;
    try {
      content = fs.readFileSync(filePath);
    } catch {
      console.log(`${C.error}无法读取文件${C.reset}`);
      return;
    }

    const fmtSize = (bytes: number) => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    console.log(`\n${C.dim}${path.basename(filePath)} (${fmtSize(content.length)}):${C.reset}\n`);

    if (algorithm) {
      const hash = crypto.createHash(algorithm).update(content).digest('hex');
      console.log(`  ${algorithm.toUpperCase().padEnd(8)} ${hash}`);
    } else {
      for (const algo of ['md5', 'sha1', 'sha256']) {
        const hash = crypto.createHash(algo).update(content).digest('hex');
        console.log(`  ${algo.toUpperCase().padEnd(8)} ${hash}`);
      }
    }
    console.log('');
  }

  /** /count 命令：代码行数统计 */
  private handleCount(arg: string): void {
    const targetPath = arg
      ? (path.isAbsolute(arg) ? arg : path.resolve(this.config.cwd, arg))
      : this.config.cwd;

    if (!fs.existsSync(targetPath)) {
      console.log(`${C.error}路径不存在: ${targetPath}${C.reset}`);
      return;
    }

    const CODE_EXTS = new Set([
      '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py', '.go', '.rs',
      '.java', '.c', '.cpp', '.h', '.hpp', '.css', '.scss', '.html',
      '.json', '.yaml', '.yml', '.md', '.sql', '.sh', '.vue', '.svelte',
    ]);
    const LANG_MAP: Record<string, string> = {
      '.ts': 'TypeScript', '.tsx': 'TypeScript', '.js': 'JavaScript', '.jsx': 'JavaScript',
      '.mjs': 'JavaScript', '.cjs': 'JavaScript', '.py': 'Python', '.go': 'Go',
      '.rs': 'Rust', '.java': 'Java', '.c': 'C', '.cpp': 'C++', '.h': 'C/C++',
      '.hpp': 'C++', '.css': 'CSS', '.scss': 'SCSS', '.html': 'HTML',
      '.json': 'JSON', '.yaml': 'YAML', '.yml': 'YAML', '.md': 'Markdown',
      '.sql': 'SQL', '.sh': 'Shell', '.vue': 'Vue', '.svelte': 'Svelte',
    };
    const IGNORE = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.cache']);

    const langStats = new Map<string, { files: number; code: number; comment: number; blank: number }>();

    const countFile = (content: string, ext: string) => {
      const lines = content.split('\n');
      let code = 0, comment = 0, blank = 0, inBlock = false;
      for (const line of lines) {
        const t = line.trim();
        if (t === '') { blank++; continue; }
        if (inBlock) { comment++; if (t.includes('*/')) inBlock = false; continue; }
        if (t.startsWith('/*')) { comment++; if (!t.includes('*/')) inBlock = true; continue; }
        if ((t.startsWith('//') || t.startsWith('#')) && !['.json', '.html', '.css'].includes(ext)) { comment++; continue; }
        code++;
      }
      return { code, comment, blank };
    };

    const walk = (dir: string) => {
      let entries: fs.Dirent[];
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
      for (const entry of entries) {
        if (entry.isDirectory() && IGNORE.has(entry.name)) continue;
        if (entry.name.startsWith('.') && entry.isDirectory()) continue;
        const fp = path.join(dir, entry.name);
        if (entry.isDirectory()) { walk(fp); continue; }
        const ext = path.extname(entry.name).toLowerCase();
        if (!CODE_EXTS.has(ext)) continue;
        try {
          const content = fs.readFileSync(fp, 'utf-8');
          const stats = countFile(content, ext);
          const lang = LANG_MAP[ext] || ext;
          const existing = langStats.get(lang) || { files: 0, code: 0, comment: 0, blank: 0 };
          existing.files++;
          existing.code += stats.code;
          existing.comment += stats.comment;
          existing.blank += stats.blank;
          langStats.set(lang, existing);
        } catch { /* skip binary */ }
      }
    };

    const stat = fs.statSync(targetPath);
    if (stat.isDirectory()) {
      walk(targetPath);
    } else {
      const ext = path.extname(targetPath).toLowerCase();
      try {
        const content = fs.readFileSync(targetPath, 'utf-8');
        const stats = countFile(content, ext);
        const lang = LANG_MAP[ext] || ext || 'Unknown';
        langStats.set(lang, { files: 1, ...stats });
      } catch {
        console.log(`${C.error}无法读取文件${C.reset}`);
        return;
      }
    }

    if (langStats.size === 0) {
      console.log(`${C.dim}无代码文件${C.reset}`);
      return;
    }

    const sorted = [...langStats.entries()].sort((a, b) => b[1].code - a[1].code);
    let totalFiles = 0, totalCode = 0, totalComment = 0, totalBlank = 0;

    const maxLangLen = Math.max(8, ...sorted.map(([l]) => l.length));

    console.log(`\n${C.dim}代码行数统计:${C.reset}\n`);
    console.log(`  ${'语言'.padEnd(maxLangLen)}  ${'文件'.padStart(6)}  ${'代码'.padStart(8)}  ${'注释'.padStart(8)}  ${'空行'.padStart(8)}  ${'合计'.padStart(8)}`);
    console.log(`  ${'─'.repeat(maxLangLen)}  ${'─'.repeat(6)}  ${'─'.repeat(8)}  ${'─'.repeat(8)}  ${'─'.repeat(8)}  ${'─'.repeat(8)}`);

    for (const [lang, s] of sorted) {
      const total = s.code + s.comment + s.blank;
      totalFiles += s.files;
      totalCode += s.code;
      totalComment += s.comment;
      totalBlank += s.blank;
      console.log(`  ${lang.padEnd(maxLangLen)}  ${String(s.files).padStart(6)}  ${String(s.code).padStart(8)}  ${String(s.comment).padStart(8)}  ${String(s.blank).padStart(8)}  ${String(total).padStart(8)}`);
    }

    const grandTotal = totalCode + totalComment + totalBlank;
    console.log(`  ${'─'.repeat(maxLangLen)}  ${'─'.repeat(6)}  ${'─'.repeat(8)}  ${'─'.repeat(8)}  ${'─'.repeat(8)}  ${'─'.repeat(8)}`);
    console.log(`  ${'合计'.padEnd(maxLangLen)}  ${String(totalFiles).padStart(6)}  ${String(totalCode).padStart(8)}  ${String(totalComment).padStart(8)}  ${String(totalBlank).padStart(8)}  ${String(grandTotal).padStart(8)}`);
    console.log('');
  }

  /** /deps 命令：项目依赖分析 */
  private handleDeps(arg: string): void {
    const targetDir = arg
      ? (path.isAbsolute(arg) ? arg : path.resolve(this.config.cwd, arg))
      : this.config.cwd;

    if (!fs.existsSync(targetDir)) {
      console.log(`${C.error}目录不存在: ${targetDir}${C.reset}`);
      return;
    }

    const pkgPath = path.join(targetDir, 'package.json');
    const reqPath = path.join(targetDir, 'requirements.txt');
    const hasPkg = fs.existsSync(pkgPath);
    const hasReq = fs.existsSync(reqPath);

    if (!hasPkg && !hasReq) {
      console.log(`${C.dim}未找到 package.json 或 requirements.txt${C.reset}`);
      return;
    }

    // Node.js 依赖分析
    if (hasPkg) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
        console.log(`\n${C.dim}📦 Node.js 项目: ${pkg.name || '(unnamed)'} v${pkg.version || '0.0.0'}${C.reset}\n`);

        const sections: Array<[string, Record<string, string> | undefined, string]> = [
          ['dependencies', pkg.dependencies, 'prod'],
          ['devDependencies', pkg.devDependencies, 'dev'],
          ['peerDependencies', pkg.peerDependencies, 'peer'],
          ['optionalDependencies', pkg.optionalDependencies, 'optional'],
        ];

        let totalDeps = 0;
        for (const [label, deps] of sections) {
          if (!deps || Object.keys(deps).length === 0) continue;
          const entries = Object.entries(deps);
          totalDeps += entries.length;
          console.log(`  ${C.dim}${label} (${entries.length}):${C.reset}`);
          const maxNameLen = Math.max(...entries.map(([n]) => n.length));
          for (const [name, version] of entries) {
            console.log(`    ${name.padEnd(maxNameLen)}  ${version}`);
          }
          console.log('');
        }

        // 锁文件检测
        const lockFiles = ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb'];
        const foundLock = lockFiles.find(f => fs.existsSync(path.join(targetDir, f)));
        console.log(`  ${C.dim}锁文件: ${foundLock || '无'}${C.reset}`);
        console.log(`  ${C.dim}依赖总数: ${totalDeps}${C.reset}\n`);
      } catch (e: any) {
        console.log(`${C.error}解析 package.json 失败: ${e.message}${C.reset}`);
      }
    }

    // Python 依赖分析
    if (hasReq) {
      try {
        const content = fs.readFileSync(reqPath, 'utf-8');
        const deps: Array<{ name: string; version: string }> = [];
        for (const line of content.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('-')) continue;
          const match = trimmed.match(/^([a-zA-Z0-9_.-]+)\s*([><=~!]+\s*[\d.a-zA-Z*]+)?/);
          if (match) {
            deps.push({ name: match[1], version: match[2]?.trim() || '*' });
          }
        }

        console.log(`\n${C.dim}🐍 Python 项目 (requirements.txt):${C.reset}\n`);
        if (deps.length === 0) {
          console.log(`  ${C.dim}无依赖${C.reset}`);
        } else {
          const maxNameLen = Math.max(...deps.map(d => d.name.length));
          for (const dep of deps) {
            console.log(`    ${dep.name.padEnd(maxNameLen)}  ${dep.version}`);
          }
          console.log(`\n  ${C.dim}依赖总数: ${deps.length}${C.reset}\n`);
        }
      } catch (e: any) {
        console.log(`${C.error}解析 requirements.txt 失败: ${e.message}${C.reset}`);
      }
    }
  }

  /** /changelog 命令：Git 变更日志生成 */
  private handleChangelog(arg: string): void {
    const limit = parseInt(arg, 10) || 30;

    try {
      const output = require('node:child_process').execSync(
        `git log --oneline --format="%h|%ad|%s" --date=short -${limit}`,
        { cwd: this.config.cwd, encoding: 'utf-8', timeout: 5000 },
      ) as string;

      if (!output.trim()) {
        console.log(`${C.dim}无 git 提交记录${C.reset}`);
        return;
      }

      const commits: Array<{ hash: string; date: string; message: string }> = [];
      for (const line of output.trim().split('\n')) {
        const parts = line.split('|');
        if (parts.length < 3) continue;
        commits.push({
          hash: parts[0].trim(),
          date: parts[1].trim(),
          message: parts.slice(2).join('|').trim(),
        });
      }

      if (commits.length === 0) {
        console.log(`${C.dim}无可解析的提交记录${C.reset}`);
        return;
      }

      // 按类型分组
      const TYPE_MAP: Record<string, string> = {
        feat: '新功能', fix: '修复', docs: '文档', style: '样式',
        refactor: '重构', perf: '性能', test: '测试', build: '构建',
        ci: 'CI/CD', chore: '杂项', revert: '回滚',
      };
      const ORDER = ['新功能', '修复', '性能', '重构', '文档', '测试', '构建', 'CI/CD', '样式', '杂项', '回滚', '其他'];

      const groups = new Map<string, Array<{ hash: string; description: string; scope: string; breaking: boolean }>>();

      for (const c of commits) {
        const match = c.message.match(/^(\w+)(?:\(([^)]*)\))?(!)?\s*:\s*(.*)$/);
        let type: string, scope: string, description: string, breaking: boolean;
        if (match) {
          type = match[1].toLowerCase();
          scope = match[2] || '';
          breaking = match[3] === '!';
          description = match[4].trim();
        } else {
          type = 'other';
          scope = '';
          breaking = false;
          description = c.message;
        }
        const category = TYPE_MAP[type] || '其他';
        const list = groups.get(category) || [];
        list.push({ hash: c.hash, description, scope, breaking });
        groups.set(category, list);
      }

      // 日期范围
      const dates = commits.map(c => c.date).filter(Boolean);
      const dateRange = dates.length > 1 ? `${dates[dates.length - 1]} ~ ${dates[0]}` : dates[0] || '';

      console.log(`\n${C.dim}变更日志（${commits.length} 条提交，${dateRange}）:${C.reset}\n`);

      const sortedKeys = [...groups.keys()].sort((a, b) => {
        const ai = ORDER.indexOf(a);
        const bi = ORDER.indexOf(b);
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      });

      for (const category of sortedKeys) {
        const items = groups.get(category)!;
        console.log(`  ${C.dim}### ${category} (${items.length})${C.reset}`);
        for (const item of items) {
          const scope = item.scope ? `[${item.scope}] ` : '';
          const breaking = item.breaking ? '⚠️ ' : '';
          console.log(`    ${breaking}${scope}${item.description} (${item.hash})`);
        }
        console.log('');
      }
    } catch (e: any) {
      if (e.message?.includes('not a git repository')) {
        console.log(`${C.error}当前目录不是 git 仓库${C.reset}`);
      } else {
        console.log(`${C.error}执行 git log 失败: ${e.message}${C.reset}`);
      }
    }
  }

  /** /portcheck 命令：端口占用检测 */
  private handlePortcheck(arg: string): void {
    if (!arg) {
      // 默认检测常用开发端口
      arg = '3000,3001,4200,5000,5173,8000,8080,8888';
    }

    const ports: number[] = [];
    for (const part of arg.split(/[,\s]+/)) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const rangeMatch = trimmed.match(/^(\d+)-(\d+)$/);
      if (rangeMatch) {
        const start = parseInt(rangeMatch[1], 10);
        const end = parseInt(rangeMatch[2], 10);
        if (start > 0 && end >= start && end <= 65535 && (end - start) <= 100) {
          for (let p = start; p <= end; p++) ports.push(p);
        }
        continue;
      }
      const num = parseInt(trimmed, 10);
      if (num > 0 && num <= 65535) ports.push(num);
    }

    if (ports.length === 0) {
      console.log(`${C.error}无有效端口号${C.reset}`);
      return;
    }

    const SERVICES: Record<number, string> = {
      22: 'SSH', 80: 'HTTP', 443: 'HTTPS', 3000: 'Dev Server',
      3306: 'MySQL', 5432: 'PostgreSQL', 6379: 'Redis',
      8080: 'HTTP Alt', 8443: 'HTTPS Alt', 5000: 'Flask/Dev',
      27017: 'MongoDB', 9200: 'Elasticsearch', 8888: 'Jupyter',
      4200: 'Angular', 5173: 'Vite', 3001: 'Dev Server',
      8000: 'Django/FastAPI',
    };

    console.log(`\n${C.dim}检测 ${ports.length} 个端口...${C.reset}\n`);

    const checkPort = (port: number): Promise<boolean> => {
      return new Promise(resolve => {
        const socket = new net.Socket();
        socket.setTimeout(1000);
        socket.on('connect', () => { socket.destroy(); resolve(true); });
        socket.on('timeout', () => { socket.destroy(); resolve(false); });
        socket.on('error', () => { socket.destroy(); resolve(false); });
        socket.connect(port, '127.0.0.1');
      });
    };

    Promise.all(ports.map(async (port) => {
      const open = await checkPort(port);
      return { port, open };
    })).then(results => {
      const openPorts = results.filter(r => r.open);
      const closedPorts = results.filter(r => !r.open);

      if (openPorts.length > 0) {
        console.log(`  ${C.dim}已占用端口:${C.reset}`);
        for (const { port } of openPorts) {
          const service = SERVICES[port] || '';
          const svc = service ? ` (${service})` : '';
          console.log(`    ● ${port}${svc} — 已监听`);
        }
      }
      if (closedPorts.length > 0) {
        console.log(`  ${C.dim}空闲端口:${C.reset}`);
        for (const { port } of closedPorts) {
          const service = SERVICES[port] || '';
          const svc = service ? ` (${service})` : '';
          console.log(`    ○ ${port}${svc} — 空闲`);
        }
      }
      console.log(`\n  ${C.dim}占用: ${openPorts.length}  空闲: ${closedPorts.length}  共: ${results.length}${C.reset}\n`);
    });
  }

  /** /httptest 命令：HTTP 请求测试 */
  private handleHttptest(arg: string): void {
    if (!arg.trim()) {
      console.log(`${C.dim}用法: /httptest [GET|POST|...] <url> [-H "key: value"] [-d "body"]${C.reset}`);
      return;
    }

    // 解析参数
    const parts = arg.trim().split(/\s+/);
    const METHODS = new Set(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']);
    let method = 'GET';
    if (METHODS.has(parts[0].toUpperCase())) {
      method = parts[0].toUpperCase();
      parts.shift();
    }
    if (parts.length === 0) {
      console.log(`${C.error}缺少 URL${C.reset}`);
      return;
    }

    let targetUrl = parts.shift()!;
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      targetUrl = 'http://' + targetUrl;
    }

    const headers: Record<string, string> = {};
    let body: string | null = null;

    let i = 0;
    while (i < parts.length) {
      if (parts[i] === '-H' && i + 1 < parts.length) {
        i++;
        let hdr = parts[i];
        if (hdr.startsWith('"')) {
          while (!hdr.endsWith('"') && i + 1 < parts.length) { i++; hdr += ' ' + parts[i]; }
          hdr = hdr.replace(/^"|"$/g, '');
        }
        const ci = hdr.indexOf(':');
        if (ci > 0) headers[hdr.slice(0, ci).trim()] = hdr.slice(ci + 1).trim();
      } else if (parts[i] === '-d' && i + 1 < parts.length) {
        i++;
        let bd = parts[i];
        if (bd.startsWith('"')) {
          while (!bd.endsWith('"') && i + 1 < parts.length) { i++; bd += ' ' + parts[i]; }
          bd = bd.replace(/^"|"$/g, '');
        }
        body = bd;
        if (method === 'GET') method = 'POST';
      }
      i++;
    }

    const startTime = Date.now();
    const parsedUrl = new URL(targetUrl);
    const isHttps = parsedUrl.protocol === 'https:';
    const lib = isHttps ? https : http;

    const reqOpts: http.RequestOptions = {
      method,
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (isHttps ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      headers,
      timeout: 10000,
    };

    if (body && !headers['Content-Type']) {
      reqOpts.headers = { ...reqOpts.headers, 'Content-Type': 'application/json' };
    }

    console.log(`\n${C.dim}${method} ${targetUrl}${C.reset}`);

    const req = lib.request(reqOpts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const duration = Date.now() - startTime;
        const STATUS_TEXTS: Record<number, string> = {
          200: 'OK', 201: 'Created', 204: 'No Content',
          301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified',
          400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden',
          404: 'Not Found', 500: 'Internal Server Error',
        };
        const statusText = STATUS_TEXTS[res.statusCode!] || '';
        const code = res.statusCode!;
        const color = code >= 500 ? '\x1b[31m' : code >= 400 ? '\x1b[33m' : code >= 300 ? '\x1b[36m' : '\x1b[32m';

        console.log(`\n  ${color}${code} ${statusText}\x1b[0m  ${duration < 1000 ? duration + 'ms' : (duration / 1000).toFixed(2) + 's'}  ${data.length < 1024 ? data.length + ' B' : (data.length / 1024).toFixed(1) + ' KB'}`);

        // 显示响应头
        console.log(`\n  ${C.dim}响应头:${C.reset}`);
        const importantHeaders = ['content-type', 'content-length', 'server', 'date', 'cache-control', 'set-cookie'];
        for (const [key, val] of Object.entries(res.headers)) {
          if (importantHeaders.includes(key)) {
            console.log(`    ${key}: ${val}`);
          }
        }

        // 显示响应体（截断）
        if (data && method !== 'HEAD') {
          console.log(`\n  ${C.dim}响应体:${C.reset}`);
          // 尝试格式化 JSON
          try {
            const json = JSON.parse(data);
            const formatted = JSON.stringify(json, null, 2);
            const lines = formatted.split('\n');
            for (const line of lines.slice(0, 20)) {
              console.log(`    ${line}`);
            }
            if (lines.length > 20) console.log(`    ... (${lines.length - 20} 行省略)`);
          } catch {
            const preview = data.slice(0, 500);
            console.log(`    ${preview}`);
            if (data.length > 500) console.log(`    ... (${data.length} 字符)`);
          }
        }
        console.log('');
      });
    });

    req.on('error', (e: any) => {
      const duration = Date.now() - startTime;
      console.log(`\n  ${C.error}请求失败: ${e.message} (${duration}ms)${C.reset}\n`);
    });

    req.on('timeout', () => {
      req.destroy();
      console.log(`\n  ${C.error}请求超时 (10s)${C.reset}\n`);
    });

    if (body) req.write(body);
    req.end();
  }

  /** /memory 命令：持久记忆管理 */
  private handleMemory(arg: string): void {
    const parts = arg.trim().split(/\s+/);
    const sub = parts[0] || '';

    switch (sub) {
      case '':
      case 'list': {
        const typeFilter = parts[1] as import('../infra/memory_store.js').MemoryType | undefined;
        const entries = this.memoryStore.list(typeFilter);
        if (entries.length === 0) {
          console.log(`${C.dim}暂无记忆${typeFilter ? ` (类型: ${typeFilter})` : ''}${C.reset}`);
          return;
        }
        console.log(`\n  ${C.assist}持久记忆${typeFilter ? ` [${typeFilter}]` : ''} (${entries.length} 条):${C.reset}`);
        for (const e of entries) {
          console.log(`    ${C.dim}[${e.type}]${C.reset} ${e.name} ${C.dim}(${e.id})${C.reset}`);
          console.log(`      ${e.description}`);
        }
        console.log('');
        break;
      }
      case 'show': {
        const id = parts[1];
        if (!id) { console.log(`${C.dim}用法: /memory show <id>${C.reset}`); return; }
        const entry = this.memoryStore.get(id);
        if (!entry) { console.log(`${C.error}记忆 ${id} 不存在${C.reset}`); return; }
        console.log(`\n  ${C.assist}[${entry.type}] ${entry.name}${C.reset} ${C.dim}(${entry.id})${C.reset}`);
        console.log(`  ${C.dim}描述: ${entry.description}${C.reset}`);
        console.log(`  ${C.dim}创建: ${entry.createdAt}  更新: ${entry.updatedAt}${C.reset}`);
        console.log(`\n${entry.content}\n`);
        break;
      }
      case 'add': {
        const type = parts[1] as import('../infra/memory_store.js').MemoryType;
        if (!type || !['user', 'feedback', 'project', 'reference'].includes(type)) {
          console.log(`${C.dim}用法: /memory add <user|feedback|project|reference> <name> -- <content>${C.reset}`);
          return;
        }
        const rest = parts.slice(2).join(' ');
        const sepIdx = rest.indexOf('--');
        if (sepIdx === -1) {
          console.log(`${C.dim}用法: /memory add <type> <name> -- <content>${C.reset}`);
          return;
        }
        const name = rest.slice(0, sepIdx).trim();
        const content = rest.slice(sepIdx + 2).trim();
        if (!name || !content) {
          console.log(`${C.dim}名称和内容都不能为空${C.reset}`);
          return;
        }
        const id = this.memoryStore.save({ name, description: name, type, content });
        console.log(`${C.success}已保存记忆: ${name} (${id})${C.reset}`);
        break;
      }
      case 'rm':
      case 'remove': {
        const id = parts[1];
        if (!id) { console.log(`${C.dim}用法: /memory rm <id>${C.reset}`); return; }
        if (this.memoryStore.remove(id)) {
          console.log(`${C.success}已删除记忆 ${id}${C.reset}`);
        } else {
          console.log(`${C.error}记忆 ${id} 不存在${C.reset}`);
        }
        break;
      }
      case 'search': {
        const keyword = parts.slice(1).join(' ');
        if (!keyword) { console.log(`${C.dim}用法: /memory search <关键词>${C.reset}`); return; }
        const results = this.memoryStore.search(keyword);
        if (results.length === 0) {
          console.log(`${C.dim}未找到匹配 "${keyword}" 的记忆${C.reset}`);
          return;
        }
        console.log(`\n  ${C.assist}搜索 "${keyword}" (${results.length} 条):${C.reset}`);
        for (const e of results) {
          console.log(`    ${C.dim}[${e.type}]${C.reset} ${e.name} ${C.dim}(${e.id})${C.reset}`);
        }
        console.log('');
        break;
      }
      default:
        console.log(`${C.dim}用法: /memory [list|show|add|rm|search] ...`);
        console.log(`  /memory list [type]          列出记忆`);
        console.log(`  /memory show <id>            显示详情`);
        console.log(`  /memory add <type> <name> -- <content>  添加记忆`);
        console.log(`  /memory rm <id>              删除记忆`);
        console.log(`  /memory search <keyword>     搜索记忆${C.reset}`);
    }
  }

  /** /init 命令：初始化项目 */
  private handleInit(): void {
    const result = initProject(this.config.cwd);
    if (result.createdFiles.length > 0) {
      console.log(`${C.success}项目已初始化:${C.reset}`);
      for (const f of result.createdFiles) {
        console.log(`  + ${f}`);
      }
    }
    if (result.skippedFiles && result.skippedFiles.length > 0) {
      console.log(`${C.dim}已跳过（已存在）:${C.reset}`);
      for (const f of result.skippedFiles) {
        console.log(`  - ${f}`);
      }
    }
    if (result.createdFiles.length === 0) {
      console.log(`${C.dim}项目已经初始化过了${C.reset}`);
    }
  }

  /** /doctor 命令：安装诊断 */
  private handleDoctor(): void {
    const result = runDiagnostic(this.config.cwd);
    console.log(formatDiagnostic(result));
  }

  /** /token 命令：token 用量分析 */
  private handleToken(): void {
    const msgs = this.engine.getMessages();
    if (msgs.length === 0) {
      console.log(`${C.dim}对话为空${C.reset}`);
      return;
    }

    let total = 0;
    let userTokens = 0;
    let assistantTokens = 0;

    console.log(`${C.dim}消息 token 估算（约 4 字符 = 1 token）：${C.reset}`);
    for (let i = 0; i < msgs.length; i++) {
      const msg = msgs[i];
      let chars = 0;
      let preview = '';
      if (typeof msg.content === 'string') {
        chars = msg.content.length;
        preview = msg.content;
      } else if (Array.isArray(msg.content)) {
        for (const block of msg.content as Array<{ type: string; text?: string }>) {
          if (block.text) { chars += block.text.length; preview += block.text + ' '; }
          else chars += JSON.stringify(block).length;
        }
      }
      const tokens = Math.ceil(chars / 4);
      total += tokens;
      if (msg.role === 'user') userTokens += tokens;
      else assistantTokens += tokens;

      preview = preview.trim();
      if (preview.length > 50) preview = preview.slice(0, 47) + '...';
      const role = msg.role === 'user' ? `${C.toolRo}用户${C.reset}` : `${C.assist}助手${C.reset}`;
      const bar = '█'.repeat(Math.min(Math.ceil(tokens / 200), 30));
      console.log(`  ${String(i + 1).padStart(3)} ${role} ${C.dim}${String(tokens).padStart(6)} tk${C.reset} ${C.warn}${bar}${C.reset} ${C.dim}${preview}${C.reset}`);
    }

    console.log('');
    console.log(`  ${C.dim}估算总计: ${total.toLocaleString()} tokens（用户 ${userTokens.toLocaleString()} / 助手 ${assistantTokens.toLocaleString()}）${C.reset}`);
    console.log(`  ${C.dim}实际用量: ${this.totalInputTokens.toLocaleString()} in / ${this.totalOutputTokens.toLocaleString()} out（累计 ${(this.totalInputTokens + this.totalOutputTokens).toLocaleString()}）${C.reset}`);
    if (this.config.autoCompactThreshold > 0) {
      const pct = Math.round((this.totalInputTokens / this.config.autoCompactThreshold) * 100);
      console.log(`  ${C.dim}上下文使用: ${pct}%（阈值 ${this.config.autoCompactThreshold.toLocaleString()}）${C.reset}`);
    }
  }

  /** /env 命令：显示环境信息 */
  private handleEnv(): void {
    const info: Array<[string, string]> = [
      ['Node.js', process.version],
      ['平台', `${os.platform()} ${os.arch()}`],
      ['OS', `${os.type()} ${os.release()}`],
      ['模型', this.engine.getModel()],
      ['工作目录', this.config.cwd],
      ['权限模式', this.config.permissionMode],
      ['最大轮次', String(this.config.maxTurns)],
      ['自动压缩阈值', this.config.autoCompactThreshold > 0 ? `${this.config.autoCompactThreshold.toLocaleString()} tokens` : '禁用'],
    ];
    if (this.config.baseUrl) info.push(['API Base URL', this.config.baseUrl]);
    const apiKey = process.env['ANTHROPIC_API_KEY'];
    info.push(['API Key', apiKey ? `已设置 (***${apiKey.slice(-4)})` : '未设置']);
    const mcpCount = Object.keys(this.config.mcpServers).length;
    info.push(['MCP 服务器', mcpCount > 0 ? `${mcpCount} 个` : '无']);

    console.log(`${C.dim}环境信息：${C.reset}`);
    const maxLen = Math.max(...info.map(i => i[0].length));
    for (const [key, value] of info) {
      console.log(`  ${C.toolRo}${key.padEnd(maxLen + 2)}${C.reset}${value}`);
    }
  }

  /** /cat 命令：快速查看文件内容 */
  private handleCat(arg: string): void {
    if (!arg) {
      console.log(`${C.error}用法: /cat <file> [start:end]  例: /cat src/main.ts 10:30${C.reset}`);
      return;
    }

    const parts = arg.split(/\s+/);
    const filePath = path.isAbsolute(parts[0]) ? parts[0] : path.join(this.config.cwd, parts[0]);
    const range = parts[1];

    if (!fs.existsSync(filePath)) {
      console.log(`${C.error}文件不存在: ${filePath}${C.reset}`);
      return;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const allLines = content.split('\n');
    const total = allLines.length;

    let start = 1;
    let end = total;

    if (range) {
      const rp = range.split(':');
      if (rp.length === 2) {
        start = Math.max(1, parseInt(rp[0]) || 1);
        end = Math.min(total, parseInt(rp[1]) || total);
      } else {
        start = Math.max(1, parseInt(rp[0]) || 1);
        end = Math.min(total, start + 30); // 默认显示 30 行
      }
    } else if (total > 50) {
      end = 50;
      console.log(`${C.dim}文件较长（${total} 行），显示前 50 行。使用 /cat ${parts[0]} 1:${total} 查看全部${C.reset}`);
    }

    const relPath = filePath.startsWith(this.config.cwd + '/') ? filePath.slice(this.config.cwd.length + 1) : filePath;
    console.log(`${C.toolRo}── ${relPath} (${start}-${end}/${total}) ──${C.reset}`);
    const useHighlight = isCodeFile(filePath);

    const selected = allLines.slice(start - 1, end);
    for (let i = 0; i < selected.length; i++) {
      const lineNum = String(start + i).padStart(4);
      const highlighted = useHighlight ? highlightCode(selected[i]) : selected[i];
      console.log(`${C.dim}${lineNum}${C.reset} │ ${highlighted}`);
    }

    // 添加到上下文
    const contextContent = selected.join('\n');
    this.engine.addContext(`文件 ${relPath} (行 ${start}-${end}):\n\`\`\`\n${contextContent}\n\`\`\``);
  }

  private async runScript(filePath: string): Promise<void> {
    if (!filePath) {
      console.log(`${C.error}用法: /run <file.txt>（文件中每行一条消息）${C.reset}`);
      return;
    }

    const fullPath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);
    let content: string;
    try {
      content = fs.readFileSync(fullPath, 'utf-8');
    } catch (e: any) {
      console.log(`${C.error}读取失败: ${e.message}${C.reset}`);
      return;
    }

    const lines = content.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
    if (lines.length === 0) {
      console.log(`${C.dim}脚本为空（空行和 # 注释行已忽略）${C.reset}`);
      return;
    }

    console.log(`${C.dim}── /run: ${lines.length} 条消息，来自 ${filePath} ──${C.reset}\n`);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      console.log(`${C.dim}[${i + 1}/${lines.length}]${C.reset} ${C.prompt}${line}${C.reset}`);
      process.stdout.write(C.assist);

      try {
        for await (const chunk of this.engine.submit(line)) {
          if (typeof chunk === 'string') {
            process.stdout.write(chunk);
          }
          // 权限请求和工具调用信息在脚本模式下静默跳过
        }
      } catch (e: any) {
        process.stdout.write(`${C.reset}\n${C.error}错误: ${e.message}${C.reset}`);
      }

      process.stdout.write(C.reset + '\n\n');
    }

    console.log(`${C.dim}── /run 完成 ──${C.reset}`);
  }

  /** 等待指示器（旋转动画） */
  private startSpinner(): { stop: () => void } {
    const frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
    let i = 0;
    let stopped = false;
    const timer = setInterval(() => {
      process.stdout.write(`\r${C.dim}${frames[i++ % frames.length]} 思考中...${C.reset}`);
    }, 80);
    return {
      stop: () => {
        if (stopped) return;
        stopped = true;
        clearInterval(timer);
        process.stdout.write('\r\x1b[K'); // 清除当前行
      },
    };
  }

  /** 多行输入：行尾 \\ 续行，或 { / """ 自动进入多行模式 */
  private async readMultiline(rl: readline.Interface): Promise<string> {
    const lines: string[] = [];
    let prompt = C.prompt;

    const firstLine = await question(rl, prompt);

    // 检测多行模式触发符
    const trimmed = firstLine.trimEnd();
    if (trimmed.endsWith('{')) {
      // { 模式：直到单独一行 } 结束
      lines.push(firstLine);
      prompt = `${C.dim}… ${C.reset}`;
      while (true) {
        const line = await question(rl, prompt);
        lines.push(line);
        if (line.trim() === '}') break;
      }
      return lines.join('\n');
    }

    if (trimmed === '"""' || trimmed.endsWith('"""')) {
      // """ 模式：直到再次输入 """ 结束
      lines.push(firstLine);
      prompt = `${C.dim}… ${C.reset}`;
      while (true) {
        const line = await question(rl, prompt);
        lines.push(line);
        if (line.trim() === '"""') break;
      }
      return lines.join('\n');
    }

    // <<EOF heredoc 模式：直到单独一行匹配终止符
    const heredocMatch = trimmed.match(/^<<(\w+)\s*$/);
    if (heredocMatch) {
      const terminator = heredocMatch[1];
      prompt = `${C.dim}${terminator}> ${C.reset}`;
      while (true) {
        const line = await question(rl, prompt);
        if (line.trim() === terminator) break;
        lines.push(line);
      }
      return lines.join('\n');
    }

    // 传统反斜杠续行
    if (firstLine.endsWith('\\')) {
      lines.push(firstLine.slice(0, -1));
      prompt = `${C.dim}… ${C.reset}`;
      while (true) {
        const line = await question(rl, prompt);
        if (line.endsWith('\\')) {
          lines.push(line.slice(0, -1));
        } else {
          lines.push(line);
          break;
        }
      }
      return lines.join('\n');
    }

    return firstLine;
  }

  /** 工具调用参数摘要 */
  private summarizeArgs(toolName: string, args: Record<string, unknown>): string {
    switch (toolName) {
      case 'Read':
      case 'Write':
      case 'Edit':
        return String(args['file_path'] || '').split('/').slice(-2).join('/');
      case 'Bash':
        return String(args['command'] || '').slice(0, 60);
      case 'Glob':
        return String(args['pattern'] || '');
      case 'Grep':
        return String(args['pattern'] || '');
      default:
        return JSON.stringify(args).slice(0, 60);
    }
  }

  /** /export 命令：导出对话历史为 Markdown */
  private exportHistory(outputPath?: string): void {
    const msgs = this.engine.getMessages();
    if (msgs.length === 0) {
      console.log(`${C.dim}对话为空，无可导出内容${C.reset}`);
      return;
    }

    const cumTotal = this.totalInputTokens + this.totalOutputTokens;
    const lines: string[] = [
      `# tsclaude 对话导出`,
      '',
      `| 项目 | 值 |`,
      `|------|------|`,
      `| 导出时间 | ${new Date().toLocaleString('zh-CN')} |`,
      `| 模型 | ${this.engine.getModel()} |`,
      `| 消息数 | ${msgs.length} |`,
      `| Token 用量 | ${cumTotal.toLocaleString()} (${this.totalInputTokens.toLocaleString()} in / ${this.totalOutputTokens.toLocaleString()} out) |`,
      `| 工作目录 | \`${this.config.cwd}\` |`,
      '',
      '---',
      '',
    ];

    let turnNum = 0;
    for (const msg of msgs) {
      if (msg.role === 'user') turnNum++;
      const role = msg.role === 'user' ? `用户 (轮 ${turnNum})` : '助手';
      lines.push(`## ${role}\n`);
      if (typeof msg.content === 'string') {
        lines.push(msg.content);
      } else if (Array.isArray(msg.content)) {
        for (const block of msg.content as Array<{ type: string; text?: string; name?: string; input?: unknown; content?: unknown }>) {
          if (block.type === 'text') {
            lines.push(block.text ?? '');
          } else if (block.type === 'tool_use') {
            lines.push(`\n<details>\n<summary>🔧 工具调用: ${block.name}</summary>\n`);
            if (block.input) {
              lines.push('```json');
              lines.push(JSON.stringify(block.input, null, 2));
              lines.push('```');
            }
            lines.push('</details>\n');
          } else if (block.type === 'tool_result') {
            const content = typeof block.content === 'string' ? block.content :
              Array.isArray(block.content) ? (block.content as Array<{text?: string}>).map(c => c.text || '').join('\n') : '';
            if (content) {
              lines.push(`\n<details>\n<summary>📋 工具结果</summary>\n`);
              lines.push('```');
              lines.push(content.slice(0, 2000));
              if (content.length > 2000) lines.push('... (已截断)');
              lines.push('```');
              lines.push('</details>\n');
            }
          }
        }
      }
      lines.push('');
    }

    const filename = outputPath || `tsclaude-export-${Date.now()}.md`;
    const fullPath = path.isAbsolute(filename) ? filename : path.join(process.cwd(), filename);
    try {
      fs.writeFileSync(fullPath, lines.join('\n'), 'utf-8');
      console.log(`✓ 对话已导出到: ${fullPath}（${msgs.length} 条消息）`);
    } catch (e: any) {
      console.log(`${C.error}导出失败: ${e.message}${C.reset}`);
    }
  }

  /**
   * 权限对话框（对应 Claude Code 的 PermissionDialog 组件）
   * 三个选项：一次 / 本次会话 / 拒绝
   */
  private async askPermission(
    req: PermissionRequest,
    rl: readline.Interface,
  ): Promise<'once' | 'session' | 'deny'> {
    console.log(`\n${C.warn}⚠  权限请求${C.reset}`);
    console.log(`  工具: ${C.dim}${req.toolName}${C.reset}`);
    console.log(`  操作: ${req.description}`);
    console.log(`  [y] 允许一次  [s] 本次会话允许  [n] 拒绝`);

    while (true) {
      const answer = (await question(rl, '  选择: ')).trim().toLowerCase();
      if (answer === 'y') return 'once';
      if (answer === 's') return 'session';
      if (answer === 'n') return 'deny';
      console.log('  请输入 y / s / n');
    }
  }

  /** 处理 AskUser 工具的用户提问 */
  private async handleAskUserQuestion(
    req: AskUserRequest,
    rl: readline.Interface,
  ): Promise<string> {
    console.log(`\n${C.assist}?  ${req.question}${C.reset}`);
    if (req.options && req.options.length > 0) {
      for (let i = 0; i < req.options.length; i++) {
        console.log(`  ${C.dim}${i + 1})${C.reset} ${req.options[i].label}`);
      }
      console.log(`  ${C.dim}输入数字选择，或直接输入自定义回答${C.reset}`);
    }
    const answer = (await question(rl, `${C.dim}  回答: ${C.reset}`)).trim();

    // 解析回答
    if (req.options && req.options.length > 0) {
      const num = parseInt(answer, 10);
      if (!isNaN(num) && num >= 1 && num <= req.options.length) {
        return req.options[num - 1].value;
      }
      const lower = answer.toLowerCase();
      for (const opt of req.options) {
        if (opt.label.toLowerCase() === lower) return opt.value;
      }
    }
    return answer;
  }
}

/** readline.question 的 Promise 封装 */
function question(rl: readline.Interface, prompt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const onClose = () => reject(new Error('readline closed'));
    rl.once('close', onClose);
    rl.question(prompt, (answer) => {
      rl.removeListener('close', onClose);
      resolve(answer);
    });
  });
}
