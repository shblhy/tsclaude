/**
 * 时间范围解析器
 *
 * 解析自然语言时间表达式为时间戳范围。
 * 支持的表达式：
 * - last N days/hours/minutes
 * - last week/month/year
 * - today/yesterday
 * - this week/month/year
 */

/** 时间范围 */
export interface TimeRange {
  /** 开始时间戳（毫秒） */
  start: number;
  /** 结束时间戳（毫秒） */
  end: number;
}

/**
 * 时间范围解析器
 */
export class TimeRangeParser {
  /**
   * 解析时间表达式
   */
  static parse(expression: string): TimeRange | null {
    const expr = expression.trim().toLowerCase();
    const now = Date.now();

    // last N days/hours/minutes
    const lastMatch = expr.match(/^last\s+(\d+)\s+(day|hour|minute|week|month)s?$/);
    if (lastMatch) {
      const count = parseInt(lastMatch[1], 10);
      const unit = lastMatch[2];
      return this.parseLastN(count, unit, now);
    }

    // last week/month/year
    if (expr === 'last week') {
      return { start: now - 7 * 24 * 60 * 60 * 1000, end: now };
    }
    if (expr === 'last month') {
      return { start: now - 30 * 24 * 60 * 60 * 1000, end: now };
    }
    if (expr === 'last year') {
      return { start: now - 365 * 24 * 60 * 60 * 1000, end: now };
    }

    // today
    if (expr === 'today') {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      return { start: startOfDay.getTime(), end: now };
    }

    // yesterday
    if (expr === 'yesterday') {
      const startOfYesterday = new Date();
      startOfYesterday.setDate(startOfYesterday.getDate() - 1);
      startOfYesterday.setHours(0, 0, 0, 0);
      const endOfYesterday = new Date(startOfYesterday);
      endOfYesterday.setHours(23, 59, 59, 999);
      return { start: startOfYesterday.getTime(), end: endOfYesterday.getTime() };
    }

    // this week
    if (expr === 'this week') {
      const startOfWeek = new Date();
      const day = startOfWeek.getDay();
      const diff = day === 0 ? -6 : 1 - day; // 周一为起点
      startOfWeek.setDate(startOfWeek.getDate() + diff);
      startOfWeek.setHours(0, 0, 0, 0);
      return { start: startOfWeek.getTime(), end: now };
    }

    // this month
    if (expr === 'this month') {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      return { start: startOfMonth.getTime(), end: now };
    }

    // this year
    if (expr === 'this year') {
      const startOfYear = new Date();
      startOfYear.setMonth(0, 1);
      startOfYear.setHours(0, 0, 0, 0);
      return { start: startOfYear.getTime(), end: now };
    }

    return null;
  }

  /**
   * 解析 "last N unit" 格式
   */
  private static parseLastN(count: number, unit: string, now: number): TimeRange {
    let ms = 0;
    switch (unit) {
      case 'minute':
        ms = count * 60 * 1000;
        break;
      case 'hour':
        ms = count * 60 * 60 * 1000;
        break;
      case 'day':
        ms = count * 24 * 60 * 60 * 1000;
        break;
      case 'week':
        ms = count * 7 * 24 * 60 * 60 * 1000;
        break;
      case 'month':
        ms = count * 30 * 24 * 60 * 60 * 1000;
        break;
    }
    return { start: now - ms, end: now };
  }
}
