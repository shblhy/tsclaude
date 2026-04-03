import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { SkillDefinitionValidator, SkillDefinition, SkillValidationError } from './skill_definition_validator.ts'

describe('SkillDefinitionValidator', () => {
  const validSkill: SkillDefinition = {
    name: 'my-skill',
    version: '1.0.0',
    description: 'A test skill',
    triggers: ['when user asks about X'],
    entrypoint: 'index.ts',
  }

  it('validates a correct skill definition without errors', () => {
    const validator = new SkillDefinitionValidator()
    const errors = validator.validate(validSkill)
    assert.equal(errors.length, 0)
  })

  it('returns error when name is missing', () => {
    const validator = new SkillDefinitionValidator()
    const skill = { ...validSkill, name: '' }
    const errors = validator.validate(skill)
    assert.ok(errors.some(e => e.field === 'name'))
  })

  it('returns error when version is missing', () => {
    const validator = new SkillDefinitionValidator()
    const skill = { ...validSkill, version: '' }
    const errors = validator.validate(skill)
    assert.ok(errors.some(e => e.field === 'version'))
  })

  it('returns error when version is not semver', () => {
    const validator = new SkillDefinitionValidator()
    const skill = { ...validSkill, version: 'not-a-version' }
    const errors = validator.validate(skill)
    assert.ok(errors.some(e => e.field === 'version' && e.code === 'INVALID_SEMVER'))
  })

  it('returns error when description is missing', () => {
    const validator = new SkillDefinitionValidator()
    const skill = { ...validSkill, description: '' }
    const errors = validator.validate(skill)
    assert.ok(errors.some(e => e.field === 'description'))
  })

  it('returns error when triggers is empty', () => {
    const validator = new SkillDefinitionValidator()
    const skill = { ...validSkill, triggers: [] }
    const errors = validator.validate(skill)
    assert.ok(errors.some(e => e.field === 'triggers'))
  })

  it('returns error when entrypoint is missing', () => {
    const validator = new SkillDefinitionValidator()
    const skill = { ...validSkill, entrypoint: '' }
    const errors = validator.validate(skill)
    assert.ok(errors.some(e => e.field === 'entrypoint'))
  })

  it('returns error when name contains invalid characters', () => {
    const validator = new SkillDefinitionValidator()
    const skill = { ...validSkill, name: 'My Skill!' }
    const errors = validator.validate(skill)
    assert.ok(errors.some(e => e.field === 'name' && e.code === 'INVALID_NAME'))
  })

  it('isValid returns true for valid skill', () => {
    const validator = new SkillDefinitionValidator()
    assert.ok(validator.isValid(validSkill))
  })

  it('isValid returns false for invalid skill', () => {
    const validator = new SkillDefinitionValidator()
    const skill = { ...validSkill, name: '' }
    assert.ok(!validator.isValid(skill))
  })

  it('errorSummary returns formatted string of errors', () => {
    const validator = new SkillDefinitionValidator()
    const skill = { ...validSkill, name: '', version: '' }
    const errors = validator.validate(skill)
    const summary = validator.errorSummary(errors)
    assert.ok(summary.includes('name'))
    assert.ok(summary.includes('version'))
  })
})
