import { describe, it, expect } from 'vitest';
import { ColorConverter } from './color_converter';

describe('ColorConverter', () => {
  describe('rgbToHex', () => {
    it('black', () => {
      expect(ColorConverter.rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
    });
    it('white', () => {
      expect(ColorConverter.rgbToHex({ r: 255, g: 255, b: 255 })).toBe('#ffffff');
    });
    it('red', () => {
      expect(ColorConverter.rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#ff0000');
    });
    it('mixed', () => {
      expect(ColorConverter.rgbToHex({ r: 18, g: 52, b: 86 })).toBe('#123456');
    });
  });

  describe('hexToRgb', () => {
    it('black', () => {
      expect(ColorConverter.hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });
    it('white', () => {
      expect(ColorConverter.hexToRgb('#ffffff')).toEqual({ r: 255, g: 255, b: 255 });
    });
    it('short-format', () => {
      expect(ColorConverter.hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    });
    it('no-hash-prefix', () => {
      expect(ColorConverter.hexToRgb('ff0000')).toEqual({ r: 255, g: 0, b: 0 });
    });
    it('mixed', () => {
      expect(ColorConverter.hexToRgb('#123456')).toEqual({ r: 18, g: 52, b: 86 });
    });
  });

  describe('rgbToHsl', () => {
    it('black', () => {
      expect(ColorConverter.rgbToHsl({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, l: 0 });
    });
    it('white', () => {
      expect(ColorConverter.rgbToHsl({ r: 255, g: 255, b: 255 })).toEqual({ h: 0, s: 0, l: 100 });
    });
    it('red', () => {
      const hsl = ColorConverter.rgbToHsl({ r: 255, g: 0, b: 0 });
      expect(hsl.h).toBe(0);
      expect(hsl.s).toBe(100);
      expect(hsl.l).toBe(50);
    });
    it('green', () => {
      const hsl = ColorConverter.rgbToHsl({ r: 0, g: 255, b: 0 });
      expect(hsl.h).toBe(120);
      expect(hsl.s).toBe(100);
      expect(hsl.l).toBe(50);
    });
  });

  describe('hslToRgb', () => {
    it('black', () => {
      expect(ColorConverter.hslToRgb({ h: 0, s: 0, l: 0 })).toEqual({ r: 0, g: 0, b: 0 });
    });
    it('white', () => {
      expect(ColorConverter.hslToRgb({ h: 0, s: 0, l: 100 })).toEqual({ r: 255, g: 255, b: 255 });
    });
    it('gray', () => {
      const rgb = ColorConverter.hslToRgb({ h: 0, s: 0, l: 50 });
      expect(rgb.r).toBe(rgb.g);
      expect(rgb.g).toBe(rgb.b);
    });
    it('red', () => {
      expect(ColorConverter.hslToRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 });
    });
  });

  describe('roundtrip', () => {
    it('rgb-to-hex-and-back', () => {
      const original = { r: 100, g: 150, b: 200 };
      const hex = ColorConverter.rgbToHex(original);
      expect(ColorConverter.hexToRgb(hex)).toEqual(original);
    });
    it('rgb-to-hsl-and-back', () => {
      const original = { r: 200, g: 100, b: 50 };
      const hsl = ColorConverter.rgbToHsl(original);
      const back = ColorConverter.hslToRgb(hsl);
      expect(back.r).toBeCloseTo(original.r, -1);
    });
  });
});
