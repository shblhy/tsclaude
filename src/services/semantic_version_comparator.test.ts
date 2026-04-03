/**
 * SemanticVersionComparator 单元测试
 * TDD: 先写测试
 *
 * 语义化版本比较器：解析和比较 semver 字符串，检查范围
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SemanticVersionComparator, parseVersion } from './semantic_version_comparator.js';

describe('parseVersion', () => {
  it('parses major.minor.patch', () => {
    const v = parseVersion('1.2.3');
    assert.equal(v.major, 1);
    assert.equal(v.minor, 2);
    assert.equal(v.patch, 3);
  });

  it('parses version with pre-release', () => {
    const v = parseVersion('2.0.0-alpha.1');
    assert.equal(v.major, 2);
    assert.equal(v.preRelease, 'alpha.1');
  });

  it('parses version with build metadata', () => {
    const v = parseVersion('1.0.0+build.42');
    assert.equal(v.build, 'build.42');
  });

  it('throws on invalid version string', () => {
    assert.throws(() => parseVersion('not-a-version'));
    assert.throws(() => parseVersion('1.2'));
  });
});

describe('SemanticVersionComparator', () => {
  const cmp = new SemanticVersionComparator();

  describe('compare', () => {
    it('returns 0 for equal versions', () => {
      assert.equal(cmp.compare('1.2.3', '1.2.3'), 0);
    });

    it('returns negative when first is lower', () => {
      assert.ok(cmp.compare('1.0.0', '2.0.0') < 0);
      assert.ok(cmp.compare('1.2.3', '1.2.4') < 0);
      assert.ok(cmp.compare('1.0.0', '1.1.0') < 0);
    });

    it('returns positive when first is higher', () => {
      assert.ok(cmp.compare('2.0.0', '1.0.0') > 0);
      assert.ok(cmp.compare('1.2.4', '1.2.3') > 0);
    });

    it('treats pre-release as lower than release', () => {
      assert.ok(cmp.compare('1.0.0-alpha', '1.0.0') < 0);
    });

    it('compares pre-release strings lexicographically', () => {
      assert.ok(cmp.compare('1.0.0-alpha', '1.0.0-beta') < 0);
    });
  });

  describe('gt / lt / eq / gte / lte', () => {
    it('gt returns true when first > second', () => {
      assert.equal(cmp.gt('2.0.0', '1.9.9'), true);
    });

    it('lt returns true when first < second', () => {
      assert.equal(cmp.lt('1.0.0', '1.0.1'), true);
    });

    it('eq returns true for equal versions', () => {
      assert.equal(cmp.eq('3.0.0', '3.0.0'), true);
    });

    it('gte returns true for equal or greater', () => {
      assert.equal(cmp.gte('2.0.0', '2.0.0'), true);
      assert.equal(cmp.gte('2.0.1', '2.0.0'), true);
      assert.equal(cmp.gte('1.9.9', '2.0.0'), false);
    });

    it('lte returns true for equal or less', () => {
      assert.equal(cmp.lte('1.0.0', '1.0.0'), true);
      assert.equal(cmp.lte('0.9.9', '1.0.0'), true);
      assert.equal(cmp.lte('1.0.1', '1.0.0'), false);
    });
  });

  describe('satisfies (range check)', () => {
    it('satisfies >= range', () => {
      assert.equal(cmp.satisfies('2.0.0', '>=1.5.0'), true);
      assert.equal(cmp.satisfies('1.0.0', '>=1.5.0'), false);
    });

    it('satisfies > range', () => {
      assert.equal(cmp.satisfies('2.0.0', '>1.9.9'), true);
      assert.equal(cmp.satisfies('1.9.9', '>1.9.9'), false);
    });

    it('satisfies <= range', () => {
      assert.equal(cmp.satisfies('1.0.0', '<=2.0.0'), true);
      assert.equal(cmp.satisfies('3.0.0', '<=2.0.0'), false);
    });

    it('satisfies = exact match', () => {
      assert.equal(cmp.satisfies('1.2.3', '=1.2.3'), true);
      assert.equal(cmp.satisfies('1.2.4', '=1.2.3'), false);
    });
  });

  describe('sort', () => {
    it('sorts versions in ascending order', () => {
      const sorted = cmp.sort(['2.0.0', '1.0.0', '1.5.0']);
      assert.deepEqual(sorted, ['1.0.0', '1.5.0', '2.0.0']);
    });

    it('handles pre-release in sort', () => {
      const sorted = cmp.sort(['1.0.0', '1.0.0-alpha']);
      assert.equal(sorted[0], '1.0.0-alpha');
    });
  });
});
