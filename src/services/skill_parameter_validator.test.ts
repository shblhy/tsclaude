import { describe, it, expect } from 'vitest';
import { SkillParameterValidator } from './skill_parameter_validator';

describe('SkillParameterValidator', () => {
  const validator = new SkillParameterValidator();

  describe('validate', () => {
    it('passes when all required params present', () => {
      const schema = { required: ['target', 'message'] };
      const params = { target: 'prod', message: 'hello' };
      const result = validator.validate(params, schema);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('fails when required param missing', () => {
      const schema = { required: ['target'] };
      const params = {};
      const result = validator.validate(params, schema);
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('target');
    });

    it('passes with no schema (always valid)', () => {
      const result = validator.validate({ any: 'value' }, {});
      expect(result.valid).toBe(true);
    });

    it('fails type check for string param receiving number', () => {
      const schema = { types: { count: 'number', name: 'string' } };
      const params = { count: 5, name: 42 };
      const result = validator.validate(params, schema);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('name'))).toBe(true);
    });
  });

  describe('coerce', () => {
    it('converts string to number for number param', () => {
      const schema = { types: { count: 'number' } };
      const coerced = validator.coerce({ count: '5' }, schema);
      expect(coerced['count']).toBe(5);
    });

    it('leaves non-coercible string as-is for number param', () => {
      const schema = { types: { count: 'number' } };
      const coerced = validator.coerce({ count: 'abc' }, schema);
      expect(coerced['count']).toBe('abc');
    });

    it('converts string "true"/"false" to boolean', () => {
      const schema = { types: { flag: 'boolean' } };
      expect(validator.coerce({ flag: 'true' }, schema)['flag']).toBe(true);
      expect(validator.coerce({ flag: 'false' }, schema)['flag']).toBe(false);
    });
  });

  describe('hasRequired', () => {
    it('returns true when all required keys present', () => {
      expect(validator.hasRequired({ a: 1 }, ['a'])).toBe(true);
    });

    it('returns false when a required key is missing', () => {
      expect(validator.hasRequired({ b: 1 }, ['a', 'b'])).toBe(false);
    });
  });

  describe('listMissing', () => {
    it('returns missing required keys', () => {
      const missing = validator.listMissing({ b: 1 }, ['a', 'b', 'c']);
      expect(missing).toEqual(['a', 'c']);
    });

    it('returns empty array when all present', () => {
      expect(validator.listMissing({ a: 1, b: 2 }, ['a', 'b'])).toEqual([]);
    });
  });
});
