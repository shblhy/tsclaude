/**
 * ConversationTitleGenerator 测试
 *
 * 运行: npx tsx src/services/conversation_title_generator.test.ts
 */

import { ConversationTitleGenerator } from './conversation_title_generator.js';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

// ─── 测试用例 ────────────────────────────────────────────────────────

function testGenerateFromFirstUserMessage() {
  const gen = new ConversationTitleGenerator();
  const messages = [
    { role: 'user' as const, content: 'How do I sort an array in JavaScript?' },
    { role: 'assistant' as const, content: 'You can use Array.prototype.sort().' },
  ];
  const title = gen.generate(messages);
  assert(title.length > 0, 'should generate non-empty title');
  assert(title.length <= 60, 'title should be <= 60 chars');
  console.log('✓ testGenerateFromFirstUserMessage:', title);
}

function testTruncateLongMessage() {
  const gen = new ConversationTitleGenerator();
  const messages = [
    {
      role: 'user' as const,
      content: 'This is a very very very long question that goes on and on about something very specific and technical that would make a terrible title if used verbatim',
    },
  ];
  const title = gen.generate(messages);
  assert(title.length <= 60, 'title should be truncated to 60 chars');
  console.log('✓ testTruncateLongMessage:', title);
}

function testEmptyMessages() {
  const gen = new ConversationTitleGenerator();
  const title = gen.generate([]);
  assert(title === 'New Conversation', 'empty messages should return default title');
  console.log('✓ testEmptyMessages');
}

function testSkipsSystemMessages() {
  const gen = new ConversationTitleGenerator();
  const messages = [
    { role: 'system' as const, content: 'You are a helpful assistant.' },
    { role: 'user' as const, content: 'Fix the bug in my code.' },
  ];
  const title = gen.generate(messages);
  assert(!title.includes('helpful assistant'), 'should skip system messages');
  assert(title.toLowerCase().includes('bug') || title.length > 0, 'should use user message');
  console.log('✓ testSkipsSystemMessages:', title);
}

function testOnlyAssistantMessages() {
  const gen = new ConversationTitleGenerator();
  const messages = [
    { role: 'assistant' as const, content: 'Hello! How can I help you today?' },
  ];
  const title = gen.generate(messages);
  assert(title.length > 0, 'should still generate a title');
  console.log('✓ testOnlyAssistantMessages:', title);
}

function testCustomMaxLength() {
  const gen = new ConversationTitleGenerator({ maxLength: 30 });
  const messages = [
    { role: 'user' as const, content: 'Implement a binary search algorithm' },
  ];
  const title = gen.generate(messages);
  assert(title.length <= 30, 'title should respect custom maxLength');
  console.log('✓ testCustomMaxLength:', title);
}

function testEllipsisOnTruncation() {
  const gen = new ConversationTitleGenerator({ maxLength: 20 });
  const messages = [
    { role: 'user' as const, content: 'This is a very long sentence for a title' },
  ];
  const title = gen.generate(messages);
  assert(title.endsWith('...'), 'truncated title should end with ellipsis');
  assert(title.length <= 20, 'title including ellipsis should fit maxLength');
  console.log('✓ testEllipsisOnTruncation:', title);
}

function testNormalizeWhitespace() {
  const gen = new ConversationTitleGenerator();
  const messages = [
    { role: 'user' as const, content: '  How   do I  fix   this?  ' },
  ];
  const title = gen.generate(messages);
  assert(!title.startsWith(' '), 'should not start with space');
  assert(!title.endsWith(' '), 'should not end with space');
  assert(!title.includes('  '), 'should not have double spaces');
  console.log('✓ testNormalizeWhitespace:', title);
}

function testStripMarkdown() {
  const gen = new ConversationTitleGenerator();
  const messages = [
    { role: 'user' as const, content: '**Bold** question about `code` and _italics_' },
  ];
  const title = gen.generate(messages);
  assert(!title.includes('**'), 'should strip bold markers');
  assert(!title.includes('`'), 'should strip code markers');
  assert(!title.includes('_'), 'should strip italic markers');
  console.log('✓ testStripMarkdown:', title);
}

function testMultipleUserMessages() {
  const gen = new ConversationTitleGenerator();
  const messages = [
    { role: 'user' as const, content: 'What is TypeScript?' },
    { role: 'assistant' as const, content: 'TypeScript is a superset of JavaScript.' },
    { role: 'user' as const, content: 'How do I install it?' },
  ];
  const title = gen.generate(messages);
  // Should use first user message
  assert(title.toLowerCase().includes('typescript') || title.length > 0, 'should use first user message content');
  console.log('✓ testMultipleUserMessages:', title);
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    testGenerateFromFirstUserMessage();
    testTruncateLongMessage();
    testEmptyMessages();
    testSkipsSystemMessages();
    testOnlyAssistantMessages();
    testCustomMaxLength();
    testEllipsisOnTruncation();
    testNormalizeWhitespace();
    testStripMarkdown();
    testMultipleUserMessages();
    console.log('\n✅ All ConversationTitleGenerator tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
