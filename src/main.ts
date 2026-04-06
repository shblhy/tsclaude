/**
 * 第1层：入口层 - CLI 主入口
 *
 * 对应 Claude Code 的 src/entrypoints/cli.tsx
 *
 * 核心设计：
 * 1. 快速路径分流：--version 不加载任何业务模块（≈0ms）
 * 2. 懒加载：动态 import() 确保只加载必要模块
 * 3. 两种运行模式：-p 非交互管道模式 / 交互式 REPL
 */

// 加载 .env 文件
import 'dotenv/config';

// ── 快速路径：--version / -v 直接退出，不加载任何模块 ──────────
if (process.argv.includes('--version') || process.argv.includes('-v')) {
  const fs = require('fs');
  const path = require('path');
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'));
    console.log(`tsclaude ${pkg.version}`);
  } catch {
    console.log('tsclaude 0.1.0');
  }
  process.exit(0);
}

import { program } from 'commander';

program
  .name('tsclaude')
  .description('最简 Claude Code - TypeScript 五层架构实现')
  .option('--model <model>', '指定模型（如 claude-sonnet-4-6）')
  .option('--no-tools',      '禁用所有工具（纯对话模式）')
  .option('-p, --print <prompt>', '非交互模式：执行单个 prompt 后退出')
  .option('-o, --output <file>',  '将 -p 模式的输出写入文件')
  .option('-d, --dir <path>',     '指定工作目录')
  .option('-c, --continue',       '恢复上次会话继续对话')
  .option('-r, --resume <id>',   '恢复指定会话（传入 session ID）')
  .option('--json',               '流式 JSON 输出（JSONL 格式，需配合 -p）（已废弃，请用 --output-format stream-json）')
  .option('--output-format <format>', '输出格式: text（默认）, json, stream-json')
  .option('-s, --system <text>',  '自定义系统提示（注入到系统提示末尾）')
  .option('--max-turns <n>',     '最大工具调用轮数（默认 10）')
  .option('--temperature <n>',   'API temperature 参数（0-1）')
  .option('--top-p <n>',         'API top_p 参数（0-1）')
  .option('--verbose',            '调试模式：显示 API 和工具调用详情')
  .option('--allowed-tools <tools>', '允许自动执行的工具列表（逗号分隔），如 Bash,Write,Edit')
  .option('--disallowed-tools <tools>', '禁用的工具列表（逗号分隔），始终拒绝执行')
  .option('--dangerously-skip-permissions', '跳过所有权限检查（危险！仅用于可信环境）')
  .parse();

const opts = program.opts<{
  model?:    string;
  tools:     boolean;
  print?:    string;
  output?:   string;
  dir?:      string;
  continue?: boolean;
  resume?:   string;
  json?:     boolean;
  outputFormat?: string;
  system?:   string;
  maxTurns?: string;
  temperature?: string;
  topP?: string;
  verbose?:  boolean;
  allowedTools?: string;
  disallowedTools?: string;
  dangerouslySkipPermissions?: boolean;
}>();

/** 从 stdin 管道读取全部内容 */
function readStdin(): Promise<string> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    process.stdin.on('data', (chunk: Buffer) => chunks.push(chunk));
    process.stdin.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8').trim()));
    process.stdin.on('error', () => resolve(''));
    // 超时保护：5 秒内没有 end 事件则认为没有管道输入
    setTimeout(() => resolve(Buffer.concat(chunks).toString('utf-8').trim()), 5000);
  });
}

