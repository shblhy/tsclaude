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
  .parse();

const opts = program.opts<{
  model?:    string;
  tools:     boolean;
  print?:    string;
  output?:   string;
  dir?:      string;
  continue?: boolean;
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
  // ── 加载配置和认证（第5层）────────────────────────────────────
  const { loadConfig } = await import('./infra/config.js');
  const { getApiKey }  = await import('./infra/auth.js');

  const config = loadConfig();

  // 命令行参数覆盖配置（最高优先级）
  if (opts.model)  config.model   = opts.model;
  if (!opts.tools) config.noTools = true;
  if (opts.dir) {
    const dirPath = require('path').resolve(opts.dir);
    if (require('fs').existsSync(dirPath)) {
      config.cwd = dirPath;
      process.chdir(dirPath);
    } else {
      console.error(`错误：目录不存在: ${dirPath}`);
      process.exit(1);
    }
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    console.error('错误：未找到 API Key。\n请设置 ANTHROPIC_API_KEY 环境变量。');
    process.exit(1);
  }

  // ── 非交互管道模式（-p "prompt"）────────────────────────────
  if (opts.print) {
    const { QueryEngine } = await import('./services/query_engine.js');
    const engine = new QueryEngine(config, apiKey);

    // 如果 stdin 不是 TTY，读取管道输入作为上下文
    let prompt = opts.print;
    if (!process.stdin.isTTY) {
      const stdinContent = await readStdin();
      if (stdinContent) {
        prompt = `${opts.print}\n\n<stdin>\n${stdinContent}\n</stdin>`;
      }
    }

    const chunks: string[] = [];
    for await (const chunk of engine.submit(prompt)) {
      if (typeof chunk === 'string') {
        if (opts.output) {
          chunks.push(chunk);
        } else {
          process.stdout.write(chunk);
        }
      }
    }

    if (opts.output) {
      const fs = await import('node:fs');
      const path = await import('node:path');
      const fullPath = path.isAbsolute(opts.output) ? opts.output : path.join(process.cwd(), opts.output);
      fs.writeFileSync(fullPath, chunks.join('') + '\n', 'utf-8');
      console.error(`✓ 输出已写入: ${fullPath}`);
    } else {
      process.stdout.write('\n');
    }
    process.exit(0);
  }

  // ── 完整启动：交互式 REPL（第2层）───────────────────────────
  const { REPL } = await import('./ui/repl.js');
  const repl = new REPL(config, apiKey);
  await repl.connectMcpServers();
  if (opts.continue) {
    repl.autoResume();
  }
  await repl.run();
}

main().catch(e => {
  console.error(e.message);
  process.exit(1);
});
