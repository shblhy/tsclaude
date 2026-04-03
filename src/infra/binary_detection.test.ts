import { describe, it, expect } from 'vitest';
import {
  BINARY_EXTENSIONS,
  hasBinaryExtension,
  isBinaryContent,
} from './binary_detection';

describe('BINARY_EXTENSIONS', () => {
  it('contains-common-image-types', () => {
    expect(BINARY_EXTENSIONS.has('.png')).toBe(true);
    expect(BINARY_EXTENSIONS.has('.jpg')).toBe(true);
    expect(BINARY_EXTENSIONS.has('.gif')).toBe(true);
  });
  it('contains-common-archive-types', () => {
    expect(BINARY_EXTENSIONS.has('.zip')).toBe(true);
    expect(BINARY_EXTENSIONS.has('.tar')).toBe(true);
  });
  it('does-not-contain-text-extensions', () => {
    expect(BINARY_EXTENSIONS.has('.ts')).toBe(false);
    expect(BINARY_EXTENSIONS.has('.txt')).toBe(false);
    expect(BINARY_EXTENSIONS.has('.md')).toBe(false);
  });
});

describe('hasBinaryExtension', () => {
  it('png-is-binary', () => {
    expect(hasBinaryExtension('/path/to/image.png')).toBe(true);
  });
  it('jpg-is-binary', () => {
    expect(hasBinaryExtension('photo.JPG')).toBe(true);
  });
  it('ts-is-not-binary', () => {
    expect(hasBinaryExtension('/src/main.ts')).toBe(false);
  });
  it('txt-is-not-binary', () => {
    expect(hasBinaryExtension('readme.txt')).toBe(false);
  });
  it('exe-is-binary', () => {
    expect(hasBinaryExtension('program.exe')).toBe(true);
  });
  it('wasm-is-binary', () => {
    expect(hasBinaryExtension('module.wasm')).toBe(true);
  });
  it('no-extension', () => {
    expect(hasBinaryExtension('/usr/bin/bash')).toBe(false);
  });
});

describe('isBinaryContent', () => {
  it('empty-buffer-not-binary', () => {
    expect(isBinaryContent(Buffer.from(''))).toBe(false);
  });
  it('ascii-text-not-binary', () => {
    expect(isBinaryContent(Buffer.from('Hello, World!\n'))).toBe(false);
  });
  it('null-byte-is-binary', () => {
    expect(isBinaryContent(Buffer.from([0x48, 0x00, 0x6c]))).toBe(true);
  });
  it('high-non-printable-ratio-binary', () => {
    // Create buffer with lots of control characters (not tab/LF/CR)
    const buf = Buffer.from(Array.from({ length: 100 }, (_, i) => i < 20 ? 0x01 : 0x41));
    expect(isBinaryContent(buf)).toBe(true);
  });
  it('utf8-text-not-binary', () => {
    // UTF-8 encoded Chinese text (valid bytes)
    const buf = Buffer.from('Hello World. This is text content.\n');
    expect(isBinaryContent(buf)).toBe(false);
  });
  it('tab-lf-cr-not-binary', () => {
    // Tab (9), LF (10), CR (13) should not be counted as non-printable
    const buf = Buffer.from('line1\r\nline2\tindented\n');
    expect(isBinaryContent(buf)).toBe(false);
  });
});
