/**
 * 第4层：工具层 - 数据验证工具
 *
 * 对应 Claude Code 的 src/tools/validator.ts
 *
 * 功能：
 * - 验证常见数据格式（邮箱、URL、电话等）
 * - 信用卡 Luhn 算法验证
 * - IPv4 地址验证
 * - 强密码验证
 */

export class Validator {
  static isEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  static isURL(url: string): boolean {
    return /^https?:\/\/.+\..+/.test(url);
  }

  static isPhone(phone: string): boolean {
    return /^[\d\s\-\(\)]+$/.test(phone) && phone.replace(/\D/g, '').length >= 10;
  }

  static isCreditCard(card: string): boolean {
    const digits = card.replace(/\D/g, '');
    if (digits.length < 13 || digits.length > 19) return false;
    let sum = 0;
    let isEven = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = parseInt(digits[i]);
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      isEven = !isEven;
    }
    return sum % 10 === 0;
  }

  static isIPv4(ip: string): boolean {
    const parts = ip.split('.');
    if (parts.length !== 4) return false;
    return parts.every((part) => {
      const num = parseInt(part);
      return num >= 0 && num <= 255 && part === String(num);
    });
  }

  static isHexColor(color: string): boolean {
    return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(color);
  }

  static isAlphanumeric(str: string): boolean {
    return /^[a-zA-Z0-9]+$/.test(str);
  }

  static isStrongPassword(password: string): boolean {
    return (
      password.length >= 8 &&
      /[a-z]/.test(password) &&
      /[A-Z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^a-zA-Z0-9]/.test(password)
    );
  }
}
