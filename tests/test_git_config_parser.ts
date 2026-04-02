/**
 * 测试 Git Config 解析器
 *
 * 对应 Claude Code 的 src/utils/git/gitConfigParser.ts
 * 轻量级 .git/config 文件解析器
 *
 * 运行方式：npx tsx tests/test_git_config_parser.ts
 */

// ── 测试辅助 ─────────────────────────────────────────────────
let passed = 0;
let failed = 0;
function assert(cond: boolean, msg: string) {
  if (cond) { passed++; }
  else { failed++; console.error(`  FAIL: ${msg}`); }
}

// ── 导入模块 ────────────────────────────────────────────────
async function runTests() {
  const { parseConfigString } = await import('../src/infra/git_config_parser.js');

  const sampleConfig = `
[core]
	repositoryformatversion = 0
	filemode = true
	bare = false
	logallrefupdates = true
[remote "origin"]
	url = git@github.com:user/repo.git
	fetch = +refs/heads/*:refs/remotes/origin/*
[remote "upstream"]
	url = https://github.com/org/repo.git
	fetch = +refs/heads/*:refs/remotes/upstream/*
[branch "main"]
	remote = origin
	merge = refs/heads/main
[user]
	name = Test User
	email = test@example.com
`;

  // Test 1: 简单 section + key
  console.log('Test 1: 简单 section.key');
  assert(
    parseConfigString(sampleConfig, 'core', null, 'filemode') === 'true',
    'core.filemode = true',
  );
  assert(
    parseConfigString(sampleConfig, 'core', null, 'bare') === 'false',
    'core.bare = false',
  );
  assert(
    parseConfigString(sampleConfig, 'core', null, 'repositoryformatversion') === '0',
    'core.repositoryformatversion = 0',
  );

  // Test 2: section 大小写不敏感
  console.log('Test 2: section 大小写不敏感');
  assert(
    parseConfigString(sampleConfig, 'CORE', null, 'filemode') === 'true',
    'CORE.filemode',
  );
  assert(
    parseConfigString(sampleConfig, 'Core', null, 'bare') === 'false',
    'Core.bare',
  );

  // Test 3: key 大小写不敏感
  console.log('Test 3: key 大小写不敏感');
  assert(
    parseConfigString(sampleConfig, 'core', null, 'FILEMODE') === 'true',
    'core.FILEMODE',
  );
  assert(
    parseConfigString(sampleConfig, 'core', null, 'Bare') === 'false',
    'core.Bare',
  );

  // Test 4: subsection 匹配
  console.log('Test 4: subsection 匹配');
  assert(
    parseConfigString(sampleConfig, 'remote', 'origin', 'url') === 'git@github.com:user/repo.git',
    'remote.origin.url',
  );
  assert(
    parseConfigString(sampleConfig, 'remote', 'upstream', 'url') === 'https://github.com/org/repo.git',
    'remote.upstream.url',
  );

  // Test 5: subsection 大小写敏感
  console.log('Test 5: subsection 大小写敏感');
  assert(
    parseConfigString(sampleConfig, 'remote', 'Origin', 'url') === null,
    'subsection 大小写敏感',
  );

  // Test 6: branch subsection
  console.log('Test 6: branch subsection');
  assert(
    parseConfigString(sampleConfig, 'branch', 'main', 'remote') === 'origin',
    'branch.main.remote',
  );
  assert(
    parseConfigString(sampleConfig, 'branch', 'main', 'merge') === 'refs/heads/main',
    'branch.main.merge',
  );

  // Test 7: 不存在的 key
  console.log('Test 7: 不存在的 key');
  assert(
    parseConfigString(sampleConfig, 'core', null, 'nonexistent') === null,
    '不存在的 key',
  );
  assert(
    parseConfigString(sampleConfig, 'nonexistent', null, 'key') === null,
    '不存在的 section',
  );

  // Test 8: user section
  console.log('Test 8: user section');
  assert(
    parseConfigString(sampleConfig, 'user', null, 'name') === 'Test User',
    'user.name',
  );
  assert(
    parseConfigString(sampleConfig, 'user', null, 'email') === 'test@example.com',
    'user.email',
  );

  // Test 9: 注释行
  console.log('Test 9: 注释行和行内注释');
  const configWithComments = `
[section]
  # this is a comment
  ; this is also a comment
  key1 = value1 # inline comment
  key2 = value2 ; semicolon comment
  key3 = "value with # hash"
`;
  assert(
    parseConfigString(configWithComments, 'section', null, 'key1') === 'value1',
    '行内 # 注释',
  );
  assert(
    parseConfigString(configWithComments, 'section', null, 'key2') === 'value2',
    '行内 ; 注释',
  );
  assert(
    parseConfigString(configWithComments, 'section', null, 'key3') === 'value with # hash',
    '引号内 # 不算注释',
  );

  // Test 10: 引号和转义
  console.log('Test 10: 引号和转义');
  const configWithEscapes = `
[section]
  path = "C:\\\\Users\\\\test"
  quoted = "hello \\"world\\""
  newline = "line1\\nline2"
  tab = "col1\\tcol2"
`;
  assert(
    parseConfigString(configWithEscapes, 'section', null, 'path') === 'C:\\Users\\test',
    '反斜杠转义',
  );
  assert(
    parseConfigString(configWithEscapes, 'section', null, 'quoted') === 'hello "world"',
    '引号转义',
  );
  assert(
    parseConfigString(configWithEscapes, 'section', null, 'newline') === 'line1\nline2',
    '换行转义',
  );
  assert(
    parseConfigString(configWithEscapes, 'section', null, 'tab') === 'col1\tcol2',
    'Tab 转义',
  );

  // Test 11: subsection 中的转义
  console.log('Test 11: subsection 转义');
  const configWithSubEscapes = `
[remote "my\\"repo"]
  url = https://example.com
[remote "path\\\\test"]
  url = https://other.com
`;
  assert(
    parseConfigString(configWithSubEscapes, 'remote', 'my"repo', 'url') === 'https://example.com',
    'subsection 引号转义',
  );
  assert(
    parseConfigString(configWithSubEscapes, 'remote', 'path\\test', 'url') === 'https://other.com',
    'subsection 反斜杠转义',
  );

  // Test 12: 空配置
  console.log('Test 12: 边界情况');
  assert(parseConfigString('', 'core', null, 'key') === null, '空配置');
  assert(parseConfigString('[core]', 'core', null, 'key') === null, '无 key 行');

  // Test 13: 值的尾部空格修剪
  console.log('Test 13: 尾部空格');
  const configWithSpaces = `
[section]
  key = value
  quoted = "value   "
`;
  assert(
    parseConfigString(configWithSpaces, 'section', null, 'key') === 'value',
    '尾部空格被修剪',
  );
  // 注意：引号内的尾部空格在引号关闭后会被修剪（git 行为的简化近似）
  // 要保留尾部空格，需在引号后添加非空白字符
  const configWithQuotedSpaces = `
[section]
  key = "value   "x
`;
  assert(
    parseConfigString(configWithQuotedSpaces, 'section', null, 'key') === 'value   x',
    '引号内空格 + 后续字符保留',
  );

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
