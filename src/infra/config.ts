#!/usr/bin/env node
/**
 * 第5层：基础设施层 - 配置
 *
 * 对应 Claude Code 的 platform/config.ts
 * 多层优先级合并（简化为3层）：项目配置 < 环境变量 < 命令行参数
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import type { HooksConfig } from './hooks.js';

export interface McpServerConfig {
  command: string;
  args?: string[];
  env?: Record<string, string>;
}

export interface Config {
  model: string;
  baseUrl?: string;
  cwd: string;
  maxTurns: number;
  permissionMode: 'default' | 'plan' | 'bypassPermissions';
  noTools: boolean;
  mcpServers: Record<string, McpServerConfig>;
  /** 自动压缩阈值（inputTokens），默认 80000，0 表示禁用 */
  autoCompactThreshold: number;
  /** 调试模式：输出 API/工具调试信息到 stderr */
  verbose: boolean;
  /** hooks 配置：在特定事件时执行 shell 命令 */
  hooks: HooksConfig;
  /** API temperature 参数（0-1），undefined 表示使用 API 默认值 */
  temperature?: number;
  /** API top_p 参数（0-1），undefined 表示使用 API 默认值 */
  topP?: number;
  /** CLI --allowedTools 指定的工具列表，这些工具自动允许不询问 */
  allowedTools?: string[];
  /** CLI --disallowedTools 指定的工具黑名单，这些工具始终拒绝 */
  disallowedTools?: string[];
}

export function loadConfig(): Config {
  const config: Config = {
    model: 'claude-opus-4-6',
    cwd: process.cwd(),
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };

  // 层1：项目配置文件（.tsclaude/settings.json）
  const projectSettings = loadJson(path.join(process.cwd(), '.tsclaude', 'settings.json'));
  applySettings(config, projectSettings);

  // 层2：用户全局配置（~/.tsclaude/settings.json）
  const userSettings = loadJson(path.join(os.homedir(), '.tsclaude', 'settings.json'));
  applySettings(config, userSettings);

  // 层3：环境变量（高优先级）
  if (process.env.TSCLAUDE_MODEL)           config.model           = process.env.TSCLAUDE_MODEL;
  if (process.env.ANTHROPIC_BASE_URL)       config.baseUrl         = process.env.ANTHROPIC_BASE_URL;
  if (process.env.TSCLAUDE_PERMISSION_MODE) {
    config.permissionMode = process.env.TSCLAUDE_PERMISSION_MODE as Config['permissionMode'];
  }

  // 层4：用户运行时配置（~/.tsclaude/config.json，由 /config set 写入）
  const runtimeConfig = loadJson(path.join(os.homedir(), '.tsclaude', 'config.json'));
  applySettings(config, runtimeConfig);

  return config;
}

function loadJson(filePath: string): Record<string, unknown> {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return {};
  }
}

function applySettings(config: Config, settings: Record<string, unknown>): void {
  for (const [key, value] of Object.entries(settings)) {
    if (key === 'mcpServers' && typeof value === 'object' && value !== null) {
      Object.assign(config.mcpServers, value);
    } else if (key === 'hooks' && typeof value === 'object' && value !== null) {
      Object.assign(config.hooks, value);
    } else if (key in config) {
      (config as unknown as Record<string, unknown>)[key] = value;
    }
  }
}
