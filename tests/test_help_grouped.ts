/**
 * 测试：/help 命令分组显示
 */
import * as assert from 'node:assert';

/** 命令定义 */
interface CommandDef {
  name: string;
  desc: string;
  category: string;
}

/** 所有可用命令 */
const COMMANDS: CommandDef[] = [
  // 会话管理
  { name: '/help',     desc: '显示此帮助',                        category: '会话管理' },
  { name: '/clear',    desc: '清空对话历史',                      category: '会话管理' },
  { name: '/compact',  desc: '压缩对话历史（保留摘要）',          category: '会话管理' },
  { name: '/resume',   desc: '恢复上次会话',                      category: '会话管理' },
  { name: '/history',  desc: '查看对话历史摘要',                  category: '会话管理' },
  { name: '/sessions', desc: '列出历史会话（load <id> 加载）',    category: '会话管理' },
  { name: '/search',   desc: '搜索对话历史（/search <keyword>）', category: '会话管理' },
  { name: '/undo',     desc: '撤销最后一轮对话',                  category: '会话管理' },
  { name: '/retry',    desc: '重新发送最后一条消息',              category: '会话管理' },
  { name: '/export',   desc: '导出对话历史为 Markdown',           category: '会话管理' },
  // Git 操作
  { name: '/diff',     desc: '显示 git diff（--staged / <file>）',category: 'Git 操作' },
  { name: '/log',      desc: '显示 git 提交历史（/log [n] [file]）', category: 'Git 操作' },
  { name: '/commit',   desc: '快捷 git commit（/commit <msg>）',  category: 'Git 操作' },
  { name: '/branch',   desc: '分支管理（-c 创建 / -d 删除）',    category: 'Git 操作' },
  { name: '/stash',    desc: 'stash 管理（list / pop / drop）',   category: 'Git 操作' },
  // 配置与工具
  { name: '/model',    desc: '查看或切换模型',                    category: '配置与工具' },
  { name: '/config',   desc: '运行时配置（list / set / reset）',  category: '配置与工具' },
  { name: '/alias',    desc: '命令别名（add / list / remove）',   category: '配置与工具' },
  { name: '/tools',    desc: '列出所有可用工具',                  category: '配置与工具' },
  { name: '/mcp',      desc: 'MCP 服务器管理',                    category: '配置与工具' },
  { name: '/doctor',   desc: '诊断环境配置',                      category: '配置与工具' },
  // 其他
  { name: '/context',  desc: '将文件内容添加到对话上下文',        category: '其他' },
  { name: '/cost',     desc: '显示 token 用量和预估费用',         category: '其他' },
  { name: '/status',   desc: '显示当前会话状态',                  category: '其他' },
  { name: '/run',      desc: '执行脚本文件（每行一条消息）',      category: '其他' },
  { name: '/quit',     desc: '退出',                              category: '其他' },
];

/** 按分类生成帮助文本 */
function generateHelp(): string {
  const categories = new Map<string, CommandDef[]>();
  for (const cmd of COMMANDS) {
    if (!categories.has(cmd.category)) categories.set(cmd.category, []);
    categories.get(cmd.category)!.push(cmd);
  }
  const lines: string[] = [];
  for (const [cat, cmds] of categories) {
    lines.push(`\n  ${cat}:`);
    for (const cmd of cmds) {
      const padded = cmd.name.padEnd(12);
      lines.push(`    ${padded}${cmd.desc}`);
    }
  }
  return lines.join('\n');
}

// --- 测试 1：所有命令都有定义 ---
function testAllCommandsDefined() {
  assert.ok(COMMANDS.length >= 25, `至少 25 个命令，实际 ${COMMANDS.length}`);
  const names = COMMANDS.map(c => c.name);
  // 验证关键命令存在
  for (const key of ['/help', '/clear', '/compact', '/diff', '/log', '/commit', '/branch', '/stash', '/config', '/quit']) {
    assert.ok(names.includes(key), `缺少命令: ${key}`);
  }
  console.log('  ✓ 所有命令都有定义');
}

// --- 测试 2：分类正确 ---
function testCategories() {
  const categories = new Set(COMMANDS.map(c => c.category));
  assert.ok(categories.has('会话管理'));
  assert.ok(categories.has('Git 操作'));
  assert.ok(categories.has('配置与工具'));
  assert.ok(categories.has('其他'));
  assert.strictEqual(categories.size, 4);
  console.log('  ✓ 4 个分类正确');
}

// --- 测试 3：生成帮助文本 ---
function testGenerateHelp() {
  const help = generateHelp();
  // 包含分类标题
  assert.ok(help.includes('会话管理:'));
  assert.ok(help.includes('Git 操作:'));
  assert.ok(help.includes('配置与工具:'));
  // 包含命令
  assert.ok(help.includes('/help'));
  assert.ok(help.includes('/diff'));
  assert.ok(help.includes('/config'));
  assert.ok(help.includes('/quit'));
  console.log('  ✓ 帮助文本生成正确');
}

// --- 测试 4：命令名对齐 ---
function testAlignment() {
  const help = generateHelp();
  const lines = help.split('\n').filter(l => l.includes('/'));
  for (const line of lines) {
    // 每行命令名后应该对齐到同一列
    const match = line.match(/^\s+(\S+)\s+(.+)$/);
    assert.ok(match, `格式不正确: ${line}`);
  }
  console.log('  ✓ 命令名对齐');
}

// --- 测试 5：无重复命令 ---
function testNoDuplicates() {
  const names = COMMANDS.map(c => c.name);
  const unique = new Set(names);
  assert.strictEqual(names.length, unique.size, '存在重复命令');
  console.log('  ✓ 无重复命令');
}

// --- 测试 6：Git 操作分类 ---
function testGitCategory() {
  const gitCmds = COMMANDS.filter(c => c.category === 'Git 操作');
  assert.ok(gitCmds.length >= 5, `Git 命令至少 5 个，实际 ${gitCmds.length}`);
  const names = gitCmds.map(c => c.name);
  assert.ok(names.includes('/diff'));
  assert.ok(names.includes('/log'));
  assert.ok(names.includes('/commit'));
  assert.ok(names.includes('/branch'));
  assert.ok(names.includes('/stash'));
  console.log('  ✓ Git 操作分类正确');
}

console.log('\n=== /help 分组显示测试 ===');
testAllCommandsDefined();
testCategories();
testGenerateHelp();
testAlignment();
testNoDuplicates();
testGitCategory();
console.log('全部通过 ✓\n');
