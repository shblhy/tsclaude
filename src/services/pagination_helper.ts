/**
 * PaginationHelper - 分页工具
 *
 * 支持：
 * - 基于页码的数据切片
 * - 游标分页
 * - 页面元数据计算
 * - 导航辅助（prev/next page）
 */

export interface PageInfo {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PageResult<T> {
  items: T[];
  pageInfo: PageInfo;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export class PaginationHelper {
  /** 基于页码分页（page 从 1 开始） */
  static paginate<T>(
    items: T[],
    page: number,
    pageSize: number
  ): PageResult<T> {
    const totalItems = items.length;
    const totalPages = Math.ceil(totalItems / pageSize) || 1;
    const safePage = Math.max(1, Math.min(page, totalPages));
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;
    return {
      items: items.slice(start, end),
      pageInfo: {
        page: safePage,
        pageSize,
        totalItems,
        totalPages,
        hasNext: safePage < totalPages,
        hasPrev: safePage > 1,
      },
    };
  }

  /** 游标分页（基于 id 字段） */
  static cursorPaginate<T extends { id: string | number }>(
    items: T[],
    cursor: string | null,
    limit: number
  ): CursorPage<T> {
    let start = 0;
    if (cursor !== null) {
      const idx = items.findIndex(i => String(i.id) === cursor);
      start = idx === -1 ? 0 : idx + 1;
    }
    const slice = items.slice(start, start + limit);
    const hasMore = start + limit < items.length;
    const nextCursor = hasMore ? String(slice[slice.length - 1].id) : null;
    return { items: slice, nextCursor, hasMore };
  }

  /** 计算给定页码对应的偏移量 */
  static offset(page: number, pageSize: number): number {
    return (Math.max(1, page) - 1) * pageSize;
  }

  /** 从总数和页大小计算总页数 */
  static totalPages(totalItems: number, pageSize: number): number {
    return Math.ceil(totalItems / pageSize) || 1;
  }
}
