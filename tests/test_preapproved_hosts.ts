/**
 * 测试：URL 主机预审批系统
 *
 * 对应 Claude Code 的 WebFetchTool/preapproved.ts
 *
 * 运行方式：npx tsx tests/test_preapproved_hosts.ts
 */
import {
  PREAPPROVED_HOSTS,
  isPreapprovedHost,
} from '../src/infra/preapproved_hosts.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// PREAPPROVED_HOSTS 基本属性
// ============================================================
{
  test('集合非空', PREAPPROVED_HOSTS.size > 0);
  test('包含 Anthropic', PREAPPROVED_HOSTS.has('platform.claude.com'));
  test('包含 MCP', PREAPPROVED_HOSTS.has('modelcontextprotocol.io'));
}

// ============================================================
// PREAPPROVED_HOSTS 各类别覆盖
// ============================================================
{
  // 编程语言
  test('Python 文档', PREAPPROVED_HOSTS.has('docs.python.org'));
  test('Go 文档', PREAPPROVED_HOSTS.has('go.dev'));
  test('Rust 文档', PREAPPROVED_HOSTS.has('doc.rust-lang.org'));
  test('TypeScript', PREAPPROVED_HOSTS.has('www.typescriptlang.org'));
  // Web 框架
  test('React', PREAPPROVED_HOSTS.has('react.dev'));
  test('Next.js', PREAPPROVED_HOSTS.has('nextjs.org'));
  test('Node.js', PREAPPROVED_HOSTS.has('nodejs.org'));
  // 数据库
  test('PostgreSQL', PREAPPROVED_HOSTS.has('www.postgresql.org'));
  test('Redis', PREAPPROVED_HOSTS.has('redis.io'));
  // 云服务
  test('AWS', PREAPPROVED_HOSTS.has('docs.aws.amazon.com'));
  test('Kubernetes', PREAPPROVED_HOSTS.has('kubernetes.io'));
  // 含路径的条目
  test('GitHub Anthropic', PREAPPROVED_HOSTS.has('github.com/anthropics'));
}

// ============================================================
// isPreapprovedHost 主机名匹配
// ============================================================
{
  test('精确主机名匹配', isPreapprovedHost('react.dev', '/') === true);
  test('任意路径匹配', isPreapprovedHost('nodejs.org', '/docs/guides') === true);
  test('根路径匹配', isPreapprovedHost('go.dev', '') === true);
}

// ============================================================
// isPreapprovedHost 未批准的主机名
// ============================================================
{
  test('未批准主机', isPreapprovedHost('evil.com', '/') === false);
  test('相似但不同', isPreapprovedHost('not-react.dev', '/') === false);
  test('子域名不匹配', isPreapprovedHost('sub.react.dev', '/') === false);
  test('空主机名', isPreapprovedHost('', '/') === false);
}

// ============================================================
// isPreapprovedHost 路径前缀匹配
// ============================================================
{
  // github.com/anthropics 是路径前缀条目
  test('路径前缀精确', isPreapprovedHost('github.com', '/anthropics') === true);
  test('路径前缀子路径', isPreapprovedHost('github.com', '/anthropics/claude-code') === true);
  test('路径前缀深层', isPreapprovedHost('github.com', '/anthropics/sdk/issues') === true);
}

// ============================================================
// isPreapprovedHost 路径段边界安全
// ============================================================
{
  // /anthropics 不应匹配 /anthropics-evil
  test('路径段边界-恶意后缀', isPreapprovedHost('github.com', '/anthropics-evil') === false);
  test('路径段边界-恶意路径', isPreapprovedHost('github.com', '/anthropics-evil/malware') === false);
  // 其他 github.com 路径不应匹配
  test('github 其他路径', isPreapprovedHost('github.com', '/other-org') === false);
  test('github 根路径', isPreapprovedHost('github.com', '/') === false);
}

// ============================================================
// isPreapprovedHost 边界情况
// ============================================================
{
  test('空路径名', isPreapprovedHost('react.dev', '') === true);
  test('根路径 /', isPreapprovedHost('docs.python.org', '/') === true);
  test('深层路径', isPreapprovedHost('docs.python.org', '/3/library/os.html') === true);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nPreapproved Hosts tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
