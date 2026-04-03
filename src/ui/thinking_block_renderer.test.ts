/**
 * TDD: ThinkingBlockRenderer - thinking 块 UI 渲染器测试
 *
 * 对应 Claude Code 中 ThinkingBlock 组件的渲染逻辑：
 * - 折叠/展开状态管理
 * - 摘要生成与截断
 * - 终端格式化输出
 * - 多块批量渲染
 *
 * 运行: npx tsx --test src/ui/thinking_block_renderer.test.ts
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { ThinkingBlockRenderer } from './thinking_block_renderer.js';

describe('ThinkingBlockRenderer', () => {
  let renderer: ThinkingBlockRenderer;

  beforeEach(() => {
    renderer = new ThinkingBlockRenderer();
  });

  describe('render', () => {
    it('should render collapsed by default', () => {
      const result = renderer.render('some thinking content', { collapsed: true });
      assert.equal(result.visible, false);
      assert.equal(result.content, 'some thinking content');
    });

    it('should render expanded when collapsed=false', () => {
      const result = renderer.render('some thinking content', { collapsed: false });
      assert.equal(result.visible, true);
    });

    it('should return isEmpty=true for empty content', () => {
      const result = renderer.render('', {});
      assert.equal(result.isEmpty, true);
      assert.equal(result.charCount, 0);
    });

    it('should truncate long summary with ellipsis', () => {
      const longContent = 'A'.repeat(500);
      const result = renderer.render(longContent, { collapsed: true, summaryMaxLength: 80 });
      assert.ok(result.summary.length <= 83); // 80 + "..."
      assert.ok(result.summary.endsWith('...'));
    });

    it('should count characters correctly', () => {
      const content = 'hello world';
      const result = renderer.render(content, {});
      assert.equal(result.charCount, 11);
    });

    it('should include summary text', () => {
      const result = renderer.render('short', { collapsed: true });
      assert.ok(typeof result.summary === 'string');
      assert.ok(result.summary.length > 0);
    });
  });

  describe('renderMultiple', () => {
    it('should render multiple thinking blocks', () => {
      const blocks = ['block1', 'block2', 'block3'];
      const results = renderer.renderMultiple(blocks, { collapsed: true });
      assert.equal(results.length, 3);
      for (const r of results) {
        assert.equal(r.visible, false);
      }
    });

    it('should return empty array for empty input', () => {
      const results = renderer.renderMultiple([], {});
      assert.equal(results.length, 0);
    });

    it('should mark empty blocks with isEmpty=true', () => {
      const blocks = ['content1', '', 'content3'];
      const results = renderer.renderMultiple(blocks, {});
      assert.equal(results[0].isEmpty, false);
      assert.equal(results[1].isEmpty, true);
      assert.equal(results[2].isEmpty, false);
    });
  });

  describe('toggle', () => {
    it('should expand when toggling from collapsed (false)', () => {
      const newState = renderer.toggle('block-1', false);
      assert.equal(newState, true);
    });

    it('should collapse when toggling from expanded (true)', () => {
      renderer.toggle('block-1', false); // expand first
      const newState = renderer.toggle('block-1', true);
      assert.equal(newState, false);
    });

    it('should manage multiple blocks independently', () => {
      renderer.toggle('block-1', false); // expand
      renderer.toggle('block-2', false); // expand
      renderer.toggle('block-1', true);  // collapse block-1

      assert.equal(renderer.isExpanded('block-1'), false);
      assert.equal(renderer.isExpanded('block-2'), true);
    });
  });

  describe('isExpanded', () => {
    it('should return false for unknown block by default', () => {
      assert.equal(renderer.isExpanded('unknown-block'), false);
    });

    it('should return true after expanding', () => {
      renderer.toggle('block-1', false);
      assert.equal(renderer.isExpanded('block-1'), true);
    });
  });

  describe('formatForTerminal', () => {
    it('should format expanded thinking with prefix lines', () => {
      const output = renderer.formatForTerminal('thinking content', { prefix: '  ' });
      assert.ok(output.includes('thinking content'));
      assert.ok(output.includes('  '));
    });

    it('should include custom prefix', () => {
      const output = renderer.formatForTerminal('content', { prefix: '>> ' });
      assert.ok(output.includes('>> '));
    });

    it('should show only summary line when collapsed', () => {
      const output = renderer.formatForTerminal('long thinking content here', {
        collapsed: true,
        prefix: '  ',
      });
      assert.ok(output.split('\n').length < 5);
    });
  });

  describe('getStats', () => {
    it('should track render count', () => {
      renderer.render('a', {});
      renderer.render('b', {});
      const stats = renderer.getStats();
      assert.equal(stats.totalRendered, 2);
    });

    it('should start with zero stats', () => {
      const stats = new ThinkingBlockRenderer().getStats();
      assert.equal(stats.totalRendered, 0);
      assert.equal(stats.expandedCount, 0);
    });

    it('should count expanded blocks', () => {
      renderer.toggle('b1', false); // expand
      renderer.toggle('b2', false); // expand
      const stats = renderer.getStats();
      assert.equal(stats.expandedCount, 2);
    });
  });
});