async function main() {
  // ── --dir 提前处理：在加载配置前切换目录 ──────────────────────
  if (opts.dir) {
    const dirPath = require('path').resolve(opts.dir);
    if (require('fs').existsSync(dirPath)) {
      process.chdir(dirPath);
    } else {
      console.error(`错误：目录不存在: ${dirPath}`);
      process.exit(1);
    }
  }

  // ── 加载配置和认证（第5层）────────────────────────────────────
  const { loadConfig } = await import('./infra/config.js');
  const { getApiKey }  = await import('./infra/auth.js');

  const config = loadConfig();

  // 命令行参数覆盖配置（最高优先级）
  if (opts.model)  config.model   = opts.model;
  if (!opts.tools) config.noTools = true;
  if (opts.maxTurns) {
    const n = parseInt(opts.maxTurns, 10);
    if (!isNaN(n) && n >= 1) config.maxTurns = n;
  }
  if (opts.verbose) config.verbose = true;
  if (opts.dir) config.cwd = process.cwd();
  if (opts.dangerouslySkipPermissions) config.permissionMode = 'bypassPermissions';
  if (opts.allowedTools) {
    const { parseAllowedTools } = await import('./tools/permissions.js');
    config.allowedTools = parseAllowedTools(opts.allowedTools);
  }
  if (opts.disallowedTools) {
    const { parseAllowedTools } = await import('./tools/permissions.js');
    config.disallowedTools = parseAllowedTools(opts.disallowedTools);
  }
  if (opts.temperature) {
    const t = parseFloat(opts.temperature);
    if (!isNaN(t) && t >= 0 && t <= 1) config.temperature = t;
  }
  if (opts.topP) {
    const p = parseFloat(opts.topP);
    if (!isNaN(p) && p >= 0 && p <= 1) config.topP = p;
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    console.error('错误：未找到 API Key。\n请设置 ANTHROPIC_API_KEY 环境变量。');
    process.exit(1);
  }

  // ── 非交互管道模式（-p "prompt"）────────────────────────────
  if (opts.print) {
    const { QueryEngine } = await import('./services/query_engine.js');
    const { UsageInfo, ToolCallInfo, AskUserRequest } = await import('./services/query_engine.js');
    const { PermissionRequest } = await import('./tools/base.js');
    const { OutputFormatter, parseOutputFormat, formatExitCode } = await import('./services/output_format.js');

    // 兼容旧的 --json 标志
    let outputFormat = parseOutputFormat(opts.outputFormat);
    if (opts.json && outputFormat === 'text') {
      outputFormat = 'stream-json';
    }

    const formatter = new OutputFormatter(outputFormat, (line) => {
      process.stdout.write(line + '\n');
    });

    const engine = new QueryEngine(config, apiKey);

    // --continue / --resume: 恢复历史会话
    const { SessionStore } = await import('./services/session_store.js');
    const sessionStore = new SessionStore(config.cwd);
    let sessionId = `print_${Date.now()}`;

    if (opts.resume) {
      // --resume <id>: 恢复指定会话
      const messages = sessionStore.loadById(opts.resume);
      if (!messages) {
        process.stderr.write(`错误: 找不到会话 ${opts.resume}\n`);
        process.exit(1);
      }
      engine.restoreMessages(messages);
      sessionStore.switchTo(opts.resume);
      sessionId = opts.resume;
      process.stderr.write(`已恢复会话 ${opts.resume}（${messages.length} 条消息）\n`);
    } else if (opts.continue) {
      // --continue: 恢复最近会话
      const latest = sessionStore.loadLatest();
      if (latest) {
        engine.restoreMessages(latest.messages);
        sessionId = latest.meta.id;
        process.stderr.write(`已恢复会话 ${latest.meta.id}（${latest.messages.length} 条消息）\n`);
      }
    }

    // --system 注入自定义系统提示
    if (opts.system) {
      engine.addPin(opts.system);
    }

    // 连接 MCP 服务器
    const mcpClients: Array<import('./services/mcp.js').McpClient> = [];
    if (Object.keys(config.mcpServers).length > 0) {
      const { McpClient, McpToolAdapter } = await import('./services/mcp.js');
      for (const [name, mcpConfig] of Object.entries(config.mcpServers)) {
        try {
          const client = new McpClient(name);
          await client.connect(mcpConfig.command, mcpConfig.args ?? [], mcpConfig.env);
          mcpClients.push(client);
          const adapters = client.getTools().map(t => new McpToolAdapter(client, name, t));
          engine.registerTools(adapters as any);
        } catch (e: any) {
          process.stderr.write(`MCP ${name} 连接失败: ${e.message}\n`);
        }
      }
    }

    formatter.onSystem('init', { model: config.model, cwd: config.cwd, session_id: sessionId });
    formatter.setSessionId(sessionId);

    // 如果 stdin 不是 TTY，读取管道输入作为上下文
    let prompt = opts.print;
    if (!process.stdin.isTTY) {
      const stdinContent = await readStdin();
      if (stdinContent) {
        prompt = `${opts.print}\n\n<stdin>\n${stdinContent}\n</stdin>`;
      }
    }

    const startTime = Date.now();
    let totalInput = 0;
    let totalOutput = 0;

    for await (const chunk of engine.submit(prompt)) {
      if (typeof chunk === 'string') {
        formatter.onText(chunk);
        // text 模式同时直接输出到 stdout
        if (outputFormat === 'text' && !opts.output) {
          process.stdout.write(chunk);
        }
      } else if (chunk instanceof UsageInfo) {
        totalInput += chunk.inputTokens;
        totalOutput += chunk.outputTokens;
        formatter.onUsage(chunk.inputTokens, chunk.outputTokens, chunk.cacheReadTokens, chunk.cacheCreationTokens);
      } else if (chunk instanceof ToolCallInfo) {
        formatter.onToolUse(chunk.toolName, chunk.args, chunk.phase, chunk.result);
        if (chunk.phase === 'end' && chunk.result) {
          formatter.onToolResult(`tool_${chunk.toolName}`, chunk.result, chunk.isError ?? false);
        }
      } else if (chunk instanceof PermissionRequest) {
        formatter.onPermissionRequest(chunk.id, chunk.toolName, chunk.description);
        // 非交互模式自动拒绝权限请求
        engine.resolvePermission(chunk.id, 'deny');
      }
    }

    formatter.setUsage(totalInput, totalOutput);
    formatter.setDuration(Date.now() - startTime);

    // 保存会话（供 --continue / --resume 恢复）
    sessionStore.save(engine.getMessages());

    // 输出最终结果
    switch (outputFormat) {
      case 'text':
        if (opts.output) {
          const fs = await import('node:fs');
          const p = await import('node:path');
          const fullPath = p.isAbsolute(opts.output) ? opts.output : p.join(process.cwd(), opts.output);
          fs.writeFileSync(fullPath, formatter.getTextResult() + '\n', 'utf-8');
          process.stderr.write(`✓ 输出已写入: ${fullPath}\n`);
        } else {
          process.stdout.write('\n');
        }
        break;
      case 'json':
        process.stdout.write(JSON.stringify(formatter.getFinalJson()) + '\n');
        break;
      case 'stream-json':
        formatter.finish();
        break;
    }

    // 断开 MCP
    for (const c of mcpClients) c.disconnect();

    const exitCode = formatExitCode(formatter.getFinalJson().subtype);
    process.exit(exitCode);
  }

  // ── 完整启动：交互式 REPL（第2层）───────────────────────────
  const { REPL } = await import('./ui/repl.js');
  const repl = new REPL(config, apiKey);
  await repl.connectMcpServers();
  if (opts.continue) {
    repl.autoResume();
  } else if (opts.resume) {
    repl.resumeById(opts.resume);
  }
  await repl.run();
}

main().catch(e => {
  console.error(e.message);
  process.exit(1);
});
