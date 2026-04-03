/**
 * Tests for JsonSchemaValidator
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { JsonSchemaValidator } from './json_schema_validator.js';

describe('JsonSchemaValidator', () => {
  describe('validate type:string', () => {
    it('passes for string value', () => {
      const v = new JsonSchemaValidator();
      const r = v.validate('hello', { type: 'string' });
      assert.equal(r.valid, true);
    });
    it('fails for non-string value', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate(42, { type: 'string' }).valid, false);
    });
  });

  describe('validate type:number', () => {
    it('passes for number value', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate(42, { type: 'number' }).valid, true);
    });
    it('fails for string value', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate('42', { type: 'number' }).valid, false);
    });
  });

  describe('validate type:boolean', () => {
    it('passes for true', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate(true, { type: 'boolean' }).valid, true);
    });
    it('fails for 1', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate(1, { type: 'boolean' }).valid, false);
    });
  });

  describe('validate type:array', () => {
    it('passes for array', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate([1, 2], { type: 'array' }).valid, true);
    });
    it('fails for object', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate({}, { type: 'array' }).valid, false);
    });
  });

  describe('validate type:object', () => {
    it('passes for plain object', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate({ a: 1 }, { type: 'object' }).valid, true);
    });
    it('fails for array', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate([], { type: 'object' }).valid, false);
    });
    it('fails for null', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate(null, { type: 'object' }).valid, false);
    });
  });

  describe('required fields', () => {
    it('passes when all required fields present', () => {
      const v = new JsonSchemaValidator();
      const schema = { type: 'object', required: ['name', 'age'] };
      assert.equal(v.validate({ name: 'Alice', age: 30 }, schema).valid, true);
    });
    it('fails when required field missing', () => {
      const v = new JsonSchemaValidator();
      const schema = { type: 'object', required: ['name', 'age'] };
      const r = v.validate({ name: 'Alice' }, schema);
      assert.equal(r.valid, false);
      assert.ok(r.error?.includes('age'));
    });
  });

  describe('enum constraint', () => {
    it('passes for value in enum', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate('a', { type: 'string', enum: ['a', 'b'] }).valid, true);
    });
    it('fails for value not in enum', () => {
      const v = new JsonSchemaValidator();
      assert.equal(v.validate('c', { type: 'string', enum: ['a', 'b'] }).valid, false);
    });
  });
});
