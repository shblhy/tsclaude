export interface SkillDefinition {
  name: string
  version: string
  description: string
  triggers: string[]
  entrypoint: string
}

export interface SkillValidationError {
  field: string
  code: string
  message: string
}

const SEMVER_RE = /^\d+\.\d+\.\d+(-[a-zA-Z0-9.]+)?(\+[a-zA-Z0-9.]+)?$/
const VALID_NAME_RE = /^[a-z0-9-_]+$/

export class SkillDefinitionValidator {
  validate(skill: SkillDefinition): SkillValidationError[] {
    const errors: SkillValidationError[] = []

    if (!skill.name) {
      errors.push({ field: 'name', code: 'REQUIRED', message: 'name is required' })
    } else if (!VALID_NAME_RE.test(skill.name)) {
      errors.push({ field: 'name', code: 'INVALID_NAME', message: 'name must contain only lowercase letters, numbers, hyphens, or underscores' })
    }

    if (!skill.version) {
      errors.push({ field: 'version', code: 'REQUIRED', message: 'version is required' })
    } else if (!SEMVER_RE.test(skill.version)) {
      errors.push({ field: 'version', code: 'INVALID_SEMVER', message: 'version must be valid semver (e.g. 1.0.0)' })
    }

    if (!skill.description) {
      errors.push({ field: 'description', code: 'REQUIRED', message: 'description is required' })
    }

    if (!skill.triggers || skill.triggers.length === 0) {
      errors.push({ field: 'triggers', code: 'REQUIRED', message: 'at least one trigger is required' })
    }

    if (!skill.entrypoint) {
      errors.push({ field: 'entrypoint', code: 'REQUIRED', message: 'entrypoint is required' })
    }

    return errors
  }

  isValid(skill: SkillDefinition): boolean {
    return this.validate(skill).length === 0
  }

  errorSummary(errors: SkillValidationError[]): string {
    return errors.map(e => `${e.field}: ${e.message}`).join('; ')
  }
}
