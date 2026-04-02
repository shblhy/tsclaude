/**
 * 会话自动命名测试
 * 测试从首条用户消息自动生成简短会话标题
 *
 * 运行方式：npx tsx tests/test_session_namer.ts
 */
import {
  generateSessionTitle,
  truncateToWords,
  extractKeywords,
  type SessionNamingOptions,
} from '../src/services/session_namer.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 测试 1：空输入返回 null
{
  const title = generateSessionTitle('');
  assert('空输入-返回null', title === null, `实际: ${title}`);
}

// 测试 2：纯空白输入返回 null
{
  const title = generateSessionTitle('   \n\t  ');
  assert('空白输入-返回null', title === null, `实际: ${title}`);
}

// 测试 3：短消息直接截断使用
{
  const title = generateSessionTitle('Fix the login bug');
  assert('短消息-生成标题', title !== null, '期望非 null');
  assert('短消息-长度合理', (title?.length ?? 0) <= 60, `标题: ${title}`);
}

// 测试 4：长消息截断为指定词数
{
  const longMsg = '请帮我分析这段代码，找出其中的性能瓶颈并提供优化建议，同时要考虑到内存使用和时间复杂度的平衡';
  const title = generateSessionTitle(longMsg, { maxWords: 6 });
  assert('长消息-有标题', title !== null, '期望非 null');
  assert('长消息-标题非空', (title?.length ?? 0) > 0, `标题: ${title}`);
}

// 测试 5：truncateToWords 正确截断英文
{
  const text = 'Fix the login button on mobile devices';
  const truncated = truncateToWords(text, 5);
  const words = truncated.split(/\s+/).filter(Boolean);
  assert('截断英文-词数<=5', words.length <= 5, `实际词数: ${words.length}, 文本: ${truncated}`);
}

// 测试 6：truncateToWords 短于 maxWords 时保持原样
{
  const text = 'Fix bug';
  const truncated = truncateToWords(text, 10);
  assert('截断-短文本不变', truncated === 'Fix bug', `实际: ${truncated}`);
}

// 测试 7：提取英文关键词（过滤停用词）
{
  const keywords = extractKeywords('Please help me fix the authentication issue in the API');
  assert('关键词-包含fix', keywords.includes('fix'), `keywords: ${keywords}`);
  assert('关键词-包含authentication', keywords.includes('authentication'), `keywords: ${keywords}`);
  assert('关键词-不含please', !keywords.includes('please'), `keywords: ${keywords}`);
  assert('关键词-不含the', !keywords.includes('the'), `keywords: ${keywords}`);
}

// 测试 8：中文消息提取前几个字符作为标题
{
  const msg = '帮我优化这个排序算法的时间复杂度';
  const title = generateSessionTitle(msg);
  assert('中文消息-生成标题', title !== null, '期望非 null');
  assert('中文消息-包含部分内容', title!.length > 0, `标题: ${title}`);
}

// 测试 9：包含代码的消息提取文本部分
{
  const msg = 'Debug this:\n```python\ndef foo():\n    pass\n```\nIt throws an error';
  const title = generateSessionTitle(msg);
  assert('含代码消息-生成标题', title !== null, '期望非 null');
  assert('含代码消息-标题不超长', (title?.length ?? 0) <= 80, `标题: ${title}`);
}

// 测试 10：以 / 开头的命令消息处理
{
  const msg = '/help show me all available commands';
  const title = generateSessionTitle(msg);
  // 命令消息也应生成标题（去掉 / 前缀或保留）
  assert('命令消息-有标题', title !== null, '期望非 null');
}

// 测试 11：maxLength 选项控制标题最大字符数
{
  const msg = 'Implement a complete OAuth2 authentication system with refresh tokens and PKCE flow';
  const title = generateSessionTitle(msg, { maxLength: 30 });
  assert('maxLength-长度限制', (title?.length ?? 0) <= 30, `标题长度: ${title?.length}, 标题: ${title}`);
}

// 测试 12：首字母大写
{
  const msg = 'fix the bug in authentication module';
  const title = generateSessionTitle(msg);
  assert('首字母大写', title ? title[0] === title[0].toUpperCase() : false, `标题: ${title}`);
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
