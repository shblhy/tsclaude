import { describe, it, expect } from 'vitest';
import { validateUuid, createAgentId } from './uuid_utils';

describe('validateUuid', () => {
  it('valid-uuid', () => {
    const uuid = '550e8400-e29b-41d4-a716-446655440000';
    expect(validateUuid(uuid)).toBe(uuid);
  });
  it('invalid-format', () => {
    expect(validateUuid('not-a-uuid')).toBeNull();
  });
  it('null-input', () => {
    expect(validateUuid(null)).toBeNull();
  });
  it('undefined-input', () => {
    expect(validateUuid(undefined)).toBeNull();
  });
  it('number-input', () => {
    expect(validateUuid(123)).toBeNull();
  });
  it('uppercase-valid', () => {
    const uuid = '550E8400-E29B-41D4-A716-446655440000';
    expect(validateUuid(uuid)).toBe(uuid);
  });
  it('empty-string-null', () => {
    expect(validateUuid('')).toBeNull();
  });
});

describe('createAgentId', () => {
  it('starts-with-a', () => {
    expect(createAgentId()).toMatch(/^a/);
  });
  it('without-label-16-hex', () => {
    const id = createAgentId();
    // a + 16 hex chars = 17 chars
    expect(id.length).toBe(17);
    expect(id).toMatch(/^a[0-9a-f]{16}$/);
  });
  it('with-label-includes-label', () => {
    const id = createAgentId('compact');
    expect(id).toMatch(/^acompact-/);
  });
  it('with-label-has-hex-suffix', () => {
    const id = createAgentId('test');
    expect(id).toMatch(/^atest-[0-9a-f]{16}$/);
  });
  it('unique-each-call', () => {
    const id1 = createAgentId();
    const id2 = createAgentId();
    expect(id1).not.toBe(id2);
  });
});
