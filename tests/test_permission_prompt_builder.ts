/**
 * 测试：permission_prompt_builder - 权限提示构建器
 *
 * Cycle 82：构建工具调用权限确认提示、风险级别、摘要、永久允许选项
 */

import {
  PermissionPromptBuilder,
  type PermissionPrompt,
  type RiskLevel,
} from '../src/services/permission_prompt_builder.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 读取工具（低风险） ──

console.log('读取工具');

{
  const prompt = PermissionPromptBuilder.build({
    toolName: 'Read',
    args: { file_path: '/tmp/test.ts' },
  });

  assertEq(prompt.riskLevel, 'low', '读取是低风险');
  assert(prompt.summary.includes('Read'), '摘要包含工具名');
  assert(prompt.summary.includes('test.ts'), '摘要包含文件名');
  assert(prompt.options.includes('allow'), '有允许选项');
  assert(prompt.options.includes('deny'), '有拒绝选项');
}

// ── Bash 工具（高风险） ──

console.log('Bash 工具');

{
  const prompt = PermissionPromptBuilder.build({
    toolName: 'Bash',
    args: { command: 'rm -rf /tmp/test' },
  });

  assertEq(prompt.riskLevel, 'high', 'Bash 是高风险');
  assert(prompt.detail.includes('rm -rf'), '详情包含命令');
}

// ── Write 工具（中风险） ──

console.log('Write 工具');

{
  const prompt = PermissionPromptBuilder.build({
    toolName: 'Write',
    args: { file_path: '/tmp/output.ts', content: 'hello' },
  });

  assertEq(prompt.riskLevel, 'medium', 'Write 是中风险');
  assert(prompt.summary.includes('Write'), '摘要包含 Write');
}

// ── Edit 工具 ──

console.log('Edit 工具');

{
  const prompt = PermissionPromptBuilder.build({
    toolName: 'Edit',
    args: { file_path: '/tmp/code.ts', old_string: 'old', new_string: 'new' },
  });

  assertEq(prompt.riskLevel, 'medium', 'Edit 是中风险');
}

// ── 未知工具 ──

console.log('未知工具');

{
  const prompt = PermissionPromptBuilder.build({
    toolName: 'CustomTool',
    args: { data: 'test' },
  });

  assertEq(prompt.riskLevel, 'medium', '未知工具默认中风险');
}

// ── allowAlways 选项 ──

console.log('allowAlways');

{
  const prompt = PermissionPromptBuilder.build({
    toolName: 'Read',
    args: { file_path: '/tmp/x.ts' },
    showAlwaysOption: true,
  });

  assert(prompt.options.includes('always'), '有 always 选项');
}

// ── 格式化输出 ──

console.log('格式化');

{
  const prompt = PermissionPromptBuilder.build({
    toolName: 'Bash',
    args: { command: 'echo hello' },
  });

  const formatted = PermissionPromptBuilder.format(prompt);
  assert(typeof formatted === 'string', '格式化返回字符串');
  assert(formatted.length > 0, '非空');
  assert(formatted.includes('Bash'), '包含工具名');
}

// ── 危险命令检测 ──

console.log('危险命令检测');

{
  const p1 = PermissionPromptBuilder.build({
    toolName: 'Bash',
    args: { command: 'rm -rf /' },
  });
  assert(p1.warnings.length > 0, 'rm -rf 有警告');

  const p2 = PermissionPromptBuilder.build({
    toolName: 'Bash',
    args: { command: 'echo safe' },
  });
  assertEq(p2.warnings.length, 0, '安全命令无警告');
}

// ── Glob/Grep（低风险） ──

console.log('搜索工具');

{
  const p = PermissionPromptBuilder.build({
    toolName: 'Grep',
    args: { pattern: 'TODO' },
  });
  assertEq(p.riskLevel, 'low', 'Grep 低风险');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
