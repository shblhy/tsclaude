import { describe, it, expect } from 'vitest';
import {
  extractBashCommentLabel,
  stripEmptyLines,
  isImageOutput,
  parseDataUri,
  classifyAxiosError,
} from './bash_output_utils';

describe('extractBashCommentLabel', () => {
  it('returns-comment-text', () => {
    expect(extractBashCommentLabel('# List files\nls -la')).toBe('List files');
  });
  it('shebang-returns-undefined', () => {
    expect(extractBashCommentLabel('#!/bin/bash\nls')).toBeUndefined();
  });
  it('no-comment-returns-undefined', () => {
    expect(extractBashCommentLabel('ls -la')).toBeUndefined();
  });
  it('empty-string-undefined', () => {
    expect(extractBashCommentLabel('')).toBeUndefined();
  });
  it('strips-multiple-hashes', () => {
    expect(extractBashCommentLabel('## Title\necho hi')).toBe('Title');
  });
  it('single-line-comment', () => {
    expect(extractBashCommentLabel('# just a comment')).toBe('just a comment');
  });
});

describe('stripEmptyLines', () => {
  it('empty-input', () => {
    expect(stripEmptyLines('')).toBe('');
  });
  it('strips-leading-empty', () => {
    expect(stripEmptyLines('\nhello')).toBe('hello');
  });
  it('strips-trailing-empty', () => {
    expect(stripEmptyLines('hello\n')).toBe('hello');
  });
  it('preserves-middle-empty', () => {
    expect(stripEmptyLines('a\n\nb')).toBe('a\n\nb');
  });
  it('all-empty-lines', () => {
    expect(stripEmptyLines('\n\n\n')).toBe('');
  });
  it('no-change-needed', () => {
    expect(stripEmptyLines('hello')).toBe('hello');
  });
});

describe('isImageOutput', () => {
  it('png-data-uri', () => {
    expect(isImageOutput('data:image/png;base64,abc123')).toBe(true);
  });
  it('jpeg-data-uri', () => {
    expect(isImageOutput('data:image/jpeg;base64,/9j/')).toBe(true);
  });
  it('regular-text', () => {
    expect(isImageOutput('hello world')).toBe(false);
  });
  it('non-image-data-uri', () => {
    expect(isImageOutput('data:text/plain;base64,aGVsbG8=')).toBe(false);
  });
});

describe('parseDataUri', () => {
  it('parses-valid', () => {
    const result = parseDataUri('data:image/png;base64,abc123');
    expect(result).not.toBeNull();
    expect(result!.mediaType).toBe('image/png');
    expect(result!.data).toBe('abc123');
  });
  it('invalid-returns-null', () => {
    expect(parseDataUri('not a data uri')).toBeNull();
  });
  it('trims-whitespace', () => {
    const result = parseDataUri('  data:image/gif;base64,xyz  ');
    expect(result).not.toBeNull();
    expect(result!.mediaType).toBe('image/gif');
  });
});

describe('classifyAxiosError', () => {
  it('non-axios-other', () => {
    const r = classifyAxiosError(new Error('random'));
    expect(r.kind).toBe('other');
  });
  it('401-auth', () => {
    const err = { isAxiosError: true, response: { status: 401 }, message: 'Unauthorized' };
    const r = classifyAxiosError(err);
    expect(r.kind).toBe('auth');
    expect(r.status).toBe(401);
  });
  it('403-auth', () => {
    const err = { isAxiosError: true, response: { status: 403 }, message: 'Forbidden' };
    expect(classifyAxiosError(err).kind).toBe('auth');
  });
  it('ECONNABORTED-timeout', () => {
    const err = { isAxiosError: true, code: 'ECONNABORTED', message: 'timeout' };
    expect(classifyAxiosError(err).kind).toBe('timeout');
  });
  it('ECONNREFUSED-network', () => {
    const err = { isAxiosError: true, code: 'ECONNREFUSED', message: 'refused' };
    expect(classifyAxiosError(err).kind).toBe('network');
  });
  it('ENOTFOUND-network', () => {
    const err = { isAxiosError: true, code: 'ENOTFOUND', message: 'not found' };
    expect(classifyAxiosError(err).kind).toBe('network');
  });
  it('other-axios-http', () => {
    const err = { isAxiosError: true, response: { status: 500 }, message: 'Server Error' };
    expect(classifyAxiosError(err).kind).toBe('http');
  });
});
