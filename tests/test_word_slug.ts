/**
 * 测试 Word Slug 随机词组生成器
 *
 * 对应 Claude Code 的 src/utils/words.ts
 * 生成可读的随机 ID（如 "graceful-brewing-phoenix"）
 *
 * 运行方式：npx tsx tests/test_word_slug.ts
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
  const {
    generateWordSlug,
    generateShortWordSlug,
    ADJECTIVES,
    VERBS,
    NOUNS,
  } = await import('../src/infra/word_slug.js');

  // === Test 1: generateWordSlug 格式 ===
  console.log('Test 1: generateWordSlug 格式');
  const slug1 = generateWordSlug();
  const parts1 = slug1.split('-');
  assert(parts1.length === 3, `应有 3 段, 实际 ${parts1.length}: "${slug1}"`);
  assert(slug1.length > 5, `长度应 > 5: "${slug1}"`);

  // === Test 2: generateShortWordSlug 格式 ===
  console.log('Test 2: generateShortWordSlug 格式');
  const slug2 = generateShortWordSlug();
  const parts2 = slug2.split('-');
  assert(parts2.length === 2, `应有 2 段, 实际 ${parts2.length}: "${slug2}"`);

  // === Test 3: 词组来自词库 ===
  console.log('Test 3: 词组来自词库');
  const adjSet = new Set(ADJECTIVES);
  const verbSet = new Set(VERBS);
  const nounSet = new Set(NOUNS);
  for (let i = 0; i < 10; i++) {
    const s = generateWordSlug();
    const [adj, verb, noun] = s.split('-');
    assert(adjSet.has(adj!), `形容词 "${adj}" 应在词库中`);
    assert(verbSet.has(verb!), `动词 "${verb}" 应在词库中`);
    assert(nounSet.has(noun!), `名词 "${noun}" 应在词库中`);
  }

  // === Test 4: 随机性 - 多次生成不同 ===
  console.log('Test 4: 随机性');
  const slugs = new Set<string>();
  for (let i = 0; i < 20; i++) {
    slugs.add(generateWordSlug());
  }
  // 20 次生成至少应有 10 个不同的
  assert(slugs.size >= 10, `20 次生成应有 >= 10 个不同, 实际 ${slugs.size}`);

  // === Test 5: 词库大小合理 ===
  console.log('Test 5: 词库大小');
  assert(ADJECTIVES.length >= 50, `形容词应 >= 50, 实际 ${ADJECTIVES.length}`);
  assert(VERBS.length >= 50, `动词应 >= 50, 实际 ${VERBS.length}`);
  assert(NOUNS.length >= 50, `名词应 >= 50, 实际 ${NOUNS.length}`);

  // === Test 6: 全小写无空格 ===
  console.log('Test 6: 全小写无空格');
  for (let i = 0; i < 10; i++) {
    const s = generateWordSlug();
    assert(s === s.toLowerCase(), `应全小写: "${s}"`);
    assert(!s.includes(' '), `不应有空格: "${s}"`);
    assert(/^[a-z]+-[a-z]+-[a-z]+$/.test(s), `格式应为 word-word-word: "${s}"`);
  }

  // === Test 7: short slug 也来自词库 ===
  console.log('Test 7: short slug 词库验证');
  for (let i = 0; i < 10; i++) {
    const s = generateShortWordSlug();
    const [adj, noun] = s.split('-');
    assert(adjSet.has(adj!), `short slug 形容词 "${adj}" 应在词库中`);
    assert(nounSet.has(noun!), `short slug 名词 "${noun}" 应在词库中`);
  }

  // === Test 8: 组合空间足够大 ===
  console.log('Test 8: 组合空间');
  const combinations = ADJECTIVES.length * VERBS.length * NOUNS.length;
  assert(combinations >= 100000, `组合应 >= 100000, 实际 ${combinations}`);
  console.log(`  组合空间: ${combinations.toLocaleString()}`);

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
