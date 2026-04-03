import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SkillSearchPathResolver } from './skill_search_path_resolver.ts';

describe('SkillSearchPathResolver', () => {
  describe('getPaths', () => {
    it('returns-non-empty-list', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      const paths = resolver.getPaths('commit');
      assert.ok(paths.length > 0);
    });

    it('includes-project-path', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      const paths = resolver.getPaths('myskill');
      assert.ok(paths.some(p => p.includes('/project')));
    });

    it('includes-user-path', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      const paths = resolver.getPaths('myskill');
      assert.ok(paths.some(p => p.includes('/home/user')));
    });

    it('includes-skill-md-paths', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      const paths = resolver.getPaths('commit');
      assert.ok(paths.some(p => p.endsWith('skill.md') || p.endsWith('commit.md')));
    });
  });

  describe('isBuiltin', () => {
    it('true-for-builtin-commit', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      assert.equal(resolver.isBuiltin('commit'), true);
    });

    it('true-for-builtin-pr', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      assert.equal(resolver.isBuiltin('pr'), true);
    });

    it('false-for-custom-skill', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      assert.equal(resolver.isBuiltin('my-custom-skill'), false);
    });
  });

  describe('getBuiltinContent', () => {
    it('returns-string-for-commit', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      const content = resolver.getBuiltinContent('commit');
      assert.equal(typeof content, 'string');
      assert.ok((content as string).length > 0);
    });

    it('returns-null-for-unknown', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      const content = resolver.getBuiltinContent('unknown-skill');
      assert.equal(content, null);
    });
  });

  describe('normalizeSkillName', () => {
    it('strips-slash-prefix', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      assert.equal(resolver.normalizeSkillName('/commit'), 'commit');
    });

    it('leaves-name-without-slash', () => {
      const resolver = new SkillSearchPathResolver({ homeDir: '/home/user', cwd: '/project' });
      assert.equal(resolver.normalizeSkillName('commit'), 'commit');
    });
  });
});
