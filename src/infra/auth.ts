/**
 * 第5层：基础设施层 - 认证
 *
 * 对应 Claude Code 的 platform/auth.ts
 * API Key 查找顺序：环境变量 → ~/.tsclaude/api_key 文件
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

export function getApiKey(): string | undefined {
  // 1. 环境变量（最常用）
  if (process.env.ANTHROPIC_API_KEY) {
    return process.env.ANTHROPIC_API_KEY;
  }

  // 2. ~/.tsclaude/api_key 文件
  const keyFile = path.join(os.homedir(), '.tsclaude', 'api_key');
  if (fs.existsSync(keyFile)) {
    return fs.readFileSync(keyFile, 'utf-8').trim();
  }

  return undefined;
}
