import { describe, it, expect } from 'vitest';
import { SkillFrontmatterParser } from './skill_frontmatter_parser';

describe('SkillFrontmatterParser', () => {
  const parser = new SkillFrontmatterParser();

  describe('parse', () => {
    it('extracts name and description from frontmatter', () => {
      const content = `---
name: my-skill
description: does something useful
---
Body here`;
      const result = parser.parse(content);
      expect(result.name).toBe('my-skill');
      expect(result.description).toBe('does something useful');
    });

    it('returns empty metadata when no frontmatter', () => {
      const content = 'Just a body, no frontmatter';
      const result = parser.parse(content);
      expect(result.name).toBeUndefined();
      expect(result.description).toBeUndefined();
      expect(result.body).toBe('Just a body, no frontmatter');
    });

    it('parses list values as arrays', () => {
      const content = `---
triggers:
  - /foo
  - /bar
---
body`;
      const result = parser.parse(content);
      expect(result.triggers).toEqual(['/foo', '/bar']);
    });

    it('body is everything after closing ---', () => {
      const content = `---
name: test
---
This is the body`;
      const result = parser.parse(content);
      expect(result.body).toBe('This is the body');
    });
  });

  describe('hasFrontmatter', () => {
    it('returns true when content starts with ---', () => {
      expect(parser.hasFrontmatter('---\nname: x\n---\nbody')).toBe(true);
    });

    it('returns false when no frontmatter', () => {
      expect(parser.hasFrontmatter('just text')).toBe(false);
    });
  });

  describe('extractField', () => {
    it('returns value for known field', () => {
      const content = '---\nname: hello\ndescription: world\n---\nbody';
      expect(parser.extractField(content, 'name')).toBe('hello');
    });

    it('returns null for missing field', () => {
      const content = '---\nname: hello\n---\nbody';
      expect(parser.extractField(content, 'version')).toBeNull();
    });
  });

  describe('serialize', () => {
    it('produces valid frontmatter from metadata', () => {
      const meta = { name: 'my-skill', description: 'test skill' };
      const body = 'body content';
      const result = parser.serialize(meta, body);
      expect(result).toContain('---');
      expect(result).toContain('name: my-skill');
      expect(result).toContain('description: test skill');
      expect(result).toContain('body content');
    });

    it('serializes array fields as yaml list', () => {
      const meta = { triggers: ['/a', '/b'] };
      const result = parser.serialize(meta, 'body');
      expect(result).toContain('triggers:');
      expect(result).toContain('  - /a');
      expect(result).toContain('  - /b');
    });
  });
});
