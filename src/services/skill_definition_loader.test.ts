import { describe, it, expect } from 'vitest';
import { SkillDefinitionLoader, type SkillDefinition } from './skill_definition_loader';

describe('SkillDefinitionLoader', () => {
  it('parses skill frontmatter from markdown content', () => {
    const loader = new SkillDefinitionLoader();
    const content = `---
name: commit
description: Create a git commit
version: 1.0.0
triggers:
  - /commit
  - /git-commit
---

# Commit Skill

Help create commits.`;
    const def = loader.parseSkillContent('commit', content);
    expect(def.name).toBe('commit');
    expect(def.description).toBe('Create a git commit');
    expect(def.version).toBe('1.0.0');
    expect(def.triggers).toEqual(['/commit', '/git-commit']);
  });

  it('returns body text after frontmatter', () => {
    const loader = new SkillDefinitionLoader();
    const content = `---
name: test
description: A test skill
---

# Body content here`;
    const def = loader.parseSkillContent('test', content);
    expect(def.body).toContain('# Body content here');
  });

  it('uses skill name as fallback when frontmatter missing name', () => {
    const loader = new SkillDefinitionLoader();
    const content = `---
description: No name field
---
body`;
    const def = loader.parseSkillContent('my-skill', content);
    expect(def.name).toBe('my-skill');
  });

  it('handles content with no frontmatter', () => {
    const loader = new SkillDefinitionLoader();
    const content = `# Just a heading\n\nsome content`;
    const def = loader.parseSkillContent('plain', content);
    expect(def.name).toBe('plain');
    expect(def.body).toContain('# Just a heading');
    expect(def.triggers).toEqual([]);
  });

  it('generates default trigger from name', () => {
    const loader = new SkillDefinitionLoader();
    const content = `---
name: my-workflow
description: My workflow
---
body`;
    const def = loader.parseSkillContent('my-workflow', content);
    expect(def.triggers).toContain('/my-workflow');
  });

  it('builds skill index keyed by name', () => {
    const loader = new SkillDefinitionLoader();
    const skills: SkillDefinition[] = [
      { name: 'commit', description: 'git commit', triggers: ['/commit'], body: '' },
      { name: 'review', description: 'review pr', triggers: ['/review'], body: '' },
    ];
    const index = loader.buildIndex(skills);
    expect(index.get('commit')).toBeDefined();
    expect(index.get('review')).toBeDefined();
  });

  it('finds skill by trigger command', () => {
    const loader = new SkillDefinitionLoader();
    const skills: SkillDefinition[] = [
      { name: 'commit', description: 'git commit', triggers: ['/commit', '/git-commit'], body: '' },
    ];
    const index = loader.buildIndex(skills);
    const found = loader.findByTrigger(index, '/git-commit');
    expect(found?.name).toBe('commit');
  });

  it('returns undefined for unknown trigger', () => {
    const loader = new SkillDefinitionLoader();
    const index = loader.buildIndex([]);
    expect(loader.findByTrigger(index, '/unknown')).toBeUndefined();
  });

  it('lists all registered triggers', () => {
    const loader = new SkillDefinitionLoader();
    const skills: SkillDefinition[] = [
      { name: 'a', description: '', triggers: ['/a', '/aa'], body: '' },
      { name: 'b', description: '', triggers: ['/b'], body: '' },
    ];
    const index = loader.buildIndex(skills);
    const triggers = loader.listTriggers(index);
    expect(triggers).toContain('/a');
    expect(triggers).toContain('/aa');
    expect(triggers).toContain('/b');
    expect(triggers).toHaveLength(3);
  });
});
