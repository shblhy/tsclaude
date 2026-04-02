/**
 * 第3层：服务层 - Validator
 *
 * 核心职责：
 * - 数据验证
 * - 错误收集
 */

export interface ValidationErrorItem {
  field: string;
  message: string;
}

export class ValidationError extends Error {
  constructor(public errors: ValidationErrorItem[]) {
    super('Validation failed');
    this.name = 'ValidationError';
  }
}

export class Validator {
  private errors: ValidationErrorItem[] = [];

  required(field: string, value: any): this {
    if (value === undefined || value === null || value === '') {
      this.errors.push({ field, message: `${field} is required` });
    }
    return this;
  }

  email(field: string, value: string): this {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value && !emailRegex.test(value)) {
      this.errors.push({ field, message: `${field} must be a valid email` });
    }
    return this;
  }

  min(field: string, value: number, min: number): this {
    if (value < min) {
      this.errors.push({ field, message: `${field} must be at least ${min}` });
    }
    return this;
  }

  max(field: string, value: number, max: number): this {
    if (value > max) {
      this.errors.push({ field, message: `${field} must be at most ${max}` });
    }
    return this;
  }

  pattern(field: string, value: string, pattern: RegExp): this {
    if (value && !pattern.test(value)) {
      this.errors.push({ field, message: `${field} format is invalid` });
    }
    return this;
  }

  custom(field: string, value: any, validator: (value: any) => boolean, message: string): this {
    if (!validator(value)) {
      this.errors.push({ field, message });
    }
    return this;
  }

  isValid(): boolean {
    return this.errors.length === 0;
  }

  getErrors(): ValidationErrorItem[] {
    return this.errors;
  }

  throwIfInvalid(): void {
    if (!this.isValid()) {
      throw new ValidationError(this.errors);
    }
  }

  reset(): void {
    this.errors = [];
  }
}
