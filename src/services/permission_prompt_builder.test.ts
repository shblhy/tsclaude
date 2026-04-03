/**
 * TDD: PermissionPromptBuilder 测试
 *
 * 覆盖：
 * - build 低风险工具(Read/Glob/Grep/WebSearch)返回 low 风险
 * - build 高风险工具(Bash)返回 high 风险
 * - build 其他工具返回 medium 风险
 * - build 文件路径参数生成摘要含文件名
 * - build 命令参数生成摘要含命令
 * - build 长命令截断摘要
 * - build 无参数生成仅工具名摘要
 * - build 危险命令模式触发 warnings
 * - build 无 showAlwaysOption 时选项为 allow/deny
 * - build 有 showAlwaysOption 时选项包含 always
 * - format 输出包含风险级别和摘要
 * - format 输出包含 WARNING 行
 * - format 输出包含 Options 行
 */
import { describe, it, expect } from 'vitest';
import { PermissionPromptBuilder } from './permission_prompt_builder';

describe('PermissionPromptBuilder.build risk level', () => {
  it('returns low risk for Read', () => {
    const p = PermissionPromptBuilder.build({ toolName: 'Read', args: {} });
    expect(p.riskLevel).toBe('low');
  });

  it('returns low risk for Glob', () => {
    const p = PermissionPromptBuilder.build({ toolName: 'Glob', args: {} });
    expect(p.riskLevel).toBe('low');
  });

  it('returns low risk for Grep', () => {
    const p = PermissionPromptBuilder.build({ toolName: 'Grep', args: {} });
    expect(p.riskLevel).toBe('low');
  });

  it('returns low risk for WebSearch', () => {
    const p = PermissionPromptBuilder.build({ toolName: 'WebSearch', args: {} });
    expect(p.riskLevel).toBe('low');
  });

  it('returns high risk for Bash', () => {
    const p = PermissionPromptBuilder.build({ toolName: 'Bash', args: {} });
    expect(p.riskLevel).toBe('high');
  });

  it('returns medium risk for Edit', () => {
    const p = PermissionPromptBuilder.build({ toolName: 'Edit', args: {} });
    expect(p.riskLevel).toBe('medium');
  });

  it('returns medium risk for Write', () => {
    const p = PermissionPromptBuilder.build({ toolName: 'Write', args: {} });
    expect(p.riskLevel).toBe('medium');
  });
});

describe('PermissionPromptBuilder.build summary', () => {
  it('uses file name from file_path argument', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Read',
      args: { file_path: '/project/src/main.ts' },
    });
    expect(p.summary).toContain('main.ts');
  });

  it('uses command from command argument', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Bash',
      args: { command: 'ls -la /project' },
    });
    expect(p.summary).toContain('ls -la /project');
  });

  it('truncates long command in summary', () => {
    const longCmd = 'echo ' + 'x'.repeat(100);
    const p = PermissionPromptBuilder.build({
      toolName: 'Bash',
      args: { command: longCmd },
    });
    expect(p.summary.length).toBeLessThanOrEqual(70);
    expect(p.summary).toContain('...');
  });

  it('uses pattern from pattern argument', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Grep',
      args: { pattern: 'TODO' },
    });
    expect(p.summary).toContain('pattern="TODO"');
  });

  it('returns only tool name when no recognizable args', () => {
    const p = PermissionPromptBuilder.build({ toolName: 'Agent', args: {} });
    expect(p.summary).toBe('Agent');
  });
});

describe('PermissionPromptBuilder.build warnings', () => {
  it('detects rm -rf as dangerous', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Bash',
      args: { command: 'rm -rf /tmp/test' },
    });
    expect(p.warnings.length).toBeGreaterThan(0);
    expect(p.warnings[0]).toMatch(/dangerous/i);
  });

  it('detects sudo as dangerous', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Bash',
      args: { command: 'sudo apt-get install vim' },
    });
    expect(p.warnings.length).toBeGreaterThan(0);
  });

  it('no warnings for safe command', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Bash',
      args: { command: 'ls -la' },
    });
    expect(p.warnings).toHaveLength(0);
  });

  it('no warnings when no command arg', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Read',
      args: { file_path: '/etc/shadow' },
    });
    expect(p.warnings).toHaveLength(0);
  });
});

describe('PermissionPromptBuilder.build options', () => {
  it('options contain allow and deny by default', () => {
    const p = PermissionPromptBuilder.build({ toolName: 'Bash', args: {} });
    expect(p.options).toContain('allow');
    expect(p.options).toContain('deny');
    expect(p.options).not.toContain('always');
  });

  it('options contain always when showAlwaysOption is true', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Bash',
      args: {},
      showAlwaysOption: true,
    });
    expect(p.options).toContain('always');
  });
});

describe('PermissionPromptBuilder.format', () => {
  it('contains risk level in output', () => {
    const p = PermissionPromptBuilder.build({ toolName: 'Bash', args: {} });
    const text = PermissionPromptBuilder.format(p);
    expect(text).toContain('HIGH');
  });

  it('contains summary in output', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Bash',
      args: { command: 'pwd' },
    });
    const text = PermissionPromptBuilder.format(p);
    expect(text).toContain('Bash');
    expect(text).toContain('pwd');
  });

  it('contains WARNING line when warnings present', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Bash',
      args: { command: 'rm -rf /tmp' },
    });
    const text = PermissionPromptBuilder.format(p);
    expect(text).toContain('WARNING');
  });

  it('contains Options line', () => {
    const p = PermissionPromptBuilder.build({
      toolName: 'Read',
      args: {},
      showAlwaysOption: true,
    });
    const text = PermissionPromptBuilder.format(p);
    expect(text).toContain('Options:');
    expect(text).toContain('always');
  });
});
