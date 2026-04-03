export type ValidatorFn = (value: any) => string | null;

export const ValidationRule = {
  Required: (value: any) => {
    if (value === undefined || value === null || value === '') {
      return 'Field is required';
    }
    return null;
  },

  String: (value: any) => {
    if (typeof value !== 'string') {
      return 'Must be a string';
    }
    return null;
  },

  Number: (value: any) => {
    if (typeof value !== 'number' || isNaN(value)) {
      return 'Must be a number';
    }
    return null;
  },

  Path: (value: any) => {
    if (typeof value !== 'string') {
      return 'Path must be a string';
    }
    if (value.includes('..')) {
      return 'Path traversal not allowed';
    }
    return null;
  },
};

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export class ToolValidator {
  private rules: Record<string, ValidatorFn[]>;

  constructor(rules: Record<string, ValidatorFn[]>) {
    this.rules = rules;
  }

  validate(input: Record<string, any>): ValidationResult {
    const errors: string[] = [];

    for (const [field, validators] of Object.entries(this.rules)) {
      const value = input[field];

      for (const validator of validators) {
        const error = validator(value);
        if (error) {
          errors.push(`${field}: ${error}`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
