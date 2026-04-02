/**
 * 颜色转换器测试
 * RGB/HEX/HSL 颜色格式互转
 *
 * 运行方式：npx tsx tests/test_color_converter.ts
 */
import {
  ColorConverter,
  type RGB,
  type HSL,
} from '../src/services/color_converter.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：RGB 转 HEX
  {
    const hex = ColorConverter.rgbToHex({ r: 255, g: 0, b: 0 });
    assert('RGB→HEX-红色', hex === '#ff0000', `hex=${hex}`);
  }

  // 测试 2：HEX 转 RGB
  {
    const rgb = ColorConverter.hexToRgb('#ff0000');
    assert('HEX→RGB-r=255', rgb.r === 255);
    assert('HEX→RGB-g=0', rgb.g === 0);
    assert('HEX→RGB-b=0', rgb.b === 0);
  }

  // 测试 3：HEX 短格式（#fff）
  {
    const rgb = ColorConverter.hexToRgb('#fff');
    assert('短HEX-r=255', rgb.r === 255);
    assert('短HEX-g=255', rgb.g === 255);
    assert('短HEX-b=255', rgb.b === 255);
  }

  // 测试 4：RGB 转 HSL（红色）
  {
    const hsl = ColorConverter.rgbToHsl({ r: 255, g: 0, b: 0 });
    assert('RGB→HSL-h=0', hsl.h === 0, `h=${hsl.h}`);
    assert('RGB→HSL-s=100', hsl.s === 100, `s=${hsl.s}`);
    assert('RGB→HSL-l=50', hsl.l === 50, `l=${hsl.l}`);
  }

  // 测试 5：HSL 转 RGB（红色）
  {
    const rgb = ColorConverter.hslToRgb({ h: 0, s: 100, l: 50 });
    assert('HSL→RGB-r=255', rgb.r === 255, `r=${rgb.r}`);
    assert('HSL→RGB-g=0', rgb.g === 0, `g=${rgb.g}`);
    assert('HSL→RGB-b=0', rgb.b === 0, `b=${rgb.b}`);
  }

  // 测试 6：灰色（无饱和度）
  {
    const hsl = ColorConverter.rgbToHsl({ r: 128, g: 128, b: 128 });
    assert('灰色-s=0', hsl.s === 0, `s=${hsl.s}`);
  }

  // 测试 7：黑色
  {
    const hex = ColorConverter.rgbToHex({ r: 0, g: 0, b: 0 });
    assert('黑色-#000000', hex === '#000000', `hex=${hex}`);
  }

  // 测试 8：白色
  {
    const hex = ColorConverter.rgbToHex({ r: 255, g: 255, b: 255 });
    assert('白色-#ffffff', hex === '#ffffff', `hex=${hex}`);
  }

  // 测试 9：往返转换（RGB → HEX → RGB）
  {
    const original: RGB = { r: 123, g: 45, b: 67 };
    const hex = ColorConverter.rgbToHex(original);
    const back = ColorConverter.hexToRgb(hex);
    assert('往返-r相同', back.r === original.r);
    assert('往返-g相同', back.g === original.g);
    assert('往返-b相同', back.b === original.b);
  }

  // 测试 10：HEX 无 # 前缀
  {
    const rgb = ColorConverter.hexToRgb('ff0000');
    assert('无#前缀-r=255', rgb.r === 255);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
