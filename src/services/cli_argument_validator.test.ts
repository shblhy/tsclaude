/**
 * TDD 测试：CliArgumentValidator
 *
 * 对应 Claude Code 的命令行参数验证器
 * 覆盖 --model / --permission-mode / --max-turns 等核心 flag
 */
import { describe, it, expect } from 'vitest';
import {
  CliArgumentValidator,
  ValidationErrorCode,
  type CliArgs,
  type ValidationResult,
} from './cli_argument_validator.js';

describe('CliArgumentValidator', () => {
  const validator = new CliArgumentValidator();

  // ── validate minimal valid args ─────────────────────────────────────────────

  it('accepts empty args object as valid', () => {
    const result = validator.validate({});
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('accepts valid model name', () => {
    const result = validator.validate({ model: 'claude-sonnet-4-5' });
    expect(result.valid).toBe(true);
  });

  // ── model validation ────────────────────────────────────────────────────────

  it('rejects empty model string', () => {
    const result = validator.validate({ model: '' });
    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe(ValidationErrorCode.INVALID_MODEL);
  });

  it('rejects model with spaces', () => {
    const result = validator.validate({ model: 'claude opus' });
    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe(ValidationErrorCode.INVALID_MODEL);
  });

  it('accepts model aliases like "sonnet" "opus" "haiku"', () => {
    expect(validator.validate({ model: 'sonnet' }).valid).toBe(true);
    expect(validator.validate({ model: 'opus' }).valid).toBe(true);
    expect(validator.validate({ model: 'haiku' }).valid).toBe(true);
  });

  // ── permission-mode validation ──────────────────────────────────────────────

  it('accepts valid permission modes', () => {
    const modes = ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'dontAsk', 'auto'];
    for (const mode of modes) {
      const result = validator.validate({ permissionMode: mode });
      expect(result.valid).toBe(true);
    }
  });

  it('rejects unknown permission mode', () => {
    const result = validator.validate({ permissionMode: 'yolo' });
    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe(ValidationErrorCode.INVALID_PERMISSION_MODE);
  });

  // ── maxTurns validation ─────────────────────────────────────────────────────

  it('accepts positive integer maxTurns', () => {
    expect(validator.validate({ maxTurns: 10 }).valid).toBe(true);
    expect(validator.validate({ maxTurns: 1 }).valid).toBe(true);
  });

  it('rejects zero maxTurns', () => {
    const result = validator.validate({ maxTurns: 0 });
    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe(ValidationErrorCode.INVALID_MAX_TURNS);
  });

  it('rejects negative maxTurns', () => {
    const result = validator.validate({ maxTurns: -5 });
    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe(ValidationErrorCode.INVALID_MAX_TURNS);
  });

  it('rejects fractional maxTurns', () => {
    const result = validator.validate({ maxTurns: 2.5 });
    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe(ValidationErrorCode.INVALID_MAX_TURNS);
  });

  // ── output format validation ────────────────────────────────────────────────

  it('accepts valid output formats', () => {
    for (const fmt of ['text', 'json', 'stream-json']) {
      expect(validator.validate({ outputFormat: fmt }).valid).toBe(true);
    }
  });

  it('rejects invalid output format', () => {
    const result = validator.validate({ outputFormat: 'xml' });
    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe(ValidationErrorCode.INVALID_OUTPUT_FORMAT);
  });

  // ── multiple errors accumulation ────────────────────────────────────────────

  it('accumulates multiple validation errors', () => {
    const result = validator.validate({
      model: '',
      permissionMode: 'bad',
      maxTurns: -1,
    });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(3);
  });

  // ── field path in error ─────────────────────────────────────────────────────

  it('error includes field name', () => {
    const result = validator.validate({ model: '' });
    expect(result.errors[0].field).toBe('model');
  });

  // ── normalizeModel ──────────────────────────────────────────────────────────

  it('normalizeModel expands "sonnet" to full model id', () => {
    const expanded = validator.normalizeModel('sonnet');
    expect(expanded).toMatch(/claude.*sonnet/i);
  });

  it('normalizeModel returns original if already full id', () => {
    const id = 'claude-3-5-sonnet-20241022';
    expect(validator.normalizeModel(id)).toBe(id);
  });

  // ── isVersionFlag ───────────────────────────────────────────────────────────

  it('isVersionFlag returns true for --version and -v', () => {
    expect(CliArgumentValidator.isVersionFlag('--version')).toBe(true);
    expect(CliArgumentValidator.isVersionFlag('-v')).toBe(true);
  });

  it('isVersionFlag returns false for other strings', () => {
    expect(CliArgumentValidator.isVersionFlag('--verbose')).toBe(false);
  });
});
