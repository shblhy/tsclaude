import { describe, it, expect } from 'vitest';
import { Validator } from './validator';

describe('Validator', () => {
  it('should validate email', () => {
    expect(Validator.isEmail('test@example.com')).toBe(true);
    expect(Validator.isEmail('invalid')).toBe(false);
  });

  it('should validate URL', () => {
    expect(Validator.isURL('https://example.com')).toBe(true);
    expect(Validator.isURL('not-a-url')).toBe(false);
  });

  it('should validate phone', () => {
    expect(Validator.isPhone('1234567890')).toBe(true);
    expect(Validator.isPhone('123')).toBe(false);
  });

  it('should validate credit card', () => {
    expect(Validator.isCreditCard('4532015112830366')).toBe(true);
    expect(Validator.isCreditCard('1234567890')).toBe(false);
  });

  it('should validate IPv4', () => {
    expect(Validator.isIPv4('192.168.1.1')).toBe(true);
    expect(Validator.isIPv4('256.1.1.1')).toBe(false);
  });

  it('should validate hex color', () => {
    expect(Validator.isHexColor('#fff')).toBe(true);
    expect(Validator.isHexColor('#ffffff')).toBe(true);
    expect(Validator.isHexColor('fff')).toBe(false);
  });

  it('should validate alphanumeric', () => {
    expect(Validator.isAlphanumeric('abc123')).toBe(true);
    expect(Validator.isAlphanumeric('abc-123')).toBe(false);
  });

  it('should validate strong password', () => {
    expect(Validator.isStrongPassword('Abc123!@')).toBe(true);
    expect(Validator.isStrongPassword('weak')).toBe(false);
  });
});
