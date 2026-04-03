import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolRecommender } from './tool_recommender.js';

describe('ToolRecommender', () => {
  describe('basic recommendations', () => {
    it('recommends Read for 读取', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('读取文件内容');
      const names = results.map(r => r.name);
      assert.ok(names.includes('Read'));
    });

    it('recommends Edit for 修改', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('修改这个文件');
      const names = results.map(r => r.name);
      assert.ok(names.includes('Edit'));
    });

    it('recommends Write for 创建', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('创建一个新文件');
      const names = results.map(r => r.name);
      assert.ok(names.includes('Write'));
    });

    it('recommends Grep for 搜索', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('搜索包含关键词的文件');
      const names = results.map(r => r.name);
      assert.ok(names.includes('Grep'));
    });

    it('recommends Bash for 执行命令', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('运行 npm install');
      const names = results.map(r => r.name);
      assert.ok(names.includes('Bash'));
    });

    it('recommends WebFetch for URL', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('抓取 https://example.com 的内容');
      const names = results.map(r => r.name);
      assert.ok(names.includes('WebFetch'));
    });

    it('recommends Glob for 查找文件', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('查找所有 .ts 文件');
      const names = results.map(r => r.name);
      assert.ok(names.includes('Glob'));
    });

    it('recommends NotebookEdit for jupyter', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('编辑 jupyter notebook');
      const names = results.map(r => r.name);
      assert.ok(names.includes('NotebookEdit'));
    });
  });

  describe('english patterns', () => {
    it('recommends Read for read keyword', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('read the file content');
      const names = results.map(r => r.name);
      assert.ok(names.includes('Read'));
    });

    it('recommends Bash for git command', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('git status');
      const names = results.map(r => r.name);
      assert.ok(names.includes('Bash'));
    });

    it('recommends Edit for replace', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('replace the old value');
      const names = results.map(r => r.name);
      assert.ok(names.includes('Edit'));
    });
  });

  describe('result structure', () => {
    it('results have name, reason, and score', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('读取文件');
      assert.ok(results.length > 0);
      const first = results[0]!;
      assert.equal(typeof first.name, 'string');
      assert.equal(typeof first.reason, 'string');
      assert.equal(typeof first.score, 'number');
    });

    it('results sorted by score descending', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('搜索包含关键词的文件');
      for (let i = 1; i < results.length; i++) {
        assert.ok(results[i - 1]!.score >= results[i]!.score);
      }
    });

    it('returns empty array for unrelated input', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('红烧肉怎么做');
      assert.equal(results.length, 0);
    });

    it('no duplicate tools in results', () => {
      const rec = new ToolRecommender();
      const results = rec.recommend('读取文件内容');
      const names = results.map(r => r.name);
      const unique = new Set(names);
      assert.equal(unique.size, names.length);
    });
  });

  describe('addRule', () => {
    it('custom rule adds new recommendation', () => {
      const rec = new ToolRecommender();
      rec.addRule({
        patterns: [/deploy/, /部署/],
        tool: 'DeployTool',
        reason: '部署到服务器',
        score: 0.95,
      });
      const results = rec.recommend('deploy to production');
      const names = results.map(r => r.name);
      assert.ok(names.includes('DeployTool'));
    });

    it('custom rule with high score appears first', () => {
      const rec = new ToolRecommender();
      rec.addRule({
        patterns: [/foobar/],
        tool: 'FooTool',
        reason: 'foo reason',
        score: 1.0,
      });
      const results = rec.recommend('foobar action');
      assert.equal(results[0]!.name, 'FooTool');
    });
  });
});
