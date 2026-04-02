/**
 * 第5层：基础设施层 - 项目初始化
 *
 * 对应 Claude Code 的 /init 命令（src/commands/init.ts）
 * 在项目目录创建 .tsclaude/settings.json 和 CLAUDE.md
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface InitResult {
  success: boolean;
  createdFiles: string[];
  skippedFiles?: string[];
}

const DEFAULT_SETTINGS = {
  permissions: {
    allow: [
      'Read(*)',
      'Glob(*)',
      'Grep(*)',
      'Bash(git *)',
    ],
    deny: [
      'Bash(rm -rf /)',
    ],
  },
  mcpServers: {},
  hooks: {},
};

const DEFAULT_CLAUDE_MD = `# CLAUDE.md

This file provides guidance to tsclaude when working with code in this repository.

## Project Overview

<!-- Describe your project here -->

## Development Commands

<!-- Add common commands here, e.g.: -->
<!-- - \`npm test\` - Run tests -->
<!-- - \`npm run build\` - Build the project -->

## Code Style

<!-- Describe coding conventions, naming patterns, etc. -->

## Important Notes

<!-- Add any important context for the AI assistant -->
`;

/**
 * 初始化项目：创建 .tsclaude/settings.json 和 CLAUDE.md
 * 不覆盖已存在的文件
 */
export function initProject(projectDir: string): InitResult {
  const createdFiles: string[] = [];
  const skippedFiles: string[] = [];

  // 创建 .tsclaude 目录
  const tsclaudeDir = path.join(projectDir, '.tsclaude');
  if (!fs.existsSync(tsclaudeDir)) {
    fs.mkdirSync(tsclaudeDir, { recursive: true });
  }

  // 创建 settings.json
  const settingsPath = path.join(tsclaudeDir, 'settings.json');
  if (!fs.existsSync(settingsPath)) {
    fs.writeFileSync(settingsPath, JSON.stringify(DEFAULT_SETTINGS, null, 2) + '\n', 'utf-8');
    createdFiles.push(settingsPath);
  } else {
    skippedFiles.push(settingsPath);
  }

  // 创建 CLAUDE.md
  const claudeMdPath = path.join(projectDir, 'CLAUDE.md');
  if (!fs.existsSync(claudeMdPath)) {
    fs.writeFileSync(claudeMdPath, DEFAULT_CLAUDE_MD, 'utf-8');
    createdFiles.push(claudeMdPath);
  } else {
    skippedFiles.push(claudeMdPath);
  }

  return {
    success: true,
    createdFiles,
    skippedFiles: skippedFiles.length > 0 ? skippedFiles : undefined,
  };
}
