import { describe, it, expect } from 'vitest';
import {
  API_IMAGE_MAX_BASE64_SIZE,
  IMAGE_TARGET_RAW_SIZE,
  IMAGE_MAX_WIDTH,
  IMAGE_MAX_HEIGHT,
  PDF_TARGET_RAW_SIZE,
  API_PDF_MAX_PAGES,
  PDF_MAX_PAGES_PER_READ,
  API_MAX_MEDIA_PER_REQUEST,
  DEFAULT_MAX_RESULT_SIZE_CHARS,
  MAX_TOOL_RESULT_TOKENS,
  BYTES_PER_TOKEN,
  MAX_TOOL_RESULT_BYTES,
  MAX_TOOL_RESULTS_PER_MESSAGE_CHARS,
  TOOL_SUMMARY_MAX_LENGTH,
} from './api_and_tool_limits';

describe('api_and_tool_limits', () => {
  describe('image-limits', () => {
    it('API_IMAGE_MAX_BASE64_SIZE-is-5MB', () => {
      expect(API_IMAGE_MAX_BASE64_SIZE).toBe(5 * 1024 * 1024);
    });
    it('IMAGE_TARGET_RAW_SIZE-less-than-max', () => {
      expect(IMAGE_TARGET_RAW_SIZE).toBeLessThan(API_IMAGE_MAX_BASE64_SIZE);
    });
    it('IMAGE_MAX_WIDTH-2000', () => {
      expect(IMAGE_MAX_WIDTH).toBe(2000);
    });
    it('IMAGE_MAX_HEIGHT-2000', () => {
      expect(IMAGE_MAX_HEIGHT).toBe(2000);
    });
  });

  describe('pdf-limits', () => {
    it('PDF_TARGET_RAW_SIZE-20MB', () => {
      expect(PDF_TARGET_RAW_SIZE).toBe(20 * 1024 * 1024);
    });
    it('API_PDF_MAX_PAGES-100', () => {
      expect(API_PDF_MAX_PAGES).toBe(100);
    });
    it('PDF_MAX_PAGES_PER_READ-20', () => {
      expect(PDF_MAX_PAGES_PER_READ).toBe(20);
    });
  });

  describe('media-limits', () => {
    it('API_MAX_MEDIA_PER_REQUEST-100', () => {
      expect(API_MAX_MEDIA_PER_REQUEST).toBe(100);
    });
  });

  describe('tool-result-limits', () => {
    it('DEFAULT_MAX_RESULT_SIZE_CHARS-50000', () => {
      expect(DEFAULT_MAX_RESULT_SIZE_CHARS).toBe(50_000);
    });
    it('MAX_TOOL_RESULT_TOKENS-100000', () => {
      expect(MAX_TOOL_RESULT_TOKENS).toBe(100_000);
    });
    it('BYTES_PER_TOKEN-4', () => {
      expect(BYTES_PER_TOKEN).toBe(4);
    });
    it('MAX_TOOL_RESULT_BYTES-derived', () => {
      expect(MAX_TOOL_RESULT_BYTES).toBe(MAX_TOOL_RESULT_TOKENS * BYTES_PER_TOKEN);
    });
    it('MAX_TOOL_RESULTS_PER_MESSAGE_CHARS-200000', () => {
      expect(MAX_TOOL_RESULTS_PER_MESSAGE_CHARS).toBe(200_000);
    });
    it('TOOL_SUMMARY_MAX_LENGTH-50', () => {
      expect(TOOL_SUMMARY_MAX_LENGTH).toBe(50);
    });
  });
});
